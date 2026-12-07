const bcrypt = require('bcryptjs');
const { User, Member, Category, Transaction, Budget, Goal } = require('./models');

// Dados de exemplo de 3 meses (out, nov e dez/2026) para o painel nascer real.
async function seed() {
  const existing = await User.findOne({ where: { email: 'familia@demo.com' } });
  if (existing) return;

  await User.create({
    name: 'Família Silva',
    email: 'familia@demo.com',
    passwordHash: await bcrypt.hash('demo', 10),
  });

  const members = {};
  for (const [name, role, color] of [
    ['Carlos', 'Pai', '#2563eb'],
    ['Ana', 'Mãe', '#db2777'],
    ['Pedro', 'Filho', '#059669'],
  ]) {
    members[name] = await Member.create({ name, role, color });
  }

  const cats = {};
  for (const [name, type, color, icon] of [
    ['Salário', 'receita', '#059669', '💼'],
    ['Freelance', 'receita', '#0891b2', '💻'],
    ['Outras receitas', 'receita', '#65a30d', '✦'],
    ['Moradia', 'despesa', '#7c3aed', '🏠'],
    ['Alimentação', 'despesa', '#ea580c', '🛒'],
    ['Transporte', 'despesa', '#2563eb', '🚗'],
    ['Contas', 'despesa', '#64748b', '🧾'],
    ['Lazer', 'despesa', '#db2777', '🎬'],
    ['Saúde', 'despesa', '#dc2626', '🩺'],
    ['Educação', 'despesa', '#ca8a04', '📚'],
  ]) {
    cats[name] = await Category.create({ name, type, color, icon });
  }

  // [mês, dia, tipo, categoria, membro, descrição, valor]
  const rows = [
    // ---- Outubro/2026 ----
    ['2026-10', 5, 'receita', 'Salário', 'Carlos', 'Salário mensal — Carlos', 7000],
    ['2026-10', 5, 'receita', 'Salário', 'Ana', 'Salário mensal — Ana', 2400],
    ['2026-10', 12, 'receita', 'Freelance', 'Carlos', 'Projeto freelance de site', 1500],
    ['2026-10', 6, 'despesa', 'Moradia', 'Carlos', 'Aluguel', 1800],
    ['2026-10', 7, 'despesa', 'Contas', 'Ana', 'Energia elétrica', 280],
    ['2026-10', 8, 'despesa', 'Contas', 'Ana', 'Internet + celular', 199],
    ['2026-10', 9, 'despesa', 'Alimentação', 'Ana', 'Supermercado semanal', 420],
    ['2026-10', 14, 'despesa', 'Alimentação', 'Ana', 'Feira + mercado', 380],
    ['2026-10', 16, 'despesa', 'Transporte', 'Carlos', 'Combustível', 250],
    ['2026-10', 18, 'despesa', 'Educação', 'Pedro', 'Material escolar', 180],
    ['2026-10', 20, 'despesa', 'Lazer', 'Pedro', 'Cinema em família', 160],
    ['2026-10', 22, 'despesa', 'Alimentação', 'Ana', 'Supermercado semanal', 390],
    ['2026-10', 25, 'despesa', 'Saúde', 'Ana', 'Farmácia', 120],
    ['2026-10', 28, 'despesa', 'Transporte', 'Carlos', 'Combustível', 230],
    // ---- Novembro/2026 ----
    ['2026-11', 5, 'receita', 'Salário', 'Carlos', 'Salário mensal — Carlos', 7000],
    ['2026-11', 5, 'receita', 'Salário', 'Ana', 'Salário mensal — Ana', 2400],
    ['2026-11', 14, 'receita', 'Freelance', 'Carlos', 'Landing page para cliente', 1800],
    ['2026-11', 20, 'receita', 'Outras receitas', 'Ana', 'Venda de usados', 350],
    ['2026-11', 6, 'despesa', 'Moradia', 'Carlos', 'Aluguel', 1800],
    ['2026-11', 7, 'despesa', 'Contas', 'Ana', 'Energia elétrica', 310],
    ['2026-11', 8, 'despesa', 'Contas', 'Ana', 'Internet + celular', 199],
    ['2026-11', 10, 'despesa', 'Alimentação', 'Ana', 'Supermercado semanal', 450],
    ['2026-11', 13, 'despesa', 'Transporte', 'Carlos', 'Combustível', 260],
    ['2026-11', 15, 'despesa', 'Educação', 'Pedro', 'Curso de inglês — mensalidade', 280],
    ['2026-11', 17, 'despesa', 'Alimentação', 'Ana', 'Feira + mercado', 410],
    ['2026-11', 21, 'despesa', 'Lazer', 'Carlos', 'Aniversário da Ana — jantar', 320],
    ['2026-11', 24, 'despesa', 'Alimentação', 'Ana', 'Supermercado semanal', 400],
    ['2026-11', 26, 'despesa', 'Saúde', 'Pedro', 'Consulta dentista', 200],
    ['2026-11', 28, 'despesa', 'Transporte', 'Carlos', 'Combustível', 240],
    // ---- Dezembro/2026 ----
    ['2026-12', 5, 'receita', 'Salário', 'Carlos', 'Salário mensal — Carlos', 7000],
    ['2026-12', 5, 'receita', 'Salário', 'Ana', 'Salário mensal — Ana', 2400],
    ['2026-12', 10, 'receita', 'Freelance', 'Carlos', 'Sistema de gestão — parcela', 1800],
    ['2026-12', 6, 'despesa', 'Moradia', 'Carlos', 'Aluguel', 1800],
    ['2026-12', 3, 'despesa', 'Alimentação', 'Ana', 'Supermercado semanal', 460],
    ['2026-12', 4, 'despesa', 'Contas', 'Ana', 'Energia elétrica', 295],
    ['2026-12', 4, 'despesa', 'Contas', 'Ana', 'Internet + celular', 199],
    ['2026-12', 6, 'despesa', 'Lazer', 'Pedro', 'Cinema em família', 180],
    ['2026-12', 7, 'despesa', 'Transporte', 'Carlos', 'Combustível', 270],
    ['2026-12', 9, 'despesa', 'Educação', 'Pedro', 'Curso de inglês — mensalidade', 280],
    ['2026-12', 11, 'despesa', 'Alimentação', 'Ana', 'Feira + mercado', 430],
    ['2026-12', 13, 'despesa', 'Saúde', 'Ana', 'Farmácia', 150],
    ['2026-12', 15, 'despesa', 'Alimentação', 'Ana', 'Supermercado — ceia de Natal', 520],
    ['2026-12', 18, 'despesa', 'Transporte', 'Carlos', 'Combustível', 250],
    ['2026-12', 20, 'despesa', 'Lazer', 'Carlos', 'Presentes de Natal', 380],
  ];

  for (const [month, day, type, cat, member, description, amount] of rows) {
    await Transaction.create({
      type,
      description,
      amount,
      date: `${month}-${String(day).padStart(2, '0')}`,
      CategoryId: cats[cat].id,
      MemberId: members[member].id,
    });
  }

  const budgets = [
    ['Moradia', 1800], ['Alimentação', 1400], ['Transporte', 650],
    ['Contas', 550], ['Lazer', 450], ['Saúde', 300], ['Educação', 350],
  ];
  for (const [cat, limit] of budgets) {
    await Budget.create({ month: '2026-12', limit, CategoryId: cats[cat].id });
  }

  for (const [name, target, current, deadline] of [
    ['Viagem à praia', 6000, 2850, '2027-07-01'],
    ['Reserva de emergência', 12000, 4300, '2027-12-31'],
    ['Notebook novo', 3500, 1200, '2027-03-01'],
  ]) {
    await Goal.create({ name, target, current, deadline });
  }
}

module.exports = { seed };
