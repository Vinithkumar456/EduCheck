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
    let batchResult;
    try {
      batchResult = await pythonEvaluators.batchEstimateIRT(responseMatrix);
    } catch (error) {
      console.error('Python batch IRT failed, using JavaScript fallback');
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
      return res.json({ message: 'IRT parameters updated (JavaScript)', updates });
    }

    if (!batchResult || batchResult.error) {
      return res.status(500).json({ 
        message: 'Failed to estimate parameters',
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

    await test.save();

    res.json({ 
      message: 'IRT parameters updated using 3PL with EM algorithm', 
      updates,
      studentsAnalyzed: attempts.length,
      abilities: batchResult.abilities
    });
  } catch (error) {
    console.error('Error updating IRT:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
