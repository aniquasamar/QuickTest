import { Router } from 'express';
import Question from '../models/Question.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
// Explicit safe projection: correctAnswer and explanation are never sent to students.
router.get('/', protect, asyncHandler(async (_req, res) => {
  const questions = await Question.find().select('_id text options').sort({ createdAt: 1 });
  res.json({ questions });
}));
router.get('/all', protect, adminOnly, asyncHandler(async (_req, res) => {
  const questions = await Question.find().sort({ createdAt: -1 });
  res.json({ questions });
}));
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const { text, options, correctAnswer, explanation = '' } = req.body;
  if (!validQuestion(text, options, correctAnswer)) return res.status(400).json({ message: 'Provide question text, exactly four options, and a correct option from 0 to 3.' });
  res.status(201).json({ question: await Question.create({ text: text.trim(), options, correctAnswer, explanation }) });
}));
router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const { text, options, correctAnswer, explanation = '' } = req.body;
  if (!validQuestion(text, options, correctAnswer)) return res.status(400).json({ message: 'Invalid question data.' });
  const question = await Question.findByIdAndUpdate(req.params.id, { text: text.trim(), options, correctAnswer, explanation }, { new: true, runValidators: true });
  if (!question) return res.status(404).json({ message: 'Question not found.' });
  res.json({ question });
}));
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) return res.status(404).json({ message: 'Question not found.' });
  res.json({ message: 'Question deleted.' });
}));
function validQuestion(text, options, answer) {
  return typeof text === 'string' && text.trim() && Array.isArray(options) &&
    options.length === 4 && options.every(x => typeof x === 'string' && x.trim()) &&
    Number.isInteger(answer) && answer >= 0 && answer <= 3;
}
export default router;
