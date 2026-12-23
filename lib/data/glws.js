// Data for the GLWS case study. Only totals over 30 or more sales, effects from 8 or more
// sales in whole percent, and figures the live site already shows. Never a single sale.

// The model comparison: gap in typical miss against the first model, in points, on 522 sales
// from 1 October to 22 December 2026, with 95% intervals. `earlier` is the typical miss on the
// 1,614 sales (July 2025 to September 2026) used to choose a model.
export const models = [
  { label: 'Weighted mix of five', gap: -0.7, low: -1.5, high: 0.2, miss: 10.4, earlier: 10.5 },
  { label: 'Detailed linear', gap: -0.7, low: -1.5, high: 0.2, miss: 10.4, earlier: 10.9 },
  { label: 'First model + mixed fix', gap: -0.5, low: -1.1, high: 0.4, miss: 10.6, earlier: 10.9 },
  { label: 'First model + simple fix', gap: -0.4, low: -1.0, high: 0.6, miss: 10.8, earlier: 11.1 },
  { label: 'All similar sales', gap: -0.3, low: -1.2, high: 0.7, miss: 10.8, earlier: 11.3 },
  { label: 'First model', gap: 0, low: null, high: null, miss: 11.1, earlier: 11.4 },
  { label: 'Bayesian', gap: 0, low: -0.9, high: 1.0, miss: 11.1, earlier: 11.1 },
  { label: 'Bayesian, extra effects', gap: 0, low: -0.8, high: 0.9, miss: 11.1, earlier: 11.0 },
  { label: 'Average of seven', note: 'the favorite beforehand', gap: 0, low: -0.9, high: 0.8, miss: 11.1, earlier: 10.5 },
  { label: 'Boosted trees', gap: 0.4, low: -0.7, high: 1.5, miss: 11.5, earlier: 11.5 },
  { label: 'Boosted trees, three mixed', gap: 0.4, low: -0.5, high: 1.5, miss: 11.5, earlier: 11.6 },
  { label: 'Nearest sales', gap: 0.6, low: -0.5, high: 1.7, miss: 11.7, earlier: 11.8 },
  { label: 'Simple linear', gap: 0.6, low: -0.5, high: 1.7, miss: 11.8, earlier: 11.8 },
  { label: 'Forest, from recent sales', gap: 1.0, low: -0.3, high: 2.5, miss: 12.1, earlier: 11.7 },
  { label: 'Neural net, past sales', gap: 1.0, low: -0.1, high: 2.2, miss: 12.2, earlier: 11.1 },
  { label: 'Neural net, basic', gap: 1.9, low: 0.4, high: 3.1, miss: 13.0, earlier: 11.1 },
  { label: 'Forest, from scratch', gap: 2.5, low: 1.0, high: 3.7, miss: 13.6, earlier: 13.4 }
]
export const yardsticks = [
  { label: '12-month median', gap: 5.7, low: 3.7, high: 8.3, miss: 16.8, earlier: null },
  { label: 'Site’s value for a typical car', gap: 7.5, low: 4.7, high: 10.1, miss: 18.6, earlier: 17.6 }
]

// Average miss of the first model on the 1,528 later sales whose page was read, adding one
// group of facts at a time: 14.1% to 12.5%. Points closer.
export const factGains = [
  { label: 'Missing miles', value: 0.75, kind: 'gap' },
  { label: 'Condition and title', value: 0.21, kind: 'fact' },
  { label: 'Color', value: 0.29, kind: 'fact' },
  { label: 'Options', value: 0.15, kind: 'fact' },
  { label: 'Owners and paperwork', value: 0.14, kind: 'fact' }
]

// Links, not causes. The first eight hold up when all 1,633 effects tested are corrected for.
export const effects = [
  { label: 'Hardtop', value: 10, low: 5, high: 15, n: 70 },
  { label: 'Paint to sample', value: 9, low: 6, high: 13, n: 82 },
  { label: 'Ceramic brakes', value: 5, low: 3, high: 7, n: 1278 },
  { label: 'Green outside', value: 5, low: 2, high: 8, n: 118 },
  { label: 'Sticker total 10% above usual', value: 3, low: 2, high: 4, n: 132 }, // sales above the usual total, 42 of them by 10% or more
  { label: 'Window sticker shown', value: 2, low: 1, high: 3, n: 1458 },
  { label: 'Damage listed as a flaw', value: -3, low: -5, high: -2, n: 407 },
  { label: 'Accident, severity not stated', value: -8, low: -11, high: -4, n: 60 }
]
export const noEffect = [
  { label: 'Rare colors', value: 1, low: 0, high: 3, n: 629 },
  { label: 'Service records', value: 0, low: -1, high: 1, n: 1479 },
  { label: 'One owner', value: -1, low: -2, high: 1, n: 583 }
]

// The version on the site, replayed over October 2025 to September 2026: where sales landed
// against the range. `above` is what is left of 100.
export const rangeGroups = [
  { label: 'All sales', n: 1254, below: 9, inside: 77, above: 14, miss: 13 },
  { label: '$1 million or more', n: 60, below: 0, inside: 62, above: 38, miss: 22 },
  { label: '50,000 miles or more', n: 34, below: 26, inside: 62, above: 12, miss: 17 },
  { label: 'Under 1,600 miles', n: 137, below: 12, inside: 66, above: 22, miss: 15 },
  { label: 'Miles not known', n: 341, below: 8, inside: 82, above: 10, miss: 18 }
]

// The live tool's own miles curves (release of December 2026), as whole percent against the
// same car at 10,000 miles, every 1,000 miles from 1,000 to 40,000.
export const milesCurves = [
  { label: 'Mazda Miata (NA)', values: [48, 37, 29, 23, 17, 13, 9, 6, 3, 0, -2, -5, -7, -8, -10, -12, -13, -15, -16, -17, -18, -19, -20, -21, -22, -23, -24, -25, -26, -26, -27, -28, -29, -29, -30, -30, -31, -32, -32, -33] },
  { label: 'Ford GT (2005–06)', values: [24, 19, 15, 12, 9, 7, 5, 3, 1, 0, -1, -3, -4, -5, -6, -7, -7, -8, -9, -10, -10, -11, -12, -12, -13, -13, -14, -14, -15, -15, -16, -16, -17, -17, -18, -18, -18, -19, -19, -19] },
  { label: 'Porsche 911 (992)', values: [10, 8, 6, 5, 4, 3, 2, 1, 1, 0, -1, -1, -2, -2, -3, -3, -3, -4, -4, -4, -5, -5, -5, -6, -6, -6, -6, -7, -7, -7, -7, -8, -8, -8, -8, -8, -9, -9, -9, -9] }
]
