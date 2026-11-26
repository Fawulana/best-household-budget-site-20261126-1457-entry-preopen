# best-household-budget-site-20261126-1457-entry

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Fawulana/best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Fawulana/best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger — a household budget site that runs offline in a browser, on desktop and on a phone. It tracks income and expenses, category budgets with progress bars, a monthly overview with hand-drawn canvas charts, savings goals, and practical guidance for running a household's money. Everything is stored on the device (localStorage); the site makes no network requests.

## What it does

- **Overview** — income, spending, money left over and savings-goal totals for the month, a donut chart of spending by category, income-vs-spending bars for the last six months, the budgets closest to their limit, and recent transactions.
- **Transactions** — add, edit, delete and filter every transaction by month, category, type, or search text. Editing a transaction updates the overview, budgets and charts at once.
- **Budgets** — a monthly target per category with a progress bar, over-budget and almost-there warnings, and a form to change any budget.
- **Goals** — savings goals with progress, target dates, add-to-goal contributions, and a form to start a new goal.
- **Guide** — the 50/30/20 rule, five habits that keep a budget working, how to use each page, and notes on the example data.

The figures shown on first visit are example data for the Alvarez household (November 2026, with October behind it and monthly totals back to June), clearly labelled as example data in the site and in the dossier. Add your own transactions and budgets, or use *Reset example data* on the Guide page to start clean.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `app/` with any static HTTP server. No build step, no dependencies, no network.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
