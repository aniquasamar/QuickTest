import mongoose from 'mongoose';
const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOption: { type: Number, min: 0, max: 3, default: null }
}, { _id: false });
const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  // Snapshot contains question text/options only; correct answers stay in Question collection.
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  answers: [answerSchema],
  status: { type: String, enum: ['in_progress', 'submitted'], default: 'in_progress', index: true },
  startedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
  submittedAt: { type: Date, default: null },
  score: { type: Number, default: null },
  rightCount: { type: Number, default: null },
  wrongCount: { type: Number, default: null },
  resultDetails: [{ questionText: String, options: [String], selectedOption: Number, correctAnswer: Number, isCorrect: Boolean, explanation: String }]
}, { timestamps: true });
export default mongoose.model('Attempt', attemptSchema);
