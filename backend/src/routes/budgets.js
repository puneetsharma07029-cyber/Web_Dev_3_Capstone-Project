import { Router } from 'express';
import Budget from '../models/Budget.js';
import auth from '../middleware/auth.js';
const router = Router();
router.use(auth);
router.get('/', async (req, res, next) => {
  try { res.json(await Budget.find({ user: req.userId, ...(req.query.month ? { month: req.query.month } : {}) }).sort({ category: 1 })); }
  catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const { category, amount, month } = req.body;
    if (!category || Number(amount) <= 0 || !/^\d{4}-\d{2}$/.test(month || '')) return res.status(400).json({ message: 'Enter a category, positive amount and month.' });
    const budget = await Budget.findOneAndUpdate({ user: req.userId, category, month }, { amount: Number(amount) }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    res.status(201).json(budget);
  } catch (e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Budget.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { amount: Number(req.body.amount) }, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Budget not found.' });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ message: 'Budget not found.' });
    res.json({ message: 'Budget deleted.' });
  } catch (e) { next(e); }
});
export default router;
