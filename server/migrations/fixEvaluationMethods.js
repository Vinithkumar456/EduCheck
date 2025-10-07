import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TestAttempt from '../models/TestAttempt.js';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

async function fixEvaluationMethods() {
  try {
    console.log('Starting migration to fix evaluation methods...');
    
    // Find all test attempts with invalid evaluation methods
    const attempts = await TestAttempt.find({});
    
    let fixedCount = 0;
    
    for (const attempt of attempts) {
      let needsUpdate = false;
      
      // Fix NaN irtAbility
      if (attempt.irtAbility && isNaN(attempt.irtAbility)) {
        attempt.irtAbility = undefined;
        needsUpdate = true;
        console.log(`Fixed NaN irtAbility for attempt ${attempt._id}`);
      }
      
      // Fix invalid evaluation methods in answers
      attempt.answers.forEach((answer, index) => {
        if (answer.evaluationMethod && answer.evaluationMethod.includes('(')) {
          // Convert long evaluation method to 'combined'
          answer.evaluationMethod = 'combined';
          needsUpdate = true;
          console.log(`Fixed evaluation method for attempt ${attempt._id}, answer ${index}`);
        }
      });
      
      if (needsUpdate) {
        await attempt.save();
        fixedCount++;
      }
    }
    
    console.log(`\nMigration complete! Fixed ${fixedCount} test attempts.`);
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

fixEvaluationMethods();
