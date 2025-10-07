import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PythonEvaluators {
  constructor() {
    this.pythonDir = path.join(__dirname, '../python');
    this.timeout = 10000; // 10 seconds timeout (reduced from 60s)
  }

  // Execute Python script with JSON input/output
  async executePythonScript(scriptName, inputData) {
    return new Promise((resolve, reject) => {
      const scriptPath = path.join(this.pythonDir, scriptName);
      const python = spawn('python', [scriptPath]);

      let stdout = '';
      let stderr = '';

      // Send input data as JSON
      python.stdin.write(JSON.stringify(inputData));
      python.stdin.end();

      python.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      python.on('close', (code) => {
        if (code === 0 && stdout) {
          try {
            const result = JSON.parse(stdout);
            resolve(result);
          } catch (error) {
            reject(new Error(`Failed to parse Python output: ${stdout}`));
          }
        } else {
          reject(new Error(stderr || `Python script exited with code ${code}`));
        }
      });

      python.on('error', (error) => {
        reject(new Error(`Failed to start Python: ${error.message}`));
      });

      // Timeout handler
      setTimeout(() => {
        python.kill();
        reject(new Error('Python script timeout'));
      }, this.timeout);
    });
  }

  // IRT Evaluation
  async evaluateWithIRT(answers, questions) {
    try {
      const result = await this.executePythonScript('irt_evaluator.py', {
        mode: 'score',
        answers,
        questions,
      });
      return result;
    } catch (error) {
      console.error('IRT evaluation error:', error);
      // Fallback to JavaScript implementation
      return null;
    }
  }

  // Batch IRT Parameter Estimation
  async batchEstimateIRT(responseMatrix) {
    try {
      const result = await this.executePythonScript('irt_evaluator.py', {
        mode: 'batch',
        responseMatrix,
      });
      return result;
    } catch (error) {
      console.error('Batch IRT estimation error:', error);
      return null;
    }
  }

  // Essay Evaluation with SBERT
  async evaluateEssay(essay, question) {
    try {
      const result = await this.executePythonScript('essay_evaluator.py', {
        essay,
        question,
      });
      return result;
    } catch (error) {
      console.error('Essay evaluation error:', error);
      return null;
    }
  }

  // Code Evaluation with AST/Regex
  async evaluateCode(code, question, method = 'ast') {
    try {
      const result = await this.executePythonScript('code_evaluator.py', {
        code,
        question,
        method,
      });
      return result;
    } catch (error) {
      console.error('Code evaluation error:', error);
      return null;
    }
  }
}

export default new PythonEvaluators();
