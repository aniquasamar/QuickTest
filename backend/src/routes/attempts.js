import { Router } from 'express';
import mongoose from 'mongoose';
import Attempt from '../models/Attempt.js';
import Question from '../models/Question.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(protect);
const duration = () => Math.max(60, Number(process.env.TEST_DURATION_SECONDS) || 600);
const safeAttempt = a => ({
  id: a._id, status: a.status, startedAt: a.startedAt, expiresAt: a.expiresAt,
  submittedAt: a.submittedAt, score: a.score, rightCount: a.rightCount, wrongCount: a.wrongCount,
  questions: a.questions.map(q => ({ id: q._id, text: q.text, options: q.options })),
  answers: a.answers.map(x => ({ questionId: x.questionId, selectedOption: x.selectedOption }))
});

router.get('/active', asyncHandler(async (req, res) => {
  let a = await Attempt.findOne({ user: req.user._id, status: 'in_progress' }).populate('questions', 'text options');
  if (!a) return res.json({ attempt: null });
  if (Date.now() >= a.expiresAt.getTime()) {
    await finalize(a);
    return res.json({ attempt: null, expired: true });
  }
  res.json({ attempt: safeAttempt(a) });
}));
router.post('/start', asyncHandler(async (req, res) => {
  let active = await Attempt.findOne({ user: req.user._id, status: 'in_progress' }).populate('questions', 'text options');
  if (active && Date.now() < active.expiresAt.getTime()) return res.json({ attempt: safeAttempt(active) });
  if (active) await finalize(active);
  const ids = await Question.aggregate([{ $sample: { size: 10 } }, { $project: { _id: 1 } }]);
  if (ids.length < 10) return res.status(400).json({ message: 'The test needs at least 10 questions. Please contact the administrator.' });
  const now = new Date(), expiresAt = new Date(now.getTime() + duration() * 1000);
  const attempt = await Attempt.create({
    user: req.user._id, questions: ids.map(x => x._id),
    answers: ids.map(x => ({ questionId: x._id, selectedOption: null })),
    startedAt: now, expiresAt
  });
  await attempt.populate('questions', 'text options');
  res.status(201).json({ attempt: safeAttempt(attempt) });
}));
router.get('/:id', asyncHandler(async (req, res) => {
  const a = await Attempt.findOne({ _id: req.params.id, user: req.user._id }).populate('questions', 'text options');
  if (!a) return res.status(404).json({ message: 'Attempt not found.' });
  if (a.status === 'in_progress' && Date.now() >= a.expiresAt.getTime()) {
    await finalize(a);
    return res.json({ submitted: true, message: 'Time expired. Your test was submitted.' });
  }
  res.json({ attempt: safeAttempt(a) });
}));
router.post('/:id/answer', asyncHandler(async (req, res) => {
  const { questionId, selectedOption } = req.body;
  if (!mongoose.isValidObjectId(questionId) || !Number.isInteger(selectedOption) || selectedOption < 0 || selectedOption > 3)
    return res.status(400).json({ message: 'Invalid answer.' });
  const a = await Attempt.findOne({ _id: req.params.id, user: req.user._id, status: 'in_progress' });
  if (!a) return res.status(409).json({ message: 'This attempt is no longer active.' });
  if (Date.now() >= a.expiresAt.getTime()) { await finalize(a); return res.status(409).json({ message: 'Time is up. Your test has been submitted.' }); }
  if (!a.questions.some(id => id.equals(questionId))) return res.status(400).json({ message: 'Question does not belong to this attempt.' });
  await Attempt.updateOne({ _id: a._id, status: 'in_progress', expiresAt: { $gt: new Date() }, 'answers.questionId': questionId },
    { $set: { 'answers.$.selectedOption': selectedOption } });
  res.json({ saved: true });
}));
router.post('/:id/submit', asyncHandler(async (req, res) => {
  const a = await Attempt.findOne({ _id: req.params.id, user: req.user._id });
  if (!a) return res.status(404).json({ message: 'Attempt not found.' });
  if (a.status === 'submitted') return res.status(409).json({ message: 'This test has already been submitted.' });
  const result = await finalize(a);
  res.json({ result });
}));
router.get('/history/list', asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ user: req.user._id, status: 'submitted' }).sort({ submittedAt: -1 }).select('startedAt submittedAt score rightCount wrongCount');
  res.json({ attempts });
}));
router.get('/result/:id', asyncHandler(async (req, res) => {
  const a = await Attempt.findOne({ _id: req.params.id, user: req.user._id, status: 'submitted' }).select('-answers -questions');
  if (!a) return res.status(404).json({ message: 'Submitted result not found.' });
  res.json({ result: { id: a._id, startedAt: a.startedAt, submittedAt: a.submittedAt, score: a.score, rightCount: a.rightCount, wrongCount: a.wrongCount, details: a.resultDetails } });
}));
async function finalize(attempt) {
  // Atomic claim: only one request can transition this attempt from in_progress to submitted.
  const claimed = await Attempt.findOneAndUpdate(
    { _id: attempt._id, status: 'in_progress' },
    { $set: { status: 'submitted', submittedAt: new Date() } },
    { new: false }
  );
  if (!claimed) return null;
  const questions = await Question.find({ _id: { $in: claimed.questions } });
  const byId = new Map(questions.map(q => [String(q._id), q]));
  const answers = new Map(claimed.answers.map(a => [String(a.questionId), a.selectedOption]));
  const details = claimed.questions.map(id => {
    const q = byId.get(String(id)); const selected = answers.get(String(id)) ?? null;
    const correct = q?.correctAnswer ?? -1;
    return { questionText: q?.text || 'Question unavailable', options: q?.options || [], selectedOption: selected, correctAnswer: correct, isCorrect: selected === correct, explanation: q?.explanation || '' };
  });
  const rightCount = details.filter(d => d.isCorrect).length;
  const wrongCount = details.length - rightCount;
  const saved = await Attempt.findByIdAndUpdate(claimed._id, {
    $set: { score: rightCount, rightCount, wrongCount, resultDetails: details }
  }, { new: true });
  return { id: saved._id, score: rightCount, total: details.length, rightCount, wrongCount, submittedAt: saved.submittedAt };
}
export default router;
