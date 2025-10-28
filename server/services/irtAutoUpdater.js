import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import irtService from './irtService.js';
import pythonEvaluators from './pythonEvaluators.js';

class IRTAutoUpdater {
  constructor() {
    this.checkInterval = 5 * 60 * 1000; // Check every 5 minutes
    this.isRunning = false;
  }

  // Start the auto-updater
  start() {
    if (this.isRunning) {
      console.log('IRT Auto-updater already running');
      return;
    }

    console.log('Starting IRT Auto-updater service...');
    this.isRunning = true;
    
    // Run immediately on start
    this.checkAndUpdateTests();
    
    // Then run periodically
    this.intervalId = setInterval(() => {
      this.checkAndUpdateTests();
    }, this.checkInterval);
  }

  // Stop the auto-updater
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('IRT Auto-updater service stopped');
  }

  // Check for tests that have ended and need IRT update
  async checkAndUpdateTests() {
    try {
      const now = new Date();
      
      // Find tests that:
      // 1. Have ended (endDate < now)
      // 2. Haven't been auto-updated yet (irtAutoUpdated = false)
      // 3. Have at least 5 student attempts
      const endedTests = await Test.find({
        endDate: { $lt: now },
        irtAutoUpdated: false,
      });

      if (endedTests.length === 0) {
        console.log('[IRT Auto-updater] No tests requiring IRT update');
        return;
      }

      console.log(`[IRT Auto-updater] Found ${endedTests.length} tests to check`);

      for (const test of endedTests) {
        await this.updateTestIRT(test);
      }
    } catch (error) {
      console.error('[IRT Auto-updater] Error checking tests:', error);
    }
  }

  // Update IRT parameters for a specific test
  async updateTestIRT(test) {
    try {
      console.log(`[IRT Auto-updater] Processing test: ${test.title} (${test._id})`);

      // Get all evaluated attempts for this test
      const attempts = await TestAttempt.find({
        test: test._id,
        status: { $in: ['evaluated', 'flagged'] },
      });

      // Need at least 5 attempts for reliable IRT estimation
      if (attempts.length < 5) {
        console.log(`[IRT Auto-updater] Test ${test._id} has only ${attempts.length} attempts (need 5+), skipping for now`);
        // Mark as auto-updated to avoid checking again
        test.irtAutoUpdated = true;
        await test.save();
        return;
      }

      // Get MCQ questions
      const mcqQuestions = test.questions.filter(q => q.type === 'mcq');
      
      if (mcqQuestions.length === 0) {
        console.log(`[IRT Auto-updater] Test ${test._id} has no MCQ questions, skipping`);
        test.irtAutoUpdated = true;
        await test.save();
        return;
      }

      console.log(`[IRT Auto-updater] Updating IRT for ${attempts.length} students, ${mcqQuestions.length} MCQ questions`);

      // Build response matrix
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
            studentResponses.push(NaN);
          }
        });
        responseMatrix.push(studentResponses);
      });

      // Run Python 3PL batch estimation
      let batchResult;
      try {
        batchResult = await pythonEvaluators.batchEstimateIRT(responseMatrix);
      } catch (error) {
        console.error(`[IRT Auto-updater] Python batch IRT failed for test ${test._id}:`, error.message);
        console.log('[IRT Auto-updater] Falling back to JavaScript IRT implementation');
        
        const updates = irtService.updateItemParameters(test._id, attempts);
        
        // Update question parameters with JavaScript fallback
        test.questions.forEach(question => {
          const qId = question._id.toString();
          if (updates[qId]) {
            question.difficulty = updates[qId].difficulty;
            question.discrimination = updates[qId].discrimination;
          }
        });

        test.irtAutoUpdated = true;
        test.irtLastUpdated = new Date();
        await test.save();
        
        console.log(`[IRT Auto-updater] Test ${test._id} updated with JavaScript fallback`);
        return;
      }

      if (!batchResult || batchResult.error) {
        console.error(`[IRT Auto-updater] Failed to estimate parameters for test ${test._id}`);
        test.irtAutoUpdated = true; // Mark as attempted to avoid infinite retries
        await test.save();
        return;
      }

      // Update question parameters with 3PL results
      mcqQuestions.forEach((question, index) => {
        question.difficulty = batchResult.difficulties[index];
        question.discrimination = batchResult.discriminations[index];
        question.guessing = batchResult.guessings[index];
      });

      test.irtAutoUpdated = true;
      test.irtLastUpdated = new Date();
      await test.save();

      console.log(`[IRT Auto-updater] Test ${test._id} parameters updated successfully`);

      // Rescore all existing attempts with updated parameters
      console.log(`[IRT Auto-updater] Rescoring ${attempts.length} existing attempts`);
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

              // Update MCQ scores
              if (irtResult.scoredAnswers && Array.isArray(irtResult.scoredAnswers)) {
                irtResult.scoredAnswers.forEach((scoredAnswer) => {
                  if (scoredAnswer && scoredAnswer.evaluationMethod === 'irt' && scoredAnswer.questionId) {
                    const answerIndex = attempt.answers.findIndex(
                      a => a.questionId && a.questionId.toString() === scoredAnswer.questionId.toString()
                    );
                    if (answerIndex !== -1) {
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

              attempt.markModified('answers');
              await attempt.save();
              rescoredCount++;
            }
          }
        } catch (rescoreError) {
          console.error(`[IRT Auto-updater] Error rescoring attempt ${attempt._id}:`, rescoreError.message);
        }
      }

      console.log(`[IRT Auto-updater] Successfully rescored ${rescoredCount}/${attempts.length} attempts for test ${test._id}`);
    } catch (error) {
      console.error(`[IRT Auto-updater] Error updating test ${test._id}:`, error);
    }
  }
}

export default new IRTAutoUpdater();
