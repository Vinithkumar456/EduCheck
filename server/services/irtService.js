// Item Response Theory (IRT) Service
// Implements 2-Parameter Logistic Model (2PL)
import pythonEvaluators from './pythonEvaluators.js';

class IRTService {
  constructor() {
    this.maxIterations = 100;
    this.tolerance = 0.001;
  }

  // Calculate probability of correct response using 2PL model
  // P(θ) = 1 / (1 + e^(-a(θ - b)))
  // θ = ability, a = discrimination, b = difficulty
  probability(ability, discrimination, difficulty) {
    const exponent = -discrimination * (ability - difficulty);
    return 1 / (1 + Math.exp(exponent));
  }

  // Estimate student ability using Maximum Likelihood Estimation
  estimateAbility(responses, questions) {
    // Debug logging
    const correctCount = responses.reduce((sum, r) => sum + r, 0);
    const totalQuestions = responses.length;
    console.log(`[IRT Debug] Responses: [${responses.join(',')}], Correct: ${correctCount}/${totalQuestions}`);
    
    // For very few questions (1-2), use simple scoring instead of MLE
    if (questions.length <= 2) {
      // Map percentage correct to ability scale (-3 to +3)
      const percentage = correctCount / totalQuestions;
      // Convert to ability: 0% = -2, 50% = 0, 100% = +2
      const ability = (percentage - 0.5) * 4;
      console.log(`[IRT Debug] Few questions, simple scoring: ability = ${ability.toFixed(2)}`);
      return ability;
    }
    
    // Handle perfect scores (all correct or all wrong)
    if (correctCount === totalQuestions) {
      // All correct - high ability
      console.log(`[IRT Debug] Perfect score (${totalQuestions}/${totalQuestions}), ability = 3.0`);
      return 3.0;
    }
    if (correctCount === 0) {
      // All wrong - low ability
      console.log(`[IRT Debug] Zero score (0/${totalQuestions}), ability = -3.0`);
      return -3.0;
    }
    
    let ability = 0; // Initial estimate
    
    for (let iter = 0; iter < this.maxIterations; iter++) {
      let firstDerivative = 0;
      let secondDerivative = 0;

      for (let i = 0; i < responses.length; i++) {
        const { discrimination, difficulty } = questions[i];
        const response = responses[i]; // 1 for correct, 0 for incorrect
        const prob = this.probability(ability, discrimination, difficulty);

        // First derivative (score function)
        firstDerivative += discrimination * (response - prob);

        // Second derivative (information function) - NOTE: This is negative!
        secondDerivative -= discrimination * discrimination * prob * (1 - prob);
      }

      // Prevent division by zero or very small numbers
      if (Math.abs(secondDerivative) < 0.0001) {
        break;
      }

      // Newton-Raphson update
      // Since secondDerivative is negative (information function), we subtract
      const delta = -firstDerivative / secondDerivative;
      ability += delta;
      
      // Constrain ability to reasonable bounds (-4 to +4)
      ability = Math.max(-4, Math.min(4, ability));

      // Check convergence
      if (Math.abs(delta) < this.tolerance) {
        break;
      }
    }

    // Final bounds check
    ability = Math.max(-3, Math.min(3, ability));
    console.log(`[IRT Debug] Final ability after MLE: ${ability.toFixed(2)}`);
    return ability;
  }

  // Calculate information function (precision of ability estimate)
  information(ability, discrimination, difficulty) {
    const prob = this.probability(ability, discrimination, difficulty);
    return discrimination * discrimination * prob * (1 - prob);
  }

  // Batch update item parameters after multiple students take test
  updateItemParameters(testId, attempts) {
    // This would typically use Expectation-Maximization (EM) algorithm
    // For simplicity, we'll use basic statistics
    const itemStats = {};

    attempts.forEach(attempt => {
      attempt.answers.forEach(answer => {
        const qId = answer.questionId.toString();
        if (!itemStats[qId]) {
          itemStats[qId] = {
            correct: 0,
            total: 0,
            abilities: []
          };
        }
        
        itemStats[qId].total++;
        if (answer.score > 0) {
          itemStats[qId].correct++;
        }
        if (attempt.irtAbility) {
          itemStats[qId].abilities.push(attempt.irtAbility);
        }
      });
    });

    // Calculate updated parameters
    const updates = {};
    Object.keys(itemStats).forEach(qId => {
      const stats = itemStats[qId];
      const pValue = stats.correct / stats.total;
      
      // Estimate difficulty (b parameter)
      // Higher p-value = easier question = lower difficulty
      const difficulty = -Math.log(pValue / (1 - pValue));
      
      // Estimate discrimination (a parameter)
      // Based on variance in abilities of correct vs incorrect responders
      const discrimination = Math.min(2.5, Math.max(0.5, 1.0 + (0.5 - Math.abs(pValue - 0.5))));
      
      updates[qId] = {
        difficulty: isFinite(difficulty) ? difficulty : 0,
        discrimination: isFinite(discrimination) ? discrimination : 1.0
      };
    });

    return updates;
  }

  // Score MCQ test using IRT
  async scoreTest(answers, questions) {
    // Skip Python implementation for now - use JavaScript directly for reliability
    // Python IRT requires scipy/numpy which may not be installed
    return this.scoreTestJS(answers, questions);
  }

  // JavaScript fallback implementation
  scoreTestJS(answers, questions) {
    // Ensure questions have default IRT parameters
    const mcqQuestions = questions.filter(q => q.type === 'mcq').map(q => ({
      ...q,
      discrimination: q.discrimination || 1.0,
      difficulty: q.difficulty || 0.0
    }));
    
    if (mcqQuestions.length === 0) {
      return {
        scoredAnswers: answers,
        ability: 0,
        totalScore: answers.reduce((sum, a) => sum + a.score, 0),
        maxScore: answers.reduce((sum, a) => sum + a.maxScore, 0)
      };
    }
    
    // Build responses array ONLY for MCQ questions (must match mcqQuestions length)
    const responses = [];
    console.log(`[IRT Debug] Building responses from ${questions.length} total questions, ${mcqQuestions.length} MCQs`);
    
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      if (question && question.type === 'mcq') {
        const answer = answers[i];
        const isCorrect = answer && answer.answer === question.correctAnswer ? 1 : 0;
        console.log(`[IRT Debug] Q${i}: student answer=${answer?.answer}, correct=${question.correctAnswer}, isCorrect=${isCorrect}`);
        responses.push(isCorrect);
      }
    }
    
    // Verify responses and questions match
    if (responses.length !== mcqQuestions.length) {
      console.error(`[IRT Debug] Mismatch: ${responses.length} responses vs ${mcqQuestions.length} MCQ questions`);
      return {
        scoredAnswers: answers,
        ability: undefined,
        totalScore: answers.reduce((sum, a) => sum + (a.score || 0), 0),
        maxScore: answers.reduce((sum, a) => sum + (a.maxScore || 0), 0)
      };
    }

    const ability = this.estimateAbility(responses, mcqQuestions);
    
    // Validate ability estimate (only reject if NaN or infinite, 0 is valid)
    if (!isFinite(ability) || isNaN(ability)) {
      console.log('IRT ability estimation failed (NaN/Infinite), using rule-based scoring');
      return {
        scoredAnswers: answers,
        ability: undefined,
        totalScore: answers.reduce((sum, a) => sum + (a.score || 0), 0),
        maxScore: answers.reduce((sum, a) => sum + (a.maxScore || 0), 0)
      };
    }
    
    console.log(`IRT ability calculated: ${ability.toFixed(2)}`);

    // Calculate scores with IRT weighting
    const scoredAnswers = answers.map((answer, index) => {
      const question = questions[index];
      if (question && question.type === 'mcq') {
        const isCorrect = answer.answer === question.correctAnswer;
        const discrimination = question.discrimination || 1.0;
        const difficulty = question.difficulty || 0.0;
        const prob = this.probability(ability, discrimination, difficulty);
        
        // Weight score by information (harder questions worth more)
        const info = this.information(ability, discrimination, difficulty);
        const weight = info / 2; // Normalize
        
        // Preserve all answer fields including questionId
        const scoredAnswer = {
          questionId: answer.questionId,
          answer: answer.answer,
          timeTaken: answer.timeTaken,
          score: isCorrect ? question.points * (1 + weight) : 0,
          maxScore: question.points * (1 + weight),
          feedback: isCorrect ? `Correct! (IRT-weighted score)` : `Incorrect (Expected: ${question.correctAnswer})`,
          evaluationMethod: 'irt'
        };
        
        return scoredAnswer;
      }
      return answer;
    });

    return {
      scoredAnswers,
      ability,
      totalScore: scoredAnswers.reduce((sum, a) => sum + a.score, 0),
      maxScore: scoredAnswers.reduce((sum, a) => sum + a.maxScore, 0)
    };
  }
}

export default new IRTService();
