import express from 'express';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import { protect, student } from '../middleware/auth.js';
import irtService from '../services/irtService.js';
import codingEvaluator from '../services/codingEvaluator.js';
import essayEvaluator from '../services/essayEvaluator.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Get all available tests
router.get('/tests', protect, student, async (req, res) => {
  try {
    const now = new Date();
    const tests = await Test.find({
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
    .populate('teacher', 'name department')
    .select('-questions.correctAnswer') // Hide correct answers
    .sort({ startDate: -1 });

    // Check which tests student has already attempted
    const attempts = await TestAttempt.find({
      student: req.user._id,
      test: { $in: tests.map(t => t._id) }
    });

    const attemptMap = {};
    attempts.forEach(attempt => {
      attemptMap[attempt.test.toString()] = attempt;
    });

    const testsWithStatus = tests.map(test => ({
      ...test.toObject(),
      hasAttempted: !!attemptMap[test._id.toString()],
      attemptStatus: attemptMap[test._id.toString()]?.status,
    }));

    res.json(testsWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single test for taking
router.get('/tests/:id', protect, student, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)
      .populate('teacher', 'name department')
      .select('-questions.correctAnswer');

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Check if test is available
    const now = new Date();
    if (now < test.startDate || now > test.endDate) {
      return res.status(403).json({ message: 'Test is not available at this time' });
    }

    // Check if already attempted
    const existingAttempt = await TestAttempt.findOne({
      test: req.params.id,
      student: req.user._id,
    });

    if (existingAttempt) {
      return res.status(400).json({ 
        message: 'You have already attempted this test',
        attemptId: existingAttempt._id
      });
    }

    res.json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Start test attempt
router.post('/tests/:id/start', protect, student, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Check if already attempted
    const existingAttempt = await TestAttempt.findOne({
      test: req.params.id,
      student: req.user._id,
    });

    if (existingAttempt) {
      // If test is in progress, return the existing attempt to resume
      if (existingAttempt.status === 'in-progress') {
        return res.status(200).json(existingAttempt);
      }
      // If test is completed/evaluated, don't allow retake
      return res.status(400).json({ 
        message: 'You have already completed this test',
        attemptId: existingAttempt._id
      });
    }

    const attempt = await TestAttempt.create({
      test: req.params.id,
      student: req.user._id,
      maxScore: test.totalPoints,
      answers: test.questions.map(q => ({
        questionId: q._id,
        answer: null,
        maxScore: q.points,
      })),
    });

    res.status(201).json(attempt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit answer for a question
router.post('/attempts/:attemptId/answer', protect, student, async (req, res) => {
  try {
    const { questionId, answer, timeTaken } = req.body;
    
    const attempt = await TestAttempt.findById(req.params.attemptId);

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (attempt.status !== 'in-progress') {
      return res.status(400).json({ message: 'Test is not in progress' });
    }

    // Update answer
    const answerIndex = attempt.answers.findIndex(
      a => a.questionId.toString() === questionId
    );

    if (answerIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }

    attempt.answers[answerIndex].answer = answer;
    attempt.answers[answerIndex].timeTaken = timeTaken;

    await attempt.save();

    res.json({ message: 'Answer saved', attempt });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Log proctoring event
router.post('/attempts/:attemptId/proctoring', protect, student, async (req, res) => {
  try {
    const { eventType, severity, details } = req.body;
    
    const attempt = await TestAttempt.findById(req.params.attemptId);

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Add proctoring event
    attempt.proctoringData.push({
      eventType,
      severity,
      details,
    });

    // Deduct proctoring score based on severity
    const deductions = { low: 2, medium: 5, high: 10 };
    attempt.proctoringScore = Math.max(0, attempt.proctoringScore - deductions[severity]);

    // Track tab switches
    if (eventType === 'tab-switch') {
      attempt.tabSwitches += 1;
    }

    await attempt.save();

    res.json({ message: 'Event logged', proctoringScore: attempt.proctoringScore });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit test
router.post('/attempts/:attemptId/submit', protect, student, async (req, res) => {
  try {
    // Fetch attempt without populate first to check permissions
    let attempt = await TestAttempt.findById(req.params.attemptId);

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (attempt.status !== 'in-progress') {
      return res.status(400).json({ message: 'Test is not in progress' });
    }

    // Now populate test for evaluation
    attempt = await TestAttempt.findById(req.params.attemptId).populate('test');

    attempt.endTime = new Date();
    attempt.status = 'completed';

    // Evaluate answers
    const test = attempt.test;
    let totalScore = 0;

    for (let i = 0; i < attempt.answers.length; i++) {
      const answer = attempt.answers[i];
      const question = test.questions.find(q => q._id.toString() === answer.questionId.toString());

      if (!question) continue;

      // Skip if answer is null or empty
      if (answer.answer === null || answer.answer === undefined || answer.answer === '') {
        answer.score = 0;
        answer.feedback = 'Not answered';
        answer.evaluationMethod = 'rule-based';
        continue;
      }

      try {
        if (question.type === 'mcq') {
          // MCQ evaluation will be done with IRT
          const isCorrect = answer.answer === question.correctAnswer;
          answer.score = isCorrect ? question.points : 0;
          answer.evaluationMethod = 'rule-based';
          answer.feedback = isCorrect ? 'Correct!' : 'Incorrect';
        } else if (question.type === 'coding') {
          // Coding evaluation - Use combined methods (AST + Regex + Gemini) for all languages
          const result = await codingEvaluator.evaluateCode(
            answer.answer.toString(),
            question,
            'combined'
          );
          answer.score = result.score;
          answer.feedback = result.feedback;
          answer.evaluationMethod = result.evaluationMethod;
        } else if (question.type === 'essay') {
          // Essay evaluation using combined methods (SBERT + Gemini + Keywords)
          const result = await essayEvaluator.evaluateEssay(
            answer.answer.toString(),
            question,
            'combined'
          );
          answer.score = result.score;
          answer.feedback = result.feedback;
          answer.evaluationMethod = result.evaluationMethod;
        }
      } catch (evalError) {
        console.error(`Error evaluating question ${i}:`, evalError);
        answer.score = 0;
        answer.feedback = 'Error during evaluation';
        answer.evaluationMethod = 'error';
      }

      totalScore += answer.score;
    }

    // Apply IRT to MCQ questions
    let irtAbilityValue = undefined;
    try {
      // Get MCQ questions and their corresponding answers in matching order
      const mcqPairs = [];
      test.questions.forEach(question => {
        if (question.type === 'mcq') {
          const answer = attempt.answers.find(a => a.questionId.toString() === question._id.toString());
          if (answer) {
            mcqPairs.push({ question, answer });
          }
        }
      });
      
      if (mcqPairs.length > 0) {
        const mcqQuestions = mcqPairs.map(p => p.question);
        const mcqAnswers = mcqPairs.map(p => p.answer);
        
        console.log(`Applying IRT to ${mcqQuestions.length} MCQ questions`);
        const irtResult = await irtService.scoreTest(mcqAnswers, mcqQuestions);
        
        if (irtResult && irtResult.ability !== undefined && !isNaN(irtResult.ability)) {
          attempt.irtAbility = irtResult.ability;
          irtAbilityValue = irtResult.ability;
          console.log(`IRT Ability estimated: ${irtResult.ability.toFixed(2)}`);
          
          // Update MCQ scores with IRT weighting
          if (irtResult.scoredAnswers && Array.isArray(irtResult.scoredAnswers)) {
            let updatedCount = 0;
            irtResult.scoredAnswers.forEach((scoredAnswer, idx) => {
              if (scoredAnswer && scoredAnswer.evaluationMethod === 'irt' && scoredAnswer.questionId) {
                const originalIndex = attempt.answers.findIndex(
                  a => a.questionId && a.questionId.toString() === scoredAnswer.questionId.toString()
                );
                if (originalIndex !== -1) {
                  attempt.answers[originalIndex] = scoredAnswer;
                  updatedCount++;
                } else {
                  console.log(`Warning: Could not find answer for questionId ${scoredAnswer.questionId}`);
                }
              } else {
                console.log(`Skipping answer ${idx}: evaluationMethod=${scoredAnswer?.evaluationMethod}, hasQuestionId=${!!scoredAnswer?.questionId}`);
              }
            });
            console.log(`Updated ${updatedCount} MCQ answers with IRT scoring`);
          }
          
          totalScore = attempt.answers.reduce((sum, a) => sum + a.score, 0);
        } else {
          console.log('IRT result invalid, keeping rule-based scoring');
        }
      }
    } catch (irtError) {
      console.error('IRT evaluation error:', irtError);
      // Continue without IRT if it fails
    }

    // Store evaluated answers before saving (in case we need to retry)
    const evaluatedAnswers = attempt.answers.map(a => ({
      questionId: a.questionId,
      answer: a.answer,
      score: a.score,
      feedback: a.feedback,
      evaluationMethod: a.evaluationMethod,
      timeTaken: a.timeTaken,
      maxScore: a.maxScore
    }));

    attempt.totalScore = totalScore;
    attempt.status = 'evaluated';

    // Flag if proctoring score is too low
    if (attempt.proctoringScore < 50) {
      attempt.status = 'flagged';
    }

    // Mark modified paths to ensure Mongoose saves them
    attempt.markModified('answers');
    
    // Save with retry logic for version conflicts
    let saveSuccess = false;
    let retries = 3;
    let lastError = null;
    
    while (!saveSuccess && retries > 0) {
      try {
        await attempt.save();
        saveSuccess = true;
        console.log('Test attempt saved successfully');
      } catch (saveError) {
        lastError = saveError;
        if (saveError.name === 'VersionError' && retries > 1) {
          console.log(`Version conflict detected, retrying... (${retries - 1} attempts left)`);
          retries--;
          // Wait a bit before retrying
          await new Promise(resolve => setTimeout(resolve, 100));
          
          // Refetch the document
          attempt = await TestAttempt.findById(req.params.attemptId).populate('test');
          
          // Reapply all changes
          attempt.endTime = new Date();
          attempt.totalScore = totalScore;
          attempt.status = attempt.proctoringScore < 50 ? 'flagged' : 'evaluated';
          if (irtAbilityValue !== undefined) {
            attempt.irtAbility = irtAbilityValue;
          }
          
          // Reapply evaluated answers
          evaluatedAnswers.forEach(evalAnswer => {
            const answerIndex = attempt.answers.findIndex(
              a => a.questionId.toString() === evalAnswer.questionId.toString()
            );
            if (answerIndex !== -1) {
              attempt.answers[answerIndex].score = evalAnswer.score;
              attempt.answers[answerIndex].feedback = evalAnswer.feedback;
              attempt.answers[answerIndex].evaluationMethod = evalAnswer.evaluationMethod;
            }
          });
          
          attempt.markModified('answers');
        } else {
          // Not a version error or out of retries
          break;
        }
      }
    }
    
    if (!saveSuccess) {
      console.error('Failed to save test attempt after retries:', lastError);
      throw lastError || new Error('Failed to save test attempt');
    }

    // Fetch final saved attempt to return
    const savedAttempt = await TestAttempt.findById(req.params.attemptId).populate('test');
    res.json({ message: 'Test submitted successfully', attempt: savedAttempt });
  } catch (error) {
    console.error('Error submitting test:', error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
});

// Get student's test attempts
router.get('/attempts', protect, student, async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ student: req.user._id })
      .populate('test', 'title description totalPoints duration')
      .sort({ createdAt: -1 });

    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get specific attempt with results
router.get('/attempts/:id', protect, student, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.id)
      .populate('test');

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(attempt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get AI feedback for attempt
router.get('/attempts/:id/feedback', protect, student, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.id)
      .populate('test');

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (attempt.status !== 'evaluated' && attempt.status !== 'flagged') {
      return res.status(400).json({ message: 'Test not yet evaluated' });
    }

    // Generate feedback using Gemini
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ message: 'AI feedback service not configured' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
You are an educational AI providing constructive feedback to a student.

Test: ${attempt.test.title}
Score: ${attempt.totalScore}/${attempt.maxScore} (${attempt.percentage.toFixed(1)}%)
Proctoring Score: ${attempt.proctoringScore}/100

Performance Summary:
${attempt.answers.map((a, i) => `
Question ${i + 1}: ${a.score}/${a.maxScore} points
Feedback: ${a.feedback || 'N/A'}
`).join('\n')}

Provide:
1. Overall performance assessment
2. Strengths demonstrated
3. Areas for improvement
4. Specific study recommendations
5. Encouragement and next steps

Keep the feedback constructive, specific, and encouraging.
`;

    const result = await model.generateContent(prompt);
    const feedback = result.response.text();

    // Save feedback
    attempt.feedback = feedback;
    await attempt.save();

    res.json({ feedback });
  } catch (error) {
    console.error('Gemini API Error:', error);
    
    // Check if it's an API key issue
    if (error.message && (error.message.includes('API key') || error.message.includes('invalid'))) {
      return res.status(503).json({ 
        message: 'AI feedback service is not properly configured. Please contact your administrator.',
        error: 'Invalid or missing API key'
      });
    }
    
    res.status(500).json({ 
      message: 'Failed to generate AI feedback. Please try again later.',
      error: error.message 
    });
  }
});

export default router;
