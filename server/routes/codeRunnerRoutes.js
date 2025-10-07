import express from 'express';
import pythonExecutor from '../services/pythonExecutor.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Run code endpoint (for testing before submission)
router.post('/run', protect, async (req, res) => {
  try {
    const { code, language, input } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Code is required' });
    }

    // Currently only Python is supported
    if (language !== 'python') {
      return res.status(400).json({ 
        message: 'Only Python is currently supported',
        output: '',
        error: 'Language not supported'
      });
    }

    // Run the code with provided input
    const result = await pythonExecutor.runPythonCode(code, input || '');

    res.json({
      output: result.output,
      error: result.error,
      executionTime: result.executionTime,
      success: !result.error
    });

  } catch (error) {
    res.status(500).json({
      message: 'Execution failed',
      output: '',
      error: error.message,
      success: false
    });
  }
});

// Run code with test cases (for validation)
router.post('/test', protect, async (req, res) => {
  try {
    const { code, language, testCases } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Code is required' });
    }

    if (!testCases || testCases.length === 0) {
      return res.status(400).json({ message: 'Test cases are required' });
    }

    // Currently only Python is supported
    if (language !== 'python') {
      return res.status(400).json({ 
        message: 'Only Python is currently supported'
      });
    }

    // Execute code with test cases
    const results = await pythonExecutor.executeCode(code, testCases, language);

    res.json(results);

  } catch (error) {
    res.status(500).json({
      message: 'Test execution failed',
      error: error.message,
      passed: 0,
      failed: 0,
      total: 0,
      testResults: []
    });
  }
});

export default router;
