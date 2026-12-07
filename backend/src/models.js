const { DataTypes } = require('sequelize');
const { sequelize } = require('./db');

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
});

const Member = sequelize.define('Member', {
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false }, // ex.: Pai, Mãe, Filho
  color: { type: DataTypes.STRING, allowNull: false, defaultValue: '#2563eb' },
});

const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  type: { type: DataTypes.ENUM('receita', 'despesa'), allowNull: false },
  color: { type: DataTypes.STRING, allowNull: false, defaultValue: '#64748b' },
  icon: { type: DataTypes.STRING, allowNull: false, defaultValue: '•' },
});

const Transaction = sequelize.define('Transaction', {
  type: { type: DataTypes.ENUM('receita', 'despesa'), allowNull: false },
  description: { type: DataTypes.STRING, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
});

const Budget = sequelize.define('Budget', {
  month: { type: DataTypes.STRING, allowNull: false }, // YYYY-MM
  limit: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
});

const Goal = sequelize.define('Goal', {
  name: { type: DataTypes.STRING, allowNull: false },
  target: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  current: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  deadline: { type: DataTypes.DATEONLY, allowNull: true },
});

Transaction.belongsTo(Category);
Transaction.belongsTo(Member);
Category.hasMany(Transaction);
Member.hasMany(Transaction);
Budget.belongsTo(Category);
Category.hasMany(Budget);

module.exports = { User, Member, Category, Transaction, Budget, Goal };
