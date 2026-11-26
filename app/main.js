// Hearth Ledger — router and event wiring. Hash routes, one page per section:
//
//   #/                overview dashboard
//   #/transactions    transactions, with ?cat= &type= &q= filters, ?new=1, ?edit=<id>
//   #/budgets         category budgets
//   #/goals           savings goals
//   #/guide           guidance and example-data notes
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import {
  addContribution,
  addGoal,
  addTransaction,
  deleteGoal,
  deleteTransaction,
  resetToExample,
  setBudget,
  setCurrentMonth,
  updateTransaction,
} from './store.js';
import { budgetsView, drawChartsFor, goalsView, guideView, notFoundView, overviewView, transactionsView } from './views.js';
import { INCOME_CATEGORIES } from './data.js';
import { categories } from './store.js';

const app = document.getElementById('app');

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  return { path: pathPart || '/', query: new URLSearchParams(queryPart ?? '') };
}

function render() {
  window.__shotReady = false;
  const { path, query } = parseHash();
  let html;
  let route = 'overview';
  if (path === '/' || path === '') {
    html = overviewView();
  } else if (path === '/transactions') {
    route = 'transactions';
    html = transactionsView(query);
  } else if (path === '/budgets') {
    route = 'budgets';
    html = budgetsView();
  } else if (path === '/goals') {
    route = 'goals';
    html = goalsView();
  } else if (path === '/guide') {
    route = 'guide';
    html = guideView();
  } else {
    route = 'missing';
    html = notFoundView();
  }
  document.title =
    route === 'overview'
      ? 'Hearth Ledger — Household Budget'
      : `${route[0].toUpperCase()}${route.slice(1)} | Hearth Ledger`;
  app.innerHTML = html;
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === route);
  }
  drawChartsFor(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function dollarsToCents(value) {
  const n = Number.parseFloat(String(value));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

function categoryOptionsFor(type) {
  const list = type === 'income' ? INCOME_CATEGORIES : categories();
  return list.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.id === 'month-select') {
    setCurrentMonth(target.value);
    render();
    return;
  }
  if (target.id === 'tx-type') {
    const select = document.getElementById('tx-category');
    if (select) select.innerHTML = categoryOptionsFor(target.value);
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'tx-filter') {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    location.hash = `#/transactions${qs ? `?${qs}` : ''}`;
    return;
  }
  if (form.id === 'tx-form') {
    const data = new FormData(form);
    const cents = dollarsToCents(data.get('amount'));
    if (cents === null) return;
    const patch = {
      date: String(data.get('date')),
      type: String(data.get('type')),
      category: String(data.get('category')),
      note: String(data.get('note')).trim(),
      amount: cents,
    };
    const editId = form.dataset.editId;
    if (editId) {
      updateTransaction(editId, patch);
    } else {
      addTransaction(patch);
    }
    location.hash = '#/transactions';
    render();
    return;
  }
  if (form.classList.contains('budget-form')) {
    const data = new FormData(form);
    const cents = dollarsToCents(data.get('budget'));
    if (cents !== null) setBudget(form.dataset.cat, cents);
    render();
    return;
  }
  if (form.classList.contains('contribute-form')) {
    const data = new FormData(form);
    const cents = dollarsToCents(data.get('amount'));
    if (cents !== null) addContribution(form.dataset.goal, cents);
    render();
    return;
  }
  if (form.id === 'goal-form') {
    const data = new FormData(form);
    const target = dollarsToCents(data.get('target'));
    const saved = dollarsToCents(data.get('saved') || '0') ?? 0;
    if (target === null) return;
    addGoal({
      id: `g-${Date.now().toString(36)}`,
      name: String(data.get('name')).trim(),
      detail: String(data.get('detail')).trim(),
      target,
      saved,
      deadline: String(data.get('deadline') || ''),
    });
    render();
  }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-tx') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(button.dataset.id);
      render();
    }
  }
  if (button.dataset.action === 'delete-goal') {
    if (window.confirm('Delete this goal? Its saved amount is not refunded to any budget.')) {
      deleteGoal(button.dataset.id);
      render();
    }
  }
  if (button.dataset.action === 'reset-data') {
    if (window.confirm('Reset to the example Alvarez household data? Your own entries will be replaced.')) {
      resetToExample();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
