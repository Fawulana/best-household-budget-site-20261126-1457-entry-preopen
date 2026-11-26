// Money and date formatting for Hearth Ledger. One job: turn numbers and
// ISO dates into the strings the pages show, in US dollars and en-US dates.

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function money(cents) {
  return usd.format(cents / 100);
}

export function moneyWhole(cents) {
  return usdWhole.format(cents / 100);
}

export function signedMoney(cents) {
  return (cents < 0 ? '−' : '+') + usd.format(Math.abs(cents) / 100);
}

export function monthLabel(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonthLabel(isoMonth) {
  const [y, m] = isoMonth.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function dateLabel(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

export function clampPct(value) {
  return Math.max(0, Math.min(100, value));
}
