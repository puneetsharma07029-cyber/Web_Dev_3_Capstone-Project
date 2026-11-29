import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import auth from '../middleware/auth.js';
const router = Router();
router.get('/', auth, async (req, res, next) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [year, mon] = month.split('-').map(Number);
    const start = new Date(year, mon - 1, 1), end = new Date(year, mon, 1);
    const transactions = await Transaction.find({ user: req.userId, date: { $gte: start, $lt: end } });
    const budgets = await Budget.find({ user: req.userId, month });
    const income = transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
    const categories = {};
    transactions.filter(t => t.type === 'expense').forEach(t => categories[t.category] = (categories[t.category] || 0) + t.amount);
    res.json({ month, income, expense, balance: income - expense, count: transactions.length,
      categoryBreakdown: Object.entries(categories).map(([name, value]) => ({ name, value })),
      budgets: budgets.map(b => ({ ...b.toObject(), spent: categories[b.category] || 0 })) });
  } catch (e) { next(e); }
});
export default router;
