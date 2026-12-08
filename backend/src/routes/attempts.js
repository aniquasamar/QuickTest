import { Router } from 'express';
import Attempt from '../models/Attempt.js';
import Question from '../models/Question.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=Router();router.use(protect);const duration=()=>Math.max(60,Number(process.env.TEST_DURATION_SECONDS)||600);
const safeAttempt=a=>({id:a._id,status:a.status,startedAt:a.startedAt,expiresAt:a.expiresAt,questions:a.questions.map(q=>({id:q._id,text:q.text,options:q.options})),answers:a.answers.map(x=>({questionId:x.questionId,selectedOption:x.selectedOption}))});
router.get('/active', asyncHandler(async (req, res) => {
  let a = await Attempt.findOne({ user: req.user._id, status: 'in_progress' }).populate('questions', 'text options');
  if (!a) return res.json({ attempt: null });
  if (Date.now() >= a.expiresAt.getTime()) {
    
    return res.json({ attempt: null, expired: true });
  }
  res.json({ attempt: safeAttempt(a) });
}));
router.post('/start', asyncHandler(async (req, res) => {
  let active = await Attempt.findOne({ user: req.user._id, status: 'in_progress' }).populate('questions', 'text options');
  if (active && Date.now() < active.expiresAt.getTime()) return res.json({ attempt: safeAttempt(active) });
  if (active) await Attempt.updateOne({ _id: active._id, status: 'in_progress' }, { $set: { status: 'submitted', submittedAt: new Date() } });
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
    
    return res.json({ submitted: true, message: 'Time expired. Your test was submitted.' });
  }
  res.json({ attempt: safeAttempt(a) });
}));
export default router;
