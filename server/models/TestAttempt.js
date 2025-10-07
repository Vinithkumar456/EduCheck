import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  answer: mongoose.Schema.Types.Mixed, // Can be number (MCQ), string (coding/essay)
  score: {
    type: Number,
    default: 0,
  },
  maxScore: {
    type: Number,
    required: true,
  },
  feedback: {
    type: String,
  },
  evaluationMethod: {
    type: String,
    enum: ['irt', 'rule-based', 'ast', 'regex', 'gemini', 'python-interpreter', 't5', 'sbert', 'combined', 'error'],
  },
  timeTaken: {
    type: Number, // in seconds
  },
});

const proctoringDataSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  eventType: {
    type: String,
    enum: ['face-not-detected', 'multiple-faces', 'looking-away', 'tab-switch', 'suspicious-activity'],
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'low',
  },
  details: {
    type: String,
  },
});

const testAttemptSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  answers: [answerSchema],
  totalScore: {
    type: Number,
    default: 0,
  },
  maxScore: {
    type: Number,
    required: true,
  },
  percentage: {
    type: Number,
    default: 0,
  },
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'evaluated', 'flagged'],
    default: 'in-progress',
  },
  proctoringData: [proctoringDataSchema],
  proctoringScore: {
    type: Number,
    default: 100, // Starts at 100, deductions for violations
  },
  tabSwitches: {
    type: Number,
    default: 0,
  },
  feedback: {
    type: String,
  },
  irtAbility: {
    type: Number, // Student ability estimate from IRT
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Calculate percentage before saving
testAttemptSchema.pre('save', function(next) {
  if (this.maxScore > 0) {
    this.percentage = (this.totalScore / this.maxScore) * 100;
  }
  next();
});

const TestAttempt = mongoose.model('TestAttempt', testAttemptSchema);

export default TestAttempt;
