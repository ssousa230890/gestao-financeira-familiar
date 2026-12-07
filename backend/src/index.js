require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { sequelize } = require('./db');
const { User, Member, Category, Transaction, Budget, Goal } = require('./models');
const { seed } = require('./seed');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'troque-este-segredo-em-producao';
const PORT = process.env.PORT || 4000;

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token não informado' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

const brl = (v) => Number(v || 0);

// Faixa de datas do mês YYYY-MM (LIKE não funciona bem em DATEONLY no Sequelize)
function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  const start = `${month}-01`;
  const endY = m === 12 ? y + 1 : y;
  const endM = m === 12 ? 1 : m + 1;
  const end = `${endY}-${String(endM).padStart(2, '0')}-01`;
  return { [Op.gte]: start, [Op.lt]: end };
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ error: 'E-mail ou senha inválidos' });
  }
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get('/api/members', auth, async (req, res) => res.json(await Member.findAll()));
app.get('/api/categories', auth, async (req, res) => res.json(await Category.findAll()));

app.get('/api/dashboard', auth, async (req, res) => {
  const month = req.query.month || '2026-12';
  const txs = await Transaction.findAll({
    where: { date: monthRange(month) },
    include: [Category, Member],
    order: [['date', 'DESC']],
  });
  const income = txs.filter((t) => t.type === 'receita').reduce((s, t) => s + brl(t.amount), 0);
  const expense = txs.filter((t) => t.type === 'despesa').reduce((s, t) => s + brl(t.amount), 0);

  const byCategory = {};
  for (const t of txs.filter((t) => t.type === 'despesa')) {
    const name = t.Category.name;
    byCategory[name] = byCategory[name] || { name, total: 0, color: t.Category.color };
    byCategory[name].total += brl(t.amount);
  }

  // Evolução dos últimos 3 meses
  const months = ['2026-10', '2026-11', '2026-12'];
  const evolution = [];
  for (const m of months) {
    const all = await Transaction.findAll({ where: { date: monthRange(m) } });
    evolution.push({
      month: m,
      label: { '2026-10': 'Out', '2026-11': 'Nov', '2026-12': 'Dez' }[m],
      receitas: all.filter((t) => t.type === 'receita').reduce((s, t) => s + brl(t.amount), 0),
      despesas: all.filter((t) => t.type === 'despesa').reduce((s, t) => s + brl(t.amount), 0),
    });
  }

  const budgets = await Budget.findAll({ where: { month }, include: [Category] });
  const budgetsWithSpent = budgets.map((b) => ({
    id: b.id,
    category: b.Category.name,
    color: b.Category.color,
    limit: brl(b.limit),
    spent: txs
      .filter((t) => t.type === 'despesa' && t.CategoryId === b.CategoryId)
      .reduce((s, t) => s + brl(t.amount), 0),
  }));

  res.json({
    month,
    income,
    expense,
    balance: income - expense,
    byCategory: Object.values(byCategory).sort((a, b) => b.total - a.total),
    evolution,
    budgets: budgetsWithSpent,
    goals: await Goal.findAll(),
    recent: txs.slice(0, 8),
  });
});

app.get('/api/transactions', auth, async (req, res) => {
  const where = {};
  if (req.query.month) where.date = monthRange(req.query.month);
  if (req.query.type) where.type = req.query.type;
  if (req.query.categoryId) where.CategoryId = req.query.categoryId;
  res.json(await Transaction.findAll({ where, include: [Category, Member], order: [['date', 'DESC']] }));
});

app.post('/api/transactions', auth, async (req, res) => {
  const { type, description, amount, date, categoryId, memberId } = req.body;
  if (!type || !description || !amount || !date || !categoryId || !memberId) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }
  const created = await Transaction.create({
    type, description, amount, date, CategoryId: categoryId, MemberId: memberId,
  });
  res.status(201).json(created);
});

app.delete('/api/transactions/:id', auth, async (req, res) => {
  await Transaction.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

app.get('/api/budgets', auth, async (req, res) => {
  const month = req.query.month || '2026-12';
  res.json(await Budget.findAll({ where: { month }, include: [Category] }));
});

app.get('/api/goals', auth, async (req, res) => res.json(await Goal.findAll()));

app.post('/api/goals/:id/deposit', auth, async (req, res) => {
  const goal = await Goal.findByPk(req.params.id);
  if (!goal) return res.status(404).json({ error: 'Meta não encontrada' });
  goal.current = brl(goal.current) + brl(req.body.amount || 0);
  await goal.save();
  res.json(goal);
});

(async () => {
  await sequelize.sync();
  await seed();
  app.listen(PORT, () => console.log(`Backend rodando em http://localhost:${PORT}`));
})();
