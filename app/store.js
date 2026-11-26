// The household's ledger: loads the example data on first visit, then keeps
// every change in localStorage on this device. Nothing is sent anywhere.
// All money is in cents; all dates are ISO (YYYY-MM-DD).

import { BUDGETS, CATEGORIES, GOALS, HOUSEHOLD, MONTHLY_TOTALS, TRANSACTIONS } from './data.js';

const KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: GOALS.map((g) => ({ ...g })),
    monthlyTotals: MONTHLY_TOTALS.map((m) => ({ ...m })),
    currentMonth: HOUSEHOLD.currentMonth,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return null;
    return parsed;
  } catch {
    return null;
  }
}

let state = loadState() ?? seedState();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page keeps working for this visit.
  }
}

export function resetToExample() {
  state = seedState();
  persist();
}

export function household() {
  return HOUSEHOLD;
}

export function monthsAvailable() {
  const months = new Set(state.monthlyTotals.map((m) => m.month));
  for (const t of state.transactions) months.add(t.date.slice(0, 7));
  return [...months].sort();
}

export function currentMonth() {
  return state.currentMonth;
}

export function setCurrentMonth(month) {
  state.currentMonth = month;
  persist();
}

export function categories() {
  return CATEGORIES;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, name: id, color: '#64748b' };
}

export function budgets() {
  return state.budgets;
}

export function setBudget(categoryId, cents) {
  state.budgets[categoryId] = Math.max(0, Math.round(cents));
  persist();
}

export function goals() {
  return state.goals;
}

export function addGoal(goal) {
  state.goals.push(goal);
  persist();
}

export function updateGoal(id, patch) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) Object.assign(goal, patch);
  persist();
}

export function deleteGoal(id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  persist();
}

export function addContribution(goalId, cents) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.max(0, goal.saved + Math.round(cents));
  persist();
}

export function transactionsForMonth(month) {
  return state.transactions
    .filter((t) => t.date.startsWith(month))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
}

export function allTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function findTransaction(id) {
  return state.transactions.find((t) => t.id === id) ?? null;
}

export function addTransaction(tx) {
  const id = `t-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  state.transactions.push({ ...tx, id });
  persist();
  return id;
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (tx) Object.assign(tx, patch);
  persist();
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
}

// Monthly totals: detailed months come from the transactions; earlier months
// come from the stored totals table.
export function monthSummary(month) {
  const txs = state.transactions.filter((t) => t.date.startsWith(month));
  if (txs.length > 0) {
    let income = 0;
    let spending = 0;
    for (const t of txs) {
      if (t.type === 'income') income += t.amount;
      else spending += t.amount;
    }
    return { month, income, spending, net: income - spending };
  }
  const stored = state.monthlyTotals.find((m) => m.month === month);
  if (!stored) return { month, income: 0, spending: 0, net: 0 };
  return { month, income: stored.income, spending: stored.spending, net: stored.income - stored.spending };
}

export function sixMonthTrend() {
  return monthsAvailable().slice(-6).map((m) => monthSummary(m));
}

export function spendingByCategory(month) {
  const byCat = new Map();
  for (const t of state.transactions) {
    if (t.type !== 'expense' || !t.date.startsWith(month)) continue;
    byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount);
  }
  return CATEGORIES.map((c) => ({
    ...c,
    spent: byCat.get(c.id) ?? 0,
    budget: state.budgets[c.id] ?? 0,
  })).filter((c) => c.spent > 0 || c.budget > 0);
}

export function budgetStatus(month) {
  return spendingByCategory(month).map((c) => ({
    ...c,
    remaining: c.budget - c.spent,
    status: c.spent > c.budget ? 'over' : c.spent > c.budget * 0.85 ? 'close' : 'ok',
  }));
}

export function totalSavedAcrossGoals() {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function totalGoalTargets() {
  return state.goals.reduce((sum, g) => sum + g.target, 0);
}
