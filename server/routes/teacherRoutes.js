import express from 'express';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import { protect, teacher } from '../middleware/auth.js';
import irtService from '../services/irtService.js';
import pythonEvaluators from '../services/pythonEvaluators.js';

const router = express.Router();

// Create test
router.post('/tests', protect, teacher, async (req, res) => {
  try {
    const test = await Test.create({
      ...req.body,
      teacher: req.user._id,
    });

    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all tests created by teacher
router.get('/tests', protect, teacher, async (req, res) => {
  try {
    const tests = await Test.find({ teacher: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single test
router.get('/tests/:id', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update test
router.put('/tests/:id', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(test, req.body);
    await test.save();

    res.json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete test
router.delete('/tests/:id', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await test.deleteOne();
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all attempts for a specific test
router.get('/tests/:id/attempts', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const attempts = await TestAttempt.find({ test: req.params.id })
      .populate('student', 'name email studentId')
      .sort({ createdAt: -1 });

    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get test statistics
router.get('/tests/:id/stats', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const attempts = await TestAttempt.find({ 
      test: req.params.id,
      status: 'evaluated'
    });

    const stats = {
      totalAttempts: attempts.length,
      averageScore: attempts.length > 0 
        ? attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length 
        : 0,
      highestScore: attempts.length > 0 
        ? Math.max(...attempts.map(a => a.percentage)) 
        : 0,
      lowestScore: attempts.length > 0 
        ? Math.min(...attempts.map(a => a.percentage)) 
        : 0,
      completionRate: attempts.filter(a => a.status === 'completed' || a.status === 'evaluated').length,
      averageProctoringScore: attempts.length > 0
        ? attempts.reduce((sum, a) => sum + a.proctoringScore, 0) / attempts.length
        : 100,
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Batch update IRT parameters using 3PL with EM algorithm
router.post('/tests/:id/update-irt', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (test.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const attempts = await TestAttempt.find({ 
      test: req.params.id,
      status: { $in: ['evaluated', 'flagged'] }
    });

    if (attempts.length < 5) {
      return res.status(400).json({ 
        message: 'Need at least 5 student attempts to update IRT parameters' 
      });
    }

    // Build response matrix (students x questions)
    const mcqQuestions = test.questions.filter(q => q.type === 'mcq');
    
    if (mcqQuestions.length === 0) {
      return res.status(400).json({ message: 'No MCQ questions in this test' });
    }

    const responseMatrix = [];
    
    attempts.forEach(attempt => {
      const studentResponses = [];
      mcqQuestions.forEach(question => {
        const answer = attempt.answers.find(
          a => a.questionId.toString() === question._id.toString()
        );
        if (answer) {
          const isCorrect = answer.answer === question.correctAnswer ? 1 : 0;
          studentResponses.push(isCorrect);
        } else {
          studentResponses.push(NaN); // Missing response
        }
      });
      responseMatrix.push(studentResponses);
    });

    // Use Python 3PL batch estimation
    console.log(`Starting IRT parameter estimation for ${attempts.length} students and ${mcqQuestions.length} questions`);
    let batchResult;
    try {
      batchResult = await pythonEvaluators.batchEstimateIRT(responseMatrix);
    } catch (error) {
      console.error('Python batch IRT failed:', error.message);
      console.log('Falling back to JavaScript IRT implementation');
      const updates = irtService.updateItemParameters(req.params.id, attempts);
      
      // Update question parameters
      test.questions.forEach(question => {
        const qId = question._id.toString();
        if (updates[qId]) {
          question.difficulty = updates[qId].difficulty;
          question.discrimination = updates[qId].discrimination;
        }
      });

      await test.save();
      return res.json({ 
        message: 'IRT parameters updated (JavaScript fallback - Python timeout)', 
        updates,
        note: 'Used simplified 2PL model due to timeout. Consider reducing student count or questions for 3PL.'
      });
    }

    if (!batchResult || batchResult.error) {
      return res.status(500).json({ 
        message: 'Failed to estimate parameters. Please try again.',
        error: batchResult?.error 
      });
    }

    // Update question parameters with 3PL results
    const updates = {};
    mcqQuestions.forEach((question, index) => {
      question.difficulty = batchResult.difficulties[index];
      question.discrimination = batchResult.discriminations[index];
      question.guessing = batchResult.guessings[index];
      
      updates[question._id.toString()] = {
        difficulty: batchResult.difficulties[index],
        discrimination: batchResult.discriminations[index],
        guessing: batchResult.guessings[index]
      };
    });

    // Mark test as IRT updated
    test.irtAutoUpdated = true;
    test.irtLastUpdated = new Date();
    await test.save();

    // Rescore all existing attempts with updated parameters
    console.log(`Rescoring ${attempts.length} existing student attempts with updated IRT parameters`);
    let rescoredCount = 0;
    
    for (const attempt of attempts) {
      try {
        // Get MCQ questions and answers in matching order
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
          
          // Rescore with updated parameters
          const irtResult = await irtService.scoreTest(mcqAnswers, mcqQuestions);
          
          if (irtResult && irtResult.ability !== undefined && !isNaN(irtResult.ability)) {
            // Update ability
            attempt.irtAbility = irtResult.ability;
            
            // Update MCQ scores with new IRT weighting
            if (irtResult.scoredAnswers && Array.isArray(irtResult.scoredAnswers)) {
              irtResult.scoredAnswers.forEach((scoredAnswer) => {
                if (scoredAnswer && scoredAnswer.evaluationMethod === 'irt' && scoredAnswer.questionId) {
                  const answerIndex = attempt.answers.findIndex(
                    a => a.questionId && a.questionId.toString() === scoredAnswer.questionId.toString()
                  );
                  if (answerIndex !== -1) {
                    // Update only MCQ scores, keep other question types unchanged
                    attempt.answers[answerIndex].score = scoredAnswer.score;
                    attempt.answers[answerIndex].maxScore = scoredAnswer.maxScore;
                    attempt.answers[answerIndex].feedback = scoredAnswer.feedback;
                    attempt.answers[answerIndex].evaluationMethod = 'irt';
                  }
                }
              });
            }
            
            // Recalculate total score
            attempt.totalScore = attempt.answers.reduce((sum, a) => sum + (a.score || 0), 0);
            attempt.maxScore = attempt.answers.reduce((sum, a) => sum + (a.maxScore || 0), 0);
            
            // Mark as modified and save
            attempt.markModified('answers');
            await attempt.save();
            rescoredCount++;
            
            console.log(`Rescored student ${attempt.student}: ability=${irtResult.ability.toFixed(2)}, score=${attempt.totalScore.toFixed(1)}/${attempt.maxScore.toFixed(1)}`);
          }
        }
      } catch (rescoreError) {
        console.error(`Error rescoring attempt ${attempt._id}:`, rescoreError.message);
        // Continue with other attempts even if one fails
      }
    }

    console.log(`Successfully rescored ${rescoredCount}/${attempts.length} student attempts`);

    res.json({ 
      message: 'IRT parameters updated using 3PL with EM algorithm', 
      updates,
      studentsAnalyzed: attempts.length,
      studentsRescored: rescoredCount,
      abilities: batchResult.abilities
    });
  } catch (error) {
    console.error('Error updating IRT:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get test analytics
router.get('/tests/:id/analytics', protect, teacher, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Get all attempts for this test
    const attempts = await TestAttempt.find({ test: req.params.id })
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });

    // Calculate analytics
    const totalStudents = attempts.length;
    const evaluatedAttempts = attempts.filter(a => a.status === 'evaluated' || a.status === 'flagged');

    // Score distribution (0-20%, 20-40%, 40-60%, 60-80%, 80-100%)
    const scoreRanges = [
      { range: '0-20', count: 0 },
      { range: '20-40', count: 0 },
      { range: '40-60', count: 0 },
      { range: '60-80', count: 0 },
      { range: '80-100', count: 0 }
    ];

    evaluatedAttempts.forEach(attempt => {
      const percentage = (attempt.totalScore / attempt.maxScore) * 100;
      if (percentage < 20) scoreRanges[0].count++;
      else if (percentage < 40) scoreRanges[1].count++;
      else if (percentage < 60) scoreRanges[2].count++;
      else if (percentage < 80) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });

    // IRT Ability distribution
    const abilityRanges = [
      { range: '< -2', count: 0 },
      { range: '-2 to -1', count: 0 },
      { range: '-1 to 0', count: 0 },
      { range: '0 to 1', count: 0 },
      { range: '1 to 2', count: 0 },
      { range: '> 2', count: 0 }
    ];

    evaluatedAttempts.forEach(attempt => {
      const ability = attempt.irtAbility || 0;
      if (ability < -2) abilityRanges[0].count++;
      else if (ability < -1) abilityRanges[1].count++;
      else if (ability < 0) abilityRanges[2].count++;
      else if (ability < 1) abilityRanges[3].count++;
      else if (ability < 2) abilityRanges[4].count++;
      else abilityRanges[5].count++;
    });

    // Question statistics for ALL question types
    const questionStats = test.questions.map((question, index) => {
      const qId = question._id.toString();
      let correctCount = 0;
      let totalAttempts = 0;
      let totalTime = 0;
      let totalScore = 0;
      let totalMaxScore = 0;

      evaluatedAttempts.forEach(attempt => {
        const answer = attempt.answers.find(a => a.questionId.toString() === qId);
        if (answer) {
          totalAttempts++;
          totalTime += answer.timeTaken || 0;
          totalScore += answer.score || 0;
          totalMaxScore += answer.maxScore || 0;
          
          // For MCQ, check if correct
          if (question.type === 'mcq' && answer.answer === question.correctAnswer) {
            correctCount++;
          }
        }
      });

      return {
        questionNumber: index + 1,
        type: question.type,
        correctCount,
        totalAttempts,
        correctPercentage: question.type === 'mcq' && totalAttempts > 0 
          ? (correctCount / totalAttempts) * 100 
          : 0,
        avgScorePercentage: totalMaxScore > 0 ? (totalScore / totalMaxScore) * 100 : 0,
        difficulty: question.difficulty || 0,
        discrimination: question.discrimination || 1.0,
        avgTime: totalAttempts > 0 ? totalTime / totalAttempts : 0
      };
    });

    // Calculate average score by question type
    const avgScoreByType = {
      mcq: 0,
      coding: 0,
      essay: 0
    };

    ['mcq', 'coding', 'essay'].forEach(type => {
      const questionsOfType = questionStats.filter(q => q.type === type);
      if (questionsOfType.length > 0) {
        const avgScore = questionsOfType.reduce((sum, q) => sum + q.avgScorePercentage, 0) / questionsOfType.length;
        avgScoreByType[type] = avgScore;
      }
    });

    // Status counts
    const statusCounts = {
      evaluated: attempts.filter(a => a.status === 'evaluated').length,
      flagged: attempts.filter(a => a.status === 'flagged').length,
      pending: attempts.filter(a => a.status === 'submitted').length
    };

    // Calculate averages
    const averageScore = evaluatedAttempts.length > 0
      ? evaluatedAttempts.reduce((sum, a) => sum + (a.totalScore / a.maxScore) * 100, 0) / evaluatedAttempts.length
      : 0;

    const averageAbility = evaluatedAttempts.length > 0
      ? evaluatedAttempts.reduce((sum, a) => sum + (a.irtAbility || 0), 0) / evaluatedAttempts.length
      : 0;

    // Student data for scatter plot
    const students = evaluatedAttempts.map(a => ({
      name: a.student?.name,
      totalScore: a.totalScore,
      maxScore: a.maxScore,
      timeTaken: a.timeTaken || 0,
      irtAbility: a.irtAbility || 0
    }));

    res.json({
      totalStudents,
      averageScore,
      averageAbility,
      scoreDistribution: scoreRanges,
      abilityDistribution: abilityRanges,
      questionStats,
      avgScoreByType,
      statusCounts,
      students
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get attempt details for proctoring review
router.get('/attempts/:id', protect, teacher, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.id)
      .populate('student', 'name email')
      .populate('test', 'title');
    
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    res.json(attempt);
  } catch (error) {
    console.error('Error fetching attempt:', error);
    res.status(500).json({ message: error.message });
  }
});

// Approve attempt
router.post('/attempts/:id/approve', protect, teacher, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.id);
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    attempt.status = 'evaluated';
    await attempt.save();

    res.json({ message: 'Attempt approved successfully', attempt });
  } catch (error) {
    console.error('Error approving attempt:', error);
    res.status(500).json({ message: error.message });
  }
});

// Reject attempt
router.post('/attempts/:id/reject', protect, teacher, async (req, res) => {
  try {
    const { reason } = req.body;
    const attempt = await TestAttempt.findById(req.params.id);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    attempt.status = 'rejected';
    attempt.rejectionReason = reason;
    await attempt.save();

    res.json({ message: 'Attempt rejected successfully', attempt });
  } catch (error) {
    console.error('Error rejecting attempt:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
