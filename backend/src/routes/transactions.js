import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import auth from '../middleware/auth.js';
const router = Router();
router.use(auth);
router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.month) {
      const [y, m] = req.query.month.split('-').map(Number);
      filter.date = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) };
    }
    res.json(await Transaction.find(filter).sort({ date: -1, createdAt: -1 }));
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const { title, amount, type, category, date, note } = req.body;
    if (!title?.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !['income','expense'].includes(type) || !category) return res.status(400).json({ message: 'Please provide a title, valid amount, type and category.' });
    const item = await Transaction.create({ user: req.userId, title, amount: Number(amount), type, category, date: date || new Date(), note });
    res.status(201).json(item);
  } catch (e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Transaction not found.' });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction deleted.' });
  } catch (e) { next(e); }
});
export default router;
