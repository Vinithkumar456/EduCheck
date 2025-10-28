import { GoogleGenerativeAI } from '@google/generative-ai';
import pythonEvaluators from './pythonEvaluators.js';

class EssayEvaluator {
  constructor() {
    this.genAI = process.env.GEMINI_API_KEY 
      ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      : null;
  }

  // Simplified SBERT-like semantic similarity
  calculateSemanticSimilarity(text1, text2) {
    // Convert to lowercase and split into words
    const words1 = text1.toLowerCase().match(/\b\w+\b/g) || [];
    const words2 = text2.toLowerCase().match(/\b\w+\b/g) || [];

    // Calculate Jaccard similarity
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);

    return intersection.size / union.size;
  }

  // Keyword-based evaluation
  evaluateKeywords(essay, keywords) {
    if (!keywords || keywords.length === 0) return 0;

    const essayLower = essay.toLowerCase();
    const foundKeywords = keywords.filter(keyword => 
      essayLower.includes(keyword.toLowerCase())
    );

    return foundKeywords.length / keywords.length;
  }

  // T5-inspired evaluation (using Gemini as proxy)
  async evaluateWithT5(essay, question) {
    // Re-check API key in case it wasn't loaded during construction
    if (!this.genAI && process.env.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    
    if (!this.genAI) {
      console.log('Gemini API key not found, using fallback evaluation');
      return this.fallbackEvaluation(essay, question);
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const prompt = `
You are an essay grading assistant using advanced NLP techniques.

Question: ${question.question}
${question.rubric ? `Rubric: ${question.rubric}` : ''}
Maximum Points: ${question.points}
${question.maxWords ? `Word Limit: ${question.maxWords}` : ''}

Student Essay:
"""
${essay}
"""

Evaluate this essay based on:
1. Relevance to the question
2. Content quality and depth
3. Structure and coherence
4. Grammar and language
5. Completeness

Provide:
- Score out of ${question.points} (as a number)
- Detailed feedback (4-6 points)
- Strengths (2-3 points)
- Areas for improvement (2-3 points)

Format:
SCORE: [number]
FEEDBACK:
- [point 1]
- [point 2]
STRENGTHS:
- [point 1]
- [point 2]
IMPROVEMENTS:
- [point 1]
- [point 2]
`;

      const result = await model.generateContent(prompt);
      const response = result.response.text();

      // Parse response
      const scoreMatch = response.match(/SCORE:\s*(\d+\.?\d*)/i);
      const feedbackMatch = response.match(/FEEDBACK:([\s\S]*?)(?=STRENGTHS:|$)/i);
      const strengthsMatch = response.match(/STRENGTHS:([\s\S]*?)(?=IMPROVEMENTS:|$)/i);
      const improvementsMatch = response.match(/IMPROVEMENTS:([\s\S]*)/i);

      const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0;
      
      let feedback = [];
      if (feedbackMatch) {
        feedback.push('Feedback:', ...feedbackMatch[1].trim().split('\n').filter(l => l.trim()));
      }
      if (strengthsMatch) {
        feedback.push('\nStrengths:', ...strengthsMatch[1].trim().split('\n').filter(l => l.trim()));
      }
      if (improvementsMatch) {
        feedback.push('\nAreas for Improvement:', ...improvementsMatch[1].trim().split('\n').filter(l => l.trim()));
      }

      return {
        points: Math.min(score, question.points),
        feedback
      };
    } catch (error) {
      console.error('T5/Gemini evaluation error:', error);
      return this.fallbackEvaluation(essay, question);
    }
  }

  // SBERT-based evaluation
  evaluateWithSBERT(essay, question) {
    const score = { points: 0, feedback: [] };
    const maxPoints = question.points;

    // Calculate semantic similarity with question
    const similarity = this.calculateSemanticSimilarity(essay, question.question);
    score.feedback.push(`Relevance to question: ${(similarity * 100).toFixed(1)}%`);

    // Keyword coverage
    let keywordScore = 0;
    if (question.keywords && question.keywords.length > 0) {
      keywordScore = this.evaluateKeywords(essay, question.keywords);
      score.feedback.push(`Keyword coverage: ${(keywordScore * 100).toFixed(1)}%`);
    }

    // Word count check
    const wordCount = essay.split(/\s+/).length;
    let lengthScore = 1;
    if (question.maxWords) {
      if (wordCount > question.maxWords) {
        lengthScore = 0.8;
        score.feedback.push(`⚠ Exceeded word limit (${wordCount}/${question.maxWords})`);
      } else if (wordCount < question.maxWords * 0.5) {
        lengthScore = 0.7;
        score.feedback.push(`⚠ Essay too short (${wordCount}/${question.maxWords})`);
      } else {
        score.feedback.push(`✓ Word count: ${wordCount}/${question.maxWords}`);
      }
    }

    // Calculate final score
    const finalScore = (similarity * 0.4 + keywordScore * 0.4 + lengthScore * 0.2);
    score.points = maxPoints * finalScore;

    return score;
  }

  // Fallback evaluation
  fallbackEvaluation(essay, question) {
    const result = this.evaluateWithSBERT(essay, question);
    return {
      points: result.points,
      feedback: result.feedback
    };
  }

  // Main evaluation method with weighted scoring
  async evaluateEssay(essay, question, method = 'combined') {
    if (method === 'combined') {
      // Combined evaluation: SBERT (30%) + T5 (20%) + Gemini (30%) + Keyword (20%)
      try {
        // Try Python T5 evaluation first
        let t5Result = null;
        try {
          console.log('🔄 Attempting Python T5 evaluation...');
          t5Result = await pythonEvaluators.evaluateEssay(essay, question);
          console.log('✅ Python T5 evaluation successful:', {
            hasResult: !!t5Result,
            hasError: !!t5Result?.error,
            score: t5Result?.score
          });
        } catch (t5Error) {
          console.error('❌ Python T5 evaluation failed:', t5Error.message);
          console.log('⚠️ Falling back to SBERT + Gemini only');
        }
        
        const sbertResult = this.evaluateWithSBERT(essay, question);
        const geminiResult = await this.evaluateWithT5(essay, question);
        
        // Weighted average
        let finalScore, feedback;
        
        if (t5Result && !t5Result.error) {
          // With T5: SBERT (30%) + T5 (20%) + Gemini (30%) + Keyword (20%)
          const weights = {
            sbert: 0.3,
            t5: 0.2,
            gemini: 0.3,
            keyword: 0.2
          };
          
          finalScore = (
            sbertResult.points * weights.sbert +
            t5Result.score * weights.t5 +
            geminiResult.points * weights.gemini +
            sbertResult.points * weights.keyword
          );
          
          feedback = [
            '=== Combined Evaluation (SBERT + T5 + Gemini) ===',
            '',
            '📊 SBERT Analysis (30%):',
            ...sbertResult.feedback,
            '',
            '🤖 T5 Analysis (20%):',
            t5Result.feedback,
            '',
            '🌟 Gemini AI Analysis (30%):',
            ...(Array.isArray(geminiResult.feedback) ? geminiResult.feedback : [geminiResult.feedback]),
            '',
            `Final Score: ${finalScore.toFixed(2)}/${question.points}`
          ];
        } else {
          // Without T5: SBERT (40%) + Gemini (40%) + Keyword (20%)
          const weights = {
            sbert: 0.4,
            gemini: 0.4,
            keyword: 0.2
          };
          
          finalScore = (
            sbertResult.points * weights.sbert +
            geminiResult.points * weights.gemini +
            sbertResult.points * weights.keyword
          );
          
          feedback = [
            '=== Combined Evaluation (SBERT + Gemini) ===',
            '',
            '📊 SBERT Analysis (40%):',
            ...sbertResult.feedback,
            '',
            '🤖 Gemini AI Analysis (40%):',
            ...(Array.isArray(geminiResult.feedback) ? geminiResult.feedback : [geminiResult.feedback]),
            '',
            `Final Score: ${finalScore.toFixed(2)}/${question.points}`
          ];
        }
        
        return {
          score: finalScore,
          maxScore: question.points,
          feedback: feedback.join('\n'),
          evaluationMethod: t5Result ? 'sbert+t5+gemini' : 'sbert+gemini'
        };
      } catch (error) {
        console.error('Combined evaluation error:', error);
        // Fallback to Gemini only
        const result = await this.evaluateWithT5(essay, question);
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
      case 't5':
      case 'gemini':
        result = await this.evaluateWithT5(essay, question);
        break;
      case 'sbert':
        result = this.evaluateWithSBERT(essay, question);
        break;
      default:
        result = await this.evaluateWithT5(essay, question);
    }

    return {
      score: result.points,
      maxScore: question.points,
      feedback: Array.isArray(result.feedback) ? result.feedback.join('\n') : result.feedback,
      evaluationMethod: method
    };
  }
}

export default new EssayEvaluator();
