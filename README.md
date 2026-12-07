# Gestão Financeira Familiar — Demo de portfólio

Aplicativo web de gestão financeira para famílias: receitas, despesas, orçamento
mensal por categoria, metas de poupança e painel com gráficos.

> **Projeto de demonstração (portfólio).** Foi criado a partir de uma ideia genérica
> de SaaS de gestão financeira familiar, para mostrar o trabalho do desenvolvedor.
> **Não é trabalho feito para um cliente** e não usa dados de nenhum cliente.
> Não há cobrança, assinatura, importação de extrato nem lançamento por áudio/imagem
> — esses itens estão listados como Fase 2 abaixo.

## Stack

- **Frontend:** React + Vite, React Router (navegação por abas), Recharts
- **Backend:** Node.js + Express, Sequelize, JWT (autenticação), bcrypt
- **Banco de dados:** MySQL 8 (via Docker Compose) — em desenvolvimento local sem
  Docker o backend usa SQLite, bastando trocar `DB_DIALECT` (ver `.env.example`)
- **Infra:** Docker Compose (MySQL + backend + frontend)

## Funcionalidades (MVP)

- Login com JWT — usuário de demonstração: `familia@demo.com` / senha `demo`
- Membros da família (Carlos, Ana e Pedro, já cadastrados)
- Receitas e despesas com categoria, data, membro e descrição; criar e excluir
- Orçamento mensal por categoria, com progresso gasto x limite
- Metas / poupança (Viagem, Reserva de emergência, Notebook) com progresso e aportes
- Painel: saldo do mês, receitas, despesas, evolução mensal, gastos por categoria,
  orçamentos e metas, transações recentes
- Dados de exemplo de 3 meses (outubro, novembro e dezembro de 2026), para o
  painel já nascer com conteúdo real

## Como rodar

### Opção A — Docker (recomendado, MySQL de verdade)

```bash
docker compose up --build
# Frontend: http://localhost:5173
# Backend:  http://localhost:4000/api/health
```

### Opção B — Local, sem Docker (SQLite)

```bash
# Backend
cd backend
cp .env.example .env   # já vem com DB_DIALECT=sqlite
npm install
npm run dev            # http://localhost:4000

# Frontend (outro terminal)
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Login de demonstração: **familia@demo.com** / **demo**

## Estrutura

```
gestao-financeira-familiar/
├── docker-compose.yml
├── backend/            # Express + Sequelize (models, rotas, seed)
│   └── src/
│       ├── db.js       # conexão (MySQL no Docker, SQLite local)
│       ├── models.js   # User, Member, Category, Transaction, Budget, Goal
│       ├── seed.js     # usuário demo, membros, categorias, 3 meses de dados
│       └── index.js    # API REST + JWT
├── frontend/           # React + Vite
│   └── src/
│       ├── api.js      # cliente HTTP com token JWT
│       ├── App.jsx     # login + navegação
│       └── pages/      # Login, Dashboard, Transações, Orçamentos e Metas
└── docs/screenshots/   # capturas do demo rodando
```

## O que NÃO está incluído (Fase 2)

- Pagamento / assinatura / cobrança
- Lançamento por áudio ou foto com IA
- Importação de extrato bancário ou conexão com banco
- Notificações, relatórios em PDF e app nativo
