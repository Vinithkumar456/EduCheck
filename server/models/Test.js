import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['mcq', 'coding', 'essay'],
    required: true,
  },
  question: {
    type: String,
    required: true,
  },
  // MCQ specific fields
  options: [{
    type: String,
  }],
  correctAnswer: {
    type: Number, // Index of correct option for MCQ
  },
  difficulty: {
    type: Number,
    default: 0.0, // For IRT: difficulty parameter (b)
  },
  discrimination: {
    type: Number,
    default: 1.0, // For IRT: discrimination parameter (a)
  },
  guessing: {
    type: Number,
    default: 0.25, // For IRT: guessing parameter (c) - 3PL model
  },
  // Coding specific fields
  testCases: [{
    input: String,
    expectedOutput: String,
  }],
  starterCode: {
    type: String,
  },
  language: {
    type: String,
    enum: ['python', 'javascript', 'java', 'cpp'],
  },
  // Essay specific fields
  keywords: [{
    type: String,
  }],
  maxWords: {
    type: Number,
  },
  rubric: {
    type: String,
  },
  points: {
    type: Number,
    required: true,
    default: 1,
  },
});

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  questions: [questionSchema],
  duration: {
    type: Number, // in minutes
    required: true,
  },
  totalPoints: {
    type: Number,
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isProctored: {
    type: Boolean,
    default: true,
  },
  proctoringSettings: {
    faceDetection: {
      type: Boolean,
      default: true,
    },
    attentionMonitoring: {
      type: Boolean,
      default: true,
    },
    tabSwitchLimit: {
      type: Number,
      default: 3,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  irtAutoUpdated: {
    type: Boolean,
    default: false, // Track if IRT was automatically updated after test ended
  },
  irtLastUpdated: {
    type: Date, // Track when IRT parameters were last updated
  },
});

const Test = mongoose.model('Test', testSchema);

export default Test;
