import { GoogleGenerativeAI } from '@google/generative-ai';
import pythonExecutor from './pythonExecutor.js';
import pythonEvaluators from './pythonEvaluators.js';

class CodingEvaluator {
  constructor() {
    this.genAI = process.env.GEMINI_API_KEY 
      ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      : null;
  }

  // AST-based evaluation (simplified - checks for key structures)
  async evaluateWithAST(code, question) {
    // Try Python AST implementation first (more accurate for Python code)
    try {
      const result = await pythonEvaluators.evaluateCode(code, question, 'ast');
      if (result && !result.error) {
        return {
          points: result.score,
          feedback: [result.feedback]
        };
      }
    } catch (error) {
      console.log('Falling back to JavaScript AST evaluation');
    }

    // Fallback to JavaScript implementation
    return this.evaluateWithASTJS(code, question);
  }

  // JavaScript AST fallback
  evaluateWithASTJS(code, question) {
    try {
      const score = { points: 0, feedback: [] };
      const maxPoints = question.points;

      // Check for basic syntax elements (more lenient)
      const checks = {
        hasFunction: /function\s+\w+|def\s+\w+|const\s+\w+\s*=\s*\(|lambda/.test(code),
        hasLoop: /for\s*\(|while\s*\(|for\s+\w+\s+in|map\(|filter\(/.test(code),
        hasConditional: /if\s*\(|if\s+\w+/.test(code),
        hasOutput: /print\s*\(|console\.log|return\s+/.test(code),
        hasInput: /input\s*\(|scanf|cin>>/.test(code),
        hasVariables: /\w+\s*=\s*/.test(code),
      };

      let structureScore = 0;
      let checksFound = 0;
      
      if (checks.hasFunction) {
        structureScore += 0.2;
        checksFound++;
        score.feedback.push('✓ Function/Lambda found');
      }
      if (checks.hasLoop) {
        structureScore += 0.2;
        checksFound++;
        score.feedback.push('✓ Loop/Iteration found');
      }
      if (checks.hasConditional) {
        structureScore += 0.2;
        checksFound++;
        score.feedback.push('✓ Conditional logic found');
      }
      if (checks.hasOutput) {
        structureScore += 0.2;
        checksFound++;
        score.feedback.push('✓ Output statement found');
      }
      if (checks.hasInput) {
        structureScore += 0.1;
        checksFound++;
        score.feedback.push('✓ Input handling found');
      }
      if (checks.hasVariables) {
        structureScore += 0.1;
        checksFound++;
        score.feedback.push('✓ Variable assignment found');
      }

      // Give at least 50% if any code structure is found
      if (checksFound > 0 && structureScore < 0.5) {
        structureScore = 0.5;
      }

      score.points = maxPoints * Math.min(1, structureScore);
      return score;
    } catch (error) {
      return { points: 0, feedback: ['Error in AST analysis'] };
    }
  }

  // Regex-based pattern matching
  async evaluateWithRegex(code, question) {
    // Try Python regex implementation first
    try {
      const result = await pythonEvaluators.evaluateCode(code, question, 'regex');
      if (result && !result.error) {
        return {
          points: result.score,
          feedback: [result.feedback]
        };
      }
    } catch (error) {
      console.log('Falling back to JavaScript regex evaluation');
    }

    // Fallback to JavaScript implementation
    return this.evaluateWithRegexJS(code, question);
  }

  // JavaScript regex fallback
  evaluateWithRegexJS(code, question) {
    const score = { points: 0, feedback: [] };
    const maxPoints = question.points;

    // Define patterns to check (more comprehensive)
    const patterns = [
      { regex: /\w+\s*=\s*\[.*\]|list\(|\[.*\]/, desc: 'List/Array usage', weight: 0.15 },
      { regex: /\w+\s*=\s*\{.*\}|dict\(|\{.*:.*\}/, desc: 'Dictionary/Object usage', weight: 0.15 },
      { regex: /\.split\(|\.join\(|\.map\(|\.filter\(/, desc: 'String/Array methods', weight: 0.15 },
      { regex: /int\(|float\(|str\(|len\(|sum\(/, desc: 'Built-in functions', weight: 0.15 },
      { regex: /\+|-|\*|\/|%|==|!=|<|>/, desc: 'Operators', weight: 0.1 },
      { regex: /try\s*{|try:|except|catch/, desc: 'Error handling', weight: 0.1 },
      { regex: /class\s+\w+/, desc: 'Class definition', weight: 0.1 },
      { regex: /import\s+|from\s+\w+\s+import|require\(/, desc: 'Module imports', weight: 0.1 },
    ];

    let totalWeight = 0;
    patterns.forEach(pattern => {
      if (pattern.regex.test(code)) {
        totalWeight += pattern.weight;
        score.feedback.push(`✓ ${pattern.desc}`);
      }
    });

    // Give at least 50% if any patterns are found
    if (totalWeight > 0 && totalWeight < 0.5) {
      totalWeight = 0.5;
    }

    score.points = maxPoints * Math.min(1, totalWeight);
    return score;
  }

  // Gemini AI evaluation
  async evaluateWithGemini(code, question) {
    // Re-check API key in case it wasn't loaded during construction
    if (!this.genAI && process.env.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    
    if (!this.genAI) {
      console.log('Gemini API key not found in environment');
      return { 
        points: 0, 
        feedback: ['Gemini API key not configured'] 
      };
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const prompt = `
You are a coding instructor evaluating student code.

Question: ${question.question}
Maximum Points: ${question.points}

Student Code:
\`\`\`
${code}
\`\`\`

Evaluate this code based on:
1. Correctness and logic
2. Code quality and style
3. Efficiency
4. Best practices

Provide:
- Score out of ${question.points} (as a number)
- Detailed feedback (3-5 bullet points)

Format your response as:
SCORE: [number]
FEEDBACK:
- [point 1]
- [point 2]
- [point 3]
`;

      const result = await model.generateContent(prompt);
      const response = result.response.text();

      // Parse response
      const scoreMatch = response.match(/SCORE:\s*(\d+\.?\d*)/i);
      const feedbackMatch = response.match(/FEEDBACK:([\s\S]*)/i);

      const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0;
      const feedback = feedbackMatch 
        ? feedbackMatch[1].trim().split('\n').filter(line => line.trim())
        : ['Evaluation completed'];

      return {
        points: Math.min(score, question.points),
        feedback
      };
    } catch (error) {
      console.error('Gemini evaluation error:', error);
      return { 
        points: 0, 
        feedback: ['Error in AI evaluation'] 
      };
    }
  }

  // Real Python interpreter execution
  async evaluateWithInterpreter(code, question) {
    try {
      // Use the real Python executor
      const result = await pythonExecutor.evaluateCode(code, question);
      
      return {
        points: result.score,
        feedback: [result.feedback]
      };
    } catch (error) {
      console.error('Python execution error:', error);
      return {
        points: 0,
        feedback: [`Execution error: ${error.message}`]
      };
    }
  }

  // Main evaluation method with weighted scoring
  async evaluateCode(code, question, method = 'combined') {
    if (method === 'python-interpreter') {
      // Use real Python interpreter for Python code
      const result = await this.evaluateWithInterpreter(code, question);
      return {
        score: result.points,
        maxScore: question.points,
        feedback: result.feedback.join('\n'),
        evaluationMethod: 'python-interpreter'
      };
    }
    
    if (method === 'combined') {
      // Combined evaluation: Gemini (70%) + AST (15%) + Regex (15%)
      // Gemini is primary evaluator, AST/Regex provide structural validation
      try {
        const astResult = await this.evaluateWithAST(code, question);
        const regexResult = await this.evaluateWithRegex(code, question);
        const geminiResult = await this.evaluateWithGemini(code, question);
        
        // Weighted average - Gemini is primary (70%), structural checks are secondary
        const weights = {
          gemini: 0.70,
          ast: 0.15,
          regex: 0.15
        };
        
        const finalScore = (
          geminiResult.points * weights.gemini +
          astResult.points * weights.ast +
          regexResult.points * weights.regex
        );
        
        const feedback = [
          '=== Combined Evaluation ===',
          '',
          '🤖 Gemini AI Analysis (70%):',
          ...(Array.isArray(geminiResult.feedback) ? geminiResult.feedback : [geminiResult.feedback]),
          '',
          '🔍 AST Analysis (15%):',
          ...astResult.feedback,
          '',
          '📝 Pattern Analysis (15%):',
          ...regexResult.feedback,
          '',
          `Final Score: ${finalScore.toFixed(2)}/${question.points}`
        ];
        
        return {
          score: finalScore,
          maxScore: question.points,
          feedback: feedback.join('\n'),
          evaluationMethod: 'combined'
        };
      } catch (error) {
        console.error('Combined evaluation error:', error);
        // Fallback to Gemini only
        const result = await this.evaluateWithGemini(code, question);
        return {
          score: result.points,
          maxScore: question.points,
          feedback: Array.isArray(result.feedback) ? result.feedback.join('\n') : result.feedback,
          evaluationMethod: 'gemini'
        };
      }
    }
    
    // Single method evaluation
    let result;
    switch (method) {
      case 'ast':
        result = await this.evaluateWithAST(code, question);
        break;
      case 'regex':
        result = await this.evaluateWithRegex(code, question);
        break;
      case 'gemini':
        result = await this.evaluateWithGemini(code, question);
        break;
      default:
        result = await this.evaluateWithGemini(code, question);
    }

    return {
      score: result.points,
      maxScore: question.points,
      feedback: Array.isArray(result.feedback) ? result.feedback.join('\n') : result.feedback,
      evaluationMethod: method
    };
  }
}

export default new CodingEvaluator();
