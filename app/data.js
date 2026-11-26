// Example data for Hearth Ledger: the Alvarez household — Maya and Daniel,
// two children (ages 9 and 6), renting a three-bedroom house. All money is in
// US cents. This is EXAMPLE data shown on first visit so every tool works;
// the household's own entries replace it. The current month is November 2026.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya & Daniel Alvarez, and two children (9 and 6)',
  home: 'Rented three-bedroom house',
  currentMonth: '2026-11',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1d5c40' },
  { id: 'groceries', name: 'Groceries', color: '#2e7d52' },
  { id: 'transport', name: 'Transport', color: '#0e7490' },
  { id: 'utilities', name: 'Utilities', color: '#b45309' },
  { id: 'dining', name: 'Dining out', color: '#c2410c' },
  { id: 'entertainment', name: 'Entertainment', color: '#7c3aed' },
  { id: 'health', name: 'Health', color: '#be185d' },
  { id: 'kids', name: 'Kids & school', color: '#0369a1' },
  { id: 'clothing', name: 'Clothing', color: '#65a30d' },
  { id: 'savings', name: 'Savings', color: '#a16207' },
  { id: 'other', name: 'Other', color: '#64748b' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary' },
  { id: 'freelance', name: 'Freelance & side work' },
  { id: 'other-income', name: 'Other income' },
];

// Monthly budget targets (cents) for the current month.
export const BUDGETS = {
  housing: 185000,
  groceries: 72000,
  transport: 38000,
  utilities: 24000,
  dining: 22000,
  entertainment: 12000,
  health: 18000,
  kids: 30000,
  clothing: 10000,
  savings: 60000,
  other: 8000,
};

// type: 'expense' | 'income'. amount is cents, always positive.
export const TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't-nov-01', date: '2026-11-01', type: 'income', category: 'salary', note: 'Maya — salary, Northgate Clinic', amount: 390000 },
  { id: 't-nov-02', date: '2026-11-01', type: 'expense', category: 'housing', note: 'Monthly rent', amount: 185000 },
  { id: 't-nov-03', date: '2026-11-02', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 12400 },
  { id: 't-nov-04', date: '2026-11-03', type: 'expense', category: 'transport', note: 'Fuel — Daniel’s car', amount: 4200 },
  { id: 't-nov-05', date: '2026-11-04', type: 'expense', category: 'kids', note: 'School lunch money (2 weeks)', amount: 6000 },
  { id: 't-nov-06', date: '2026-11-05', type: 'expense', category: 'savings', note: 'Transfer to emergency fund', amount: 60000 },
  { id: 't-nov-07', date: '2026-11-06', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 9800 },
  { id: 't-nov-08', date: '2026-11-06', type: 'expense', category: 'dining', note: 'Pizza night with the kids', amount: 3850 },
  { id: 't-nov-09', date: '2026-11-07', type: 'expense', category: 'entertainment', note: 'Cinema tickets × 4', amount: 5200 },
  { id: 't-nov-10', date: '2026-11-08', type: 'expense', category: 'utilities', note: 'Electricity bill', amount: 11200 },
  { id: 't-nov-11', date: '2026-11-09', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 15200 },
  { id: 't-nov-12', date: '2026-11-10', type: 'expense', category: 'health', note: 'Pharmacy — prescriptions', amount: 6400 },
  { id: 't-nov-13', date: '2026-11-11', type: 'expense', category: 'transport', note: 'Bus passes (monthly)', amount: 9600 },
  { id: 't-nov-14', date: '2026-11-12', type: 'expense', category: 'kids', note: 'Soccer fees — autumn term', amount: 8500 },
  { id: 't-nov-15', date: '2026-11-13', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 10400 },
  { id: 't-nov-16', date: '2026-11-13', type: 'expense', category: 'dining', note: 'Takeaway Thai', amount: 4200 },
  { id: 't-nov-17', date: '2026-11-14', type: 'expense', category: 'clothing', note: 'Winter coats for the kids', amount: 6800 },
  { id: 't-nov-18', date: '2026-11-15', type: 'income', category: 'salary', note: 'Daniel — salary, Harbor Logistics', amount: 275000 },
  { id: 't-nov-19', date: '2026-11-15', type: 'expense', category: 'utilities', note: 'Water & sewer bill', amount: 5400 },
  { id: 't-nov-20', date: '2026-11-16', type: 'expense', category: 'transport', note: 'Fuel — Maya’s car', amount: 3900 },
  { id: 't-nov-21', date: '2026-11-17', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 8900 },
  { id: 't-nov-22', date: '2026-11-18', type: 'expense', category: 'dining', note: 'Lunch out — Maya & Daniel', amount: 3400 },
  { id: 't-nov-23', date: '2026-11-19', type: 'expense', category: 'health', note: 'Dentist check-up (Daniel)', amount: 9500 },
  { id: 't-nov-24', date: '2026-11-20', type: 'income', category: 'freelance', note: 'Maya — weekend clinic cover', amount: 20000 },
  { id: 't-nov-25', date: '2026-11-20', type: 'expense', category: 'dining', note: 'Birthday dinner for Grandma', amount: 7400 },
  { id: 't-nov-26', date: '2026-11-21', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 13200 },
  { id: 't-nov-27', date: '2026-11-21', type: 'expense', category: 'entertainment', note: 'Streaming subscriptions', amount: 2900 },
  { id: 't-nov-28', date: '2026-11-22', type: 'expense', category: 'kids', note: 'School trip — science museum', amount: 4500 },
  { id: 't-nov-29', date: '2026-11-23', type: 'expense', category: 'transport', note: 'Car service — oil & filters', amount: 12800 },
  { id: 't-nov-30', date: '2026-11-24', type: 'expense', category: 'groceries', note: 'Thanksgiving groceries', amount: 11800 },
  { id: 't-nov-31', date: '2026-11-24', type: 'expense', category: 'other', note: 'Household supplies', amount: 4600 },
  { id: 't-nov-32', date: '2026-11-25', type: 'expense', category: 'dining', note: 'Coffee & pastries', amount: 1800 },
  { id: 't-nov-33', date: '2026-11-25', type: 'expense', category: 'utilities', note: 'Internet bill', amount: 6500 },
  { id: 't-nov-34', date: '2026-11-25', type: 'expense', category: 'kids', note: 'Books & school supplies', amount: 7200 },
  // ---- October 2026 ----
  { id: 't-oct-01', date: '2026-10-01', type: 'income', category: 'salary', note: 'Maya — salary, Northgate Clinic', amount: 390000 },
  { id: 't-oct-02', date: '2026-10-01', type: 'expense', category: 'housing', note: 'Monthly rent', amount: 185000 },
  { id: 't-oct-03', date: '2026-10-03', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 13100 },
  { id: 't-oct-04', date: '2026-10-05', type: 'expense', category: 'savings', note: 'Transfer to emergency fund', amount: 60000 },
  { id: 't-oct-05', date: '2026-10-06', type: 'expense', category: 'transport', note: 'Fuel — both cars', amount: 8100 },
  { id: 't-oct-06', date: '2026-10-07', type: 'expense', category: 'dining', note: 'Family restaurant', amount: 5600 },
  { id: 't-oct-07', date: '2026-10-09', type: 'expense', category: 'utilities', note: 'Electricity bill', amount: 10800 },
  { id: 't-oct-08', date: '2026-10-10', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 11900 },
  { id: 't-oct-09', date: '2026-10-12', type: 'expense', category: 'kids', note: 'After-school club fees', amount: 12000 },
  { id: 't-oct-10', date: '2026-10-13', type: 'expense', category: 'health', note: 'Eye test & glasses (Maya)', amount: 14200 },
  { id: 't-oct-11', date: '2026-10-15', type: 'income', category: 'salary', note: 'Daniel — salary, Harbor Logistics', amount: 275000 },
  { id: 't-oct-12', date: '2026-10-15', type: 'expense', category: 'utilities', note: 'Water & sewer bill', amount: 5300 },
  { id: 't-oct-13', date: '2026-10-16', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 14600 },
  { id: 't-oct-14', date: '2026-10-17', type: 'expense', category: 'entertainment', note: 'Board games & puzzle night', amount: 3400 },
  { id: 't-oct-15', date: '2026-10-18', type: 'expense', category: 'dining', note: 'Takeaway burgers', amount: 3100 },
  { id: 't-oct-16', date: '2026-10-20', type: 'expense', category: 'transport', note: 'Bus passes (monthly)', amount: 9600 },
  { id: 't-oct-17', date: '2026-10-21', type: 'expense', category: 'clothing', note: 'School shoes', amount: 5400 },
  { id: 't-oct-18', date: '2026-10-22', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 12700 },
  { id: 't-oct-19', date: '2026-10-23', type: 'expense', category: 'kids', note: 'Halloween costumes', amount: 4800 },
  { id: 't-oct-20', date: '2026-10-24', type: 'expense', category: 'other', note: 'Birthday gift for a friend', amount: 3500 },
  { id: 't-oct-21', date: '2026-10-25', type: 'expense', category: 'utilities', note: 'Internet bill', amount: 6500 },
  { id: 't-oct-22', date: '2026-10-27', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 10800 },
  { id: 't-oct-23', date: '2026-10-28', type: 'expense', category: 'dining', note: 'Coffee & pastries', amount: 1500 },
  { id: 't-oct-24', date: '2026-10-29', type: 'expense', category: 'transport', note: 'Fuel — Daniel’s car', amount: 4000 },
  { id: 't-oct-25', date: '2026-10-30', type: 'expense', category: 'health', note: 'Pharmacy — vitamins', amount: 2800 },
  { id: 't-oct-26', date: '2026-10-31', type: 'expense', category: 'entertainment', note: 'Streaming subscriptions', amount: 2900 },
];

// Monthly totals for the months before the detailed transactions begin,
// so the six-month trend chart has real numbers to show.
export const MONTHLY_TOTALS = [
  { month: '2026-06', income: 672000, spending: 398000 },
  { month: '2026-07', income: 685000, spending: 421000 },
  { month: '2026-08', income: 685000, spending: 389000 },
  { month: '2026-09', income: 691000, spending: 412000 },
  { month: '2026-10', income: 665000, spending: 0 }, // filled in from transactions
  { month: '2026-11', income: 685000, spending: 0 }, // filled in from transactions
];

export const GOALS = [
  {
    id: 'g-emergency',
    name: 'Emergency fund',
    detail: 'Six months of essential spending, kept in a separate savings account.',
    target: 1000000,
    saved: 640000,
    deadline: '2027-06',
  },
  {
    id: 'g-holiday',
    name: 'Family holiday — Oregon coast',
    detail: 'A week by the sea next summer: rental, fuel and spending money.',
    target: 240000,
    saved: 115000,
    deadline: '2027-08',
  },
  {
    id: 'g-car',
    name: 'New car down payment',
    detail: 'Replace the 2013 hatchback before it needs another big repair.',
    target: 800000,
    saved: 230000,
    deadline: '2027-12',
  },
];
