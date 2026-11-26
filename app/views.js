// Page templates for Hearth Ledger. Each view returns HTML for #app; the
// charts are drawn by drawChartsFor(route) after the HTML is in the page.
// Every value from the household's own entries is escaped before it is shown.

import {
  budgetStatus,
  budgets,
  categories,
  categoryById,
  currentMonth,
  findTransaction,
  goals,
  household,
  monthSummary,
  monthsAvailable,
  sixMonthTrend,
  spendingByCategory,
  totalGoalTargets,
  totalSavedAcrossGoals,
  transactionsForMonth,
} from './store.js';
import { dateLabel, money, moneyWhole, monthLabel, pct, shortMonthLabel, clampPct } from './format.js';
import { drawDonut, drawMonthBars, drawNetLine } from './charts.js';
import { INCOME_CATEGORIES } from './data.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function monthOptions(selected) {
  return monthsAvailable()
    .map((m) => `<option value="${m}"${m === selected ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

function monthPicker(route) {
  return `<div class="field">
    <label for="month-select">Month</label>
    <select id="month-select" data-route="${route}">${monthOptions(currentMonth())}</select>
  </div>`;
}

function categoryOptions(selectedId, includeAll) {
  const all = includeAll ? '<option value="">All categories</option>' : '';
  return (
    all +
    categories()
      .map((c) => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${escapeHtml(c.name)}</option>`)
      .join('')
  );
}

function transactionRows(txs) {
  if (txs.length === 0) return '<p class="empty">No transactions match these filters.</p>';
  const rows = txs
    .map((t) => {
      const cat = t.type === 'income'
        ? (INCOME_CATEGORIES.find((c) => c.id === t.category) ?? { name: t.category })
        : categoryById(t.category);
      const amount = t.type === 'income' ? `+${money(t.amount)}` : `−${money(t.amount)}`;
      return `<tr class="${t.type}">
        <td>${dateLabel(t.date)}</td>
        <td>${escapeHtml(t.note)}</td>
        <td><span class="cat">${escapeHtml(cat.name)}</span></td>
        <td class="num">${amount}</td>
        <td class="num">
          <a class="btn btn-ghost btn-small" href="#/transactions?edit=${encodeURIComponent(t.id)}">Edit</a>
          <button class="btn btn-danger btn-small" data-action="delete-tx" data-id="${escapeHtml(t.id)}">Delete</button>
        </td>
      </tr>`;
    })
    .join('');
  return `<div class="table-scroll"><table>
    <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

function transactionForm(editTx) {
  const isEdit = Boolean(editTx);
  const tx = editTx ?? { date: currentMonth() + '-26', type: 'expense', category: 'groceries', note: '', amount: '' };
  const amountDollars = isEdit ? (tx.amount / 100).toFixed(2) : '';
  const expenseCats = categoryOptions(tx.type === 'income' ? '' : tx.category, false);
  const incomeCats = INCOME_CATEGORIES.map(
    (c) => `<option value="${c.id}"${c.id === tx.category ? ' selected' : ''}>${escapeHtml(c.name)}</option>`,
  ).join('');
  return `<form id="tx-form" data-edit-id="${isEdit ? escapeHtml(tx.id) : ''}">
    <div class="form-row">
      <div class="field">
        <label for="tx-type">Type</label>
        <select id="tx-type" name="type">
          <option value="expense"${tx.type === 'expense' ? ' selected' : ''}>Expense</option>
          <option value="income"${tx.type === 'income' ? ' selected' : ''}>Income</option>
        </select>
      </div>
      <div class="field">
        <label for="tx-date">Date</label>
        <input id="tx-date" name="date" type="date" value="${escapeHtml(tx.date)}" required>
      </div>
    </div>
    <div class="form-row">
      <div class="field">
        <label for="tx-amount">Amount ($)</label>
        <input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" value="${amountDollars}" placeholder="0.00" required>
      </div>
      <div class="field">
        <label for="tx-category">Category</label>
        <select id="tx-category" name="category" data-expense="${escapeHtml(expenseCats)}" data-income="${incomeCats}">${tx.type === 'income' ? incomeCats : expenseCats}</select>
      </div>
    </div>
    <div class="field">
      <label for="tx-note">What was it?</label>
      <input id="tx-note" name="note" type="text" maxlength="120" value="${escapeHtml(tx.note)}" placeholder="e.g. GreenMart weekly shop" required>
    </div>
    <div class="btn-row">
      <button type="submit">${isEdit ? 'Save changes' : 'Add transaction'}</button>
      ${isEdit ? '<a class="btn btn-ghost" href="#/transactions">Cancel</a>' : ''}
    </div>
  </form>`;
}

export function overviewView() {
  const month = currentMonth();
  const summary = monthSummary(month);
  const byCat = spendingByCategory(month);
  const status = budgetStatus(month);
  const totalBudget = Object.values(budgets()).reduce((s, b) => s + b, 0);
  const recent = transactionsForMonth(month).slice(0, 6);
  const saved = totalSavedAcrossGoals();
  const target = totalGoalTargets();
  const donutSlices = byCat.filter((c) => c.spent > 0).map((c) => ({ name: c.name, color: c.color, value: c.spent }));
  const legend = donutSlices
    .map((s) => `<span><span class="swatch" style="background:${s.color}"></span>${escapeHtml(s.name)} — ${moneyWhole(s.value)}</span>`)
    .join('');
  const budgetRows = status
    .slice()
    .sort((a, b) => b.spent / Math.max(1, b.budget) - a.spent / Math.max(1, a.budget))
    .slice(0, 5)
    .map((c) => {
      const p = pct(c.spent, c.budget);
      const cls = c.status === 'over' ? 'over' : c.status === 'close' ? 'warn' : '';
      return `<div class="bar-row ${c.status === 'over' ? 'over' : ''}">
        <span>${escapeHtml(c.name)}</span><span class="pct">${p}%</span>
        <span class="bar ${cls}"><i style="width:${clampPct(p)}%"></i></span>
        <span class="spent">${money(c.spent)} of ${money(c.budget)}</span>
      </div>`;
    })
    .join('');
  const goalRows = goals()
    .map((g) => {
      const p = pct(g.saved, g.target);
      return `<div class="bar-row">
        <span>${escapeHtml(g.name)}</span><span class="pct">${p}%</span>
        <span class="bar"><i style="width:${clampPct(p)}%"></i></span>
        <span class="spent">${money(g.saved)} saved of ${money(g.target)}</span>
      </div>`;
    })
    .join('');

  return `<div class="page-head">
    <div>
      <h1>November at a glance</h1>
      <p class="lede">${escapeHtml(household().name)} — ${escapeHtml(household().members)}. Example data for ${monthLabel(month)}; every number below comes from the transactions on file.</p>
    </div>
    ${monthPicker('#/')}
  </div>
  <div class="grid grid-4" style="margin-bottom:16px">
    <div class="card tile"><div class="label">Income</div><div class="big">${money(summary.income)}</div><p class="sub">Money in, ${monthLabel(month)}</p></div>
    <div class="card tile"><div class="label">Spending</div><div class="big">${money(summary.spending)}</div><p class="sub">Money out, ${monthLabel(month)}</p></div>
    <div class="card tile accent"><div class="label">Left over</div><div class="big">${money(summary.net)}</div><p class="sub">${summary.net >= 0 ? 'Available to save or carry over' : 'Spent more than came in'}</p></div>
    <div class="card tile"><div class="label">Savings goals</div><div class="big">${moneyWhole(saved)}</div><p class="sub">of ${moneyWhole(target)} saved across ${goals().length} goals</p></div>
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="chart-box"><canvas id="donut" aria-label="Donut chart of spending by category"></canvas></div>
      <div class="legend">${legend}</div>
    </section>
    <section class="card">
      <h2>Income vs spending — last 6 months</h2>
      <div class="chart-box"><canvas id="bars" aria-label="Bar chart of income and spending by month"></canvas></div>
      <p class="hint"><span style="color:#267350">■</span> Income &nbsp; <span style="color:#c2410c">■</span> Spending. June to September are monthly totals; October and November are built from the transactions on file.</p>
    </section>
    <section class="card">
      <h2>Budgets closest to the limit</h2>
      ${budgetRows}
      <p><a class="btn btn-ghost" href="#/budgets">See all budgets</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      ${goalRows}
      <p><a class="btn btn-ghost" href="#/goals">Manage goals</a></p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Recent transactions — ${monthLabel(month)}</h2>
    ${transactionRows(recent)}
    <p style="margin-top:12px"><a class="btn btn-ghost" href="#/transactions">All transactions</a> <a class="btn" href="#/transactions?new=1">+ Add a transaction</a></p>
  </section>
  <p class="hint" style="margin-top:14px">Budget for the month: ${money(totalBudget)} planned across ${Object.keys(budgets()).length} categories. ${summary.net >= 0 ? `On track — ${money(summary.net)} left over.` : 'Over budget this month — see the Budgets page for where to pull back.'}</p>`;
}

export function transactionsView(query) {
  const month = currentMonth();
  const editId = query.get('edit');
  const txToEdit = editId ? findTransaction(editId) ?? null : null;
  let txs = transactionsForMonth(month);
  const catFilter = query.get('cat') ?? '';
  const typeFilter = query.get('type') ?? '';
  const search = (query.get('q') ?? '').trim().toLowerCase();
  if (catFilter) txs = txs.filter((t) => t.category === catFilter);
  if (typeFilter) txs = txs.filter((t) => t.type === typeFilter);
  if (search) txs = txs.filter((t) => t.note.toLowerCase().includes(search));
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spending = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `<div class="page-head">
    <div>
      <h1>Transactions</h1>
      <p class="lede">Every dollar in and out for ${monthLabel(month)}. Add, edit or delete anything — the overview, budgets and charts update at once.</p>
    </div>
    ${monthPicker('#/transactions')}
  </div>
  ${txToEdit ? `<section class="card" style="margin-bottom:16px"><h2>Edit transaction</h2>${transactionForm(txToEdit)}</section>` : ''}
  ${query.get('new') === '1' ? `<section class="card" style="margin-bottom:16px"><h2>Add a transaction</h2>${transactionForm(null)}</section>` : ''}
  <section class="card">
    <form id="tx-filter" class="toolbar" method="get" action="#/transactions">
      <div class="field"><label for="f-cat">Category</label>
        <select id="f-cat" name="cat">${categoryOptions(catFilter, true)}</select></div>
      <div class="field"><label for="f-type">Type</label>
        <select id="f-type" name="type">
          <option value="">Income &amp; expenses</option>
          <option value="expense"${typeFilter === 'expense' ? ' selected' : ''}>Expenses only</option>
          <option value="income"${typeFilter === 'income' ? ' selected' : ''}>Income only</option>
        </select></div>
      <div class="field"><label for="f-q">Search</label>
        <input id="f-q" name="q" type="search" value="${escapeHtml(query.get('q') ?? '')}" placeholder="e.g. GreenMart"></div>
      <button type="submit">Filter</button>
      <a class="btn btn-ghost" href="#/transactions">Clear</a>
    </form>
    <p class="muted">Showing ${txs.length} transaction${txs.length === 1 ? '' : 's'} — income ${money(income)}, spending ${money(spending)}.</p>
    ${transactionRows(txs)}
    ${query.get('new') !== '1' && !txToEdit ? `<p style="margin-top:14px"><a class="btn" href="#/transactions?new=1">+ Add a transaction</a></p>` : ''}
  </section>`;
}

export function budgetsView() {
  const month = currentMonth();
  const status = budgetStatus(month);
  const totalBudget = status.reduce((s, c) => s + c.budget, 0);
  const totalSpent = status.reduce((s, c) => s + c.spent, 0);
  const over = status.filter((c) => c.status === 'over');
  const notice = over.length > 0
    ? `<div class="notice bad"><strong>${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget</strong> in ${monthLabel(month)}: ${over.map((c) => `${escapeHtml(c.name)} (${money(c.spent - c.budget)} over)`).join(', ')}. Move money from a category with room, or raise the budget if the spending was planned.</div>`
    : `<div class="notice good"><strong>On track.</strong> No category is over budget in ${monthLabel(month)}.</div>`;
  const cards = status
    .map((c) => {
      const p = pct(c.spent, c.budget);
      const cls = c.status === 'over' ? 'over' : c.status === 'close' ? 'warn' : '';
      const pill = c.status === 'over'
        ? '<span class="pill over">Over budget</span>'
        : c.status === 'close'
          ? '<span class="pill warn">Almost there</span>'
          : '<span class="pill ok">On track</span>';
      return `<div class="card">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:start">
          <h3><span class="swatch" style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c.color};margin-right:6px"></span>${escapeHtml(c.name)}</h3>
          ${pill}
        </div>
        <p class="small muted">${money(c.spent)} spent of ${money(c.budget)} planned — ${money(Math.abs(c.remaining))} ${c.remaining >= 0 ? 'left' : 'over'}.</p>
        <div class="bar ${cls}" style="margin-bottom:12px"><i style="width:${clampPct(p)}%"></i></div>
        <form class="budget-form" data-cat="${c.id}">
          <div class="field">
            <label for="budget-${c.id}">Monthly budget ($)</label>
            <input id="budget-${c.id}" name="budget" type="number" min="0" step="1" inputmode="decimal" value="${(c.budget / 100).toFixed(0)}" required>
          </div>
          <button type="submit" class="btn-small">Set budget</button>
        </form>
      </div>`;
    })
    .join('');
  return `<div class="page-head">
    <div>
      <h1>Budgets — ${monthLabel(month)}</h1>
      <p class="lede">A plan for every category, set before the month starts and checked as spending lands. Change any budget below; the overview updates with it.</p>
    </div>
    ${monthPicker('#/budgets')}
  </div>
  ${notice}
  <div class="grid grid-3" style="margin-bottom:16px">
    <div class="card tile"><div class="label">Total planned</div><div class="big">${money(totalBudget)}</div><p class="sub">Across ${status.length} categories</p></div>
    <div class="card tile"><div class="label">Total spent</div><div class="big">${money(totalSpent)}</div><p class="sub">${pct(totalSpent, totalBudget)}% of the plan used</p></div>
    <div class="card tile"><div class="label">Still to spend</div><div class="big ${totalBudget - totalSpent < 0 ? 'negative' : ''}">${money(totalBudget - totalSpent)}</div><p class="sub">${totalBudget - totalSpent >= 0 ? 'Left in the plan for the rest of the month' : 'Over the plan — see the warning above'}</p></div>
  </div>
  <div class="grid grid-3">${cards}</div>
  <section class="card" style="margin-top:16px">
    <h2>How the Alvarez household sets its budgets</h2>
    <p>Start with what must be paid — rent, utilities, transport — then give every remaining dollar a job before the month begins: groceries, kids, fun, and a fixed transfer to savings. A budget is a plan, not a punishment: if dining out runs over because Grandma's birthday fell in the month, move money from entertainment rather than pretending it did not happen.</p>
    <p class="hint">Tip: a category sitting above 85% of its budget before the month is three-quarters done is the one to watch. This page flags it automatically.</p>
  </section>`;
}

export function goalsView() {
  const list = goals()
    .map((g) => {
      const p = pct(g.saved, g.target);
      const monthsLeft = g.deadline ? g.deadline : '';
      return `<div class="goal">
        <h3>${escapeHtml(g.name)}</h3>
        <p class="muted small">${escapeHtml(g.detail)}</p>
        <div class="goal-amounts"><span><strong>${money(g.saved)}</strong> saved</span><span>Target <strong>${money(g.target)}</strong>${monthsLeft ? ` · by ${escapeHtml(monthsLeft)}` : ''}</span></div>
        <div class="bar"><i style="width:${clampPct(p)}%"></i></div>
        <p class="small" style="margin-top:6px">${p}% there — ${money(g.target - g.saved)} to go.${g.saved >= g.target ? ' Goal reached — well done!' : ''}</p>
        <form class="contribute-form" data-goal="${g.id}">
          <div class="add-form">
            <input name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="Add $…" aria-label="Amount to add to ${escapeHtml(g.name)}" required>
            <button type="submit" class="btn-small">Add to goal</button>
            <button type="button" class="btn btn-danger btn-small" data-action="delete-goal" data-id="${g.id}">Delete goal</button>
          </div>
        </form>
      </div>`;
    })
    .join('');
  return `<div class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="lede">Money with a name on it gets saved first. Each goal shows what is saved, what is left, and how far along it is — add to a goal whenever money comes in.</p>
    </div>
  </div>
  <div class="grid grid-2" style="margin-bottom:16px">
    <div class="card tile"><div class="label">Saved across all goals</div><div class="big">${moneyWhole(totalSavedAcrossGoals())}</div><p class="sub">of ${moneyWhole(totalGoalTargets())} in targets</p></div>
    <div class="card tile"><div class="label">Overall progress</div><div class="big">${pct(totalSavedAcrossGoals(), totalGoalTargets())}%</div><p class="sub">${goals().length} goals on the go</p></div>
  </div>
  <div class="grid grid-2">
    <section>
      ${list || '<p class="empty">No goals yet — add your first one.</p>'}
    </section>
    <section class="card" style="align-self:start">
      <h2>Start a new goal</h2>
      <form id="goal-form">
        <div class="field"><label for="goal-name">Goal name</label>
          <input id="goal-name" name="name" type="text" maxlength="80" placeholder="e.g. New washing machine" required></div>
        <div class="field"><label for="goal-detail">What is it for?</label>
          <input id="goal-detail" name="detail" type="text" maxlength="160" placeholder="A sentence about the goal"></div>
        <div class="form-row">
          <div class="field"><label for="goal-target">Target ($)</label>
            <input id="goal-target" name="target" type="number" min="1" step="1" inputmode="decimal" placeholder="1000" required></div>
          <div class="field"><label for="goal-saved">Already saved ($)</label>
            <input id="goal-saved" name="saved" type="number" min="0" step="1" inputmode="decimal" value="0"></div>
        </div>
        <div class="field"><label for="goal-deadline">Target date (optional)</label>
          <input id="goal-deadline" name="deadline" type="month"></div>
        <button type="submit">Add goal</button>
      </form>
      <div class="kbd-note">
        <strong>A rule that works:</strong> pay the goal first. When pay lands, move the goal money out of the spending account the same day — what stays in the account gets spent.
      </div>
    </section>
  </div>`;
}

export function guideView() {
  return `<div class="page-head">
    <div>
      <h1>A household budget that actually works</h1>
      <p class="lede">Practical guidance for running a household's money — the method this site is built around, and how to use each part of it.</p>
    </div>
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>The 50 / 30 / 20 rule</h2>
      <p>A simple split for take-home pay, and a good first check on any budget:</p>
      <div class="table-scroll"><table class="rule-table">
        <tbody>
          <tr><td>50% — Needs</td><td>Rent, utilities, groceries, transport, insurance, minimum loan payments.</td></tr>
          <tr><td>30% — Wants</td><td>Dining out, entertainment, holidays, the nicer version of things.</td></tr>
          <tr><td>20% — Savings &amp; extra debt</td><td>Emergency fund, goals, paying down debt faster than the minimum.</td></tr>
        </tbody>
      </table></div>
      <p class="hint">The Alvarez household, November 2026, against take-home pay of $6,850: about 53% needs, 6% wants and 9% to savings, with $2,224 left unallocated at month end — rent is the reason needs run high, which is normal for a family of four.</p>
    </section>
    <section class="card">
      <h2>Five habits that keep it working</h2>
      <ol class="guide-list">
        <li><strong>Record it the same day.</strong> A transaction forgotten for a week is a transaction guessed at.</li>
        <li><strong>Give every dollar a job</strong> before the month starts — see the <a href="#/budgets">Budgets</a> page.</li>
        <li><strong>Check in weekly, not daily.</strong> Ten minutes on Sunday beats an hour of worry at month end.</li>
        <li><strong>Move goal money on payday.</strong> What stays in the spending account gets spent — see <a href="#/goals">Goals</a>.</li>
        <li><strong>When a category goes over, move money</strong> from another category instead of ignoring it. A budget that is adjusted is still a budget.</li>
      </ol>
    </section>
    <section class="card">
      <h2>How to use this site</h2>
      <ol class="guide-list">
        <li><strong>Overview</strong> — the month at a glance: income, spending, what is left, where the money went, and the budgets closest to their limit.</li>
        <li><strong>Transactions</strong> — add, edit, delete and filter every transaction. Use the month picker to look back at October.</li>
        <li><strong>Budgets</strong> — set a monthly target per category and watch the bars fill as spending lands.</li>
        <li><strong>Goals</strong> — name what you are saving for, set a target, and add to it whenever money comes in.</li>
      </ol>
      <p class="hint">Everything is stored on this device (localStorage). There is no account and no sync — open the site in the same browser and your entries are here.</p>
    </section>
    <section class="card">
      <h2>About the example data</h2>
      <p>The figures shown on first visit belong to an example household — ${escapeHtml(household().name)}, ${escapeHtml(household().members)}, ${escapeHtml(household().home)} — for November 2026, with October's transactions behind them and monthly totals back to June. They exist so every page, chart and control can be seen working.</p>
      <p>Replace them by adding your own transactions and budgets; delete the example entries as you go, or start clean with the button below.</p>
      <div class="btn-row">
        <button class="btn btn-danger" data-action="reset-data">Reset example data</button>
      </div>
      <p class="hint" style="margin-top:10px">Resetting restores the example household exactly as first shown. Your own entries are not recoverable after a reset.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>Monthly net — income minus spending</h2>
    <div class="chart-box"><canvas id="netline" aria-label="Line chart of monthly net over six months"></canvas></div>
    <p class="hint">The Alvarez household has kept a positive net every month since June 2026 — between $2,500 and $3,000 a month — which is what funds the emergency fund and the holiday goal.</p>
  </section>`;
}

export function notFoundView() {
  return `<div class="page-head"><div><h1>Page not found</h1>
  <p class="lede">There is no page at this address. Try one of the sections above.</p></div></div>
  <p><a class="btn" href="#/">Back to the overview</a></p>`;
}

// Draw the charts a page needs, once its HTML is in the document.
export function drawChartsFor(route) {
  const month = currentMonth();
  if (route === 'overview') {
    const donut = document.getElementById('donut');
    if (donut) {
      drawDonut(
        donut,
        spendingByCategory(month)
          .filter((c) => c.spent > 0)
          .map((c) => ({ name: c.name, color: c.color, value: c.spent })),
      );
    }
    const bars = document.getElementById('bars');
    if (bars) {
      drawMonthBars(
        bars,
        sixMonthTrend().map((m) => ({ label: shortMonthLabel(m.month), income: m.income, spending: m.spending })),
      );
    }
  }
  if (route === 'guide') {
    const line = document.getElementById('netline');
    if (line) {
      drawNetLine(
        line,
        sixMonthTrend().map((m) => ({ label: shortMonthLabel(m.month), net: m.net })),
      );
    }
  }
}
