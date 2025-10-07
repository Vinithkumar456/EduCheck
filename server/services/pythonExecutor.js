import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PythonExecutor {
  constructor() {
    this.timeout = 5000; // 5 seconds timeout
    this.tempDir = path.join(__dirname, '../temp');
    this.ensureTempDir();
  }

  async ensureTempDir() {
    try {
      await fs.mkdir(this.tempDir, { recursive: true });
    } catch (error) {
      console.error('Error creating temp directory:', error);
    }
  }

  // Execute Python code with test cases
  async executeCode(code, testCases, language = 'python') {
    const results = {
      passed: 0,
      failed: 0,
      total: testCases.length,
      testResults: [],
      error: null,
    };

    // Only Python is supported for now
    if (language !== 'python') {
      results.error = `Language ${language} not supported yet. Only Python is available.`;
      return results;
    }

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const result = await this.runPythonCode(code, testCase.input);

      const passed = this.compareOutputs(result.output, testCase.expectedOutput);

      results.testResults.push({
        testCase: i + 1,
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: result.output,
        error: result.error,
        passed,
        executionTime: result.executionTime,
      });

      if (passed) {
        results.passed++;
      } else {
        results.failed++;
      }
    }

    return results;
  }

  // Run Python code with input
  async runPythonCode(code, input) {
    const startTime = Date.now();
    const tempFile = path.join(this.tempDir, `code_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.py`);

    try {
      // Write code to temporary file
      await fs.writeFile(tempFile, code);

      // Execute Python code
      const result = await this.executePython(tempFile, input);
      
      // Clean up temp file
      await fs.unlink(tempFile).catch(() => {});

      return {
        output: result.stdout.trim(),
        error: result.stderr,
        executionTime: Date.now() - startTime,
      };
    } catch (error) {
      // Clean up temp file on error
      await fs.unlink(tempFile).catch(() => {});

      return {
        output: '',
        error: error.message,
        executionTime: Date.now() - startTime,
      };
    }
  }

  // Execute Python file
  executePython(filePath, input) {
    return new Promise((resolve, reject) => {
      const python = spawn('python', [filePath], {
        timeout: this.timeout,
      });

      let stdout = '';
      let stderr = '';

      // Send input to stdin if provided
      if (input) {
        // Preserve original input format (don't split spaces)
        // If input has explicit newlines, keep them
        // If input is space-separated (like "1 2 3"), keep it on one line
        const inputText = input.trim();
        python.stdin.write(inputText + '\n');
        python.stdin.end();
      } else {
        python.stdin.end();
      }

      python.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      python.on('close', (code) => {
        if (code === 0 || stdout) {
          resolve({ stdout, stderr, code });
        } else {
          reject(new Error(stderr || `Process exited with code ${code}`));
        }
      });

      python.on('error', (error) => {
        reject(new Error(`Failed to start Python: ${error.message}`));
      });

      // Timeout handler
      setTimeout(() => {
        python.kill();
        reject(new Error('Execution timeout (5 seconds)'));
      }, this.timeout);
    });
  }

  // Compare outputs (handles whitespace differences)
  compareOutputs(actual, expected) {
    const normalizeOutput = (str) => {
      return str
        .toString()
        .trim()
        .replace(/\r\n/g, '\n')
        .replace(/\s+/g, ' ');
    };

    return normalizeOutput(actual) === normalizeOutput(expected);
  }

  // Evaluate code with scoring
  async evaluateCode(code, question) {
    const { testCases, points } = question;

    if (!testCases || testCases.length === 0) {
      return {
        score: 0,
        maxScore: points,
        feedback: 'No test cases defined for this question',
        passed: 0,
        total: 0,
      };
    }

    try {
      const results = await this.executeCode(code, testCases, question.language || 'python');

      const passRate = results.passed / results.total;
      const score = points * passRate;

      const feedback = this.generateFeedback(results);

      return {
        score,
        maxScore: points,
        feedback,
        passed: results.passed,
        total: results.total,
        testResults: results.testResults,
      };
    } catch (error) {
      return {
        score: 0,
        maxScore: points,
        feedback: `Execution error: ${error.message}`,
        passed: 0,
        total: testCases.length,
      };
    }
  }

  // Generate feedback based on results
  generateFeedback(results) {
    const lines = [];

    lines.push(`Test Results: ${results.passed}/${results.total} passed`);
    lines.push('');

    results.testResults.forEach((test) => {
      const status = test.passed ? '✓ PASS' : '✗ FAIL';
      lines.push(`Test Case ${test.testCase}: ${status}`);
      
      if (!test.passed) {
        lines.push(`  Input: ${test.input || '(none)'}`);
        lines.push(`  Expected: ${test.expectedOutput}`);
        lines.push(`  Got: ${test.actualOutput || '(no output)'}`);
        if (test.error) {
          lines.push(`  Error: ${test.error}`);
        }
      }
      
      lines.push('');
    });

    if (results.passed === results.total) {
      lines.push('🎉 All test cases passed!');
    } else if (results.passed > 0) {
      lines.push(`⚠️ ${results.failed} test case(s) failed. Review the output above.`);
    } else {
      lines.push('❌ All test cases failed. Check your code logic.');
    }

    return lines.join('\n');
  }
}

export default new PythonExecutor();
