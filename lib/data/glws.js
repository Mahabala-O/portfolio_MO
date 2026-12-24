// Data for the GLWS case study. Only totals over 30 or more sales, effects from 8 or more
// sales in whole percent, and figures the live site already shows. Never a single sale.

// One round of collecting, 16 December 2026: how many of the sale pages found were left after
// each check. The last figure is as of 24 December 2026.
export const collectingRound = [
  { label: 'Pages found', value: 1365 },
  { label: 'Title fits', note: 'right car, stock', value: 954 },
  { label: 'Page confirms it', value: 819 },
  { label: 'Still counted', note: 'after later checks', value: 738, last: true }
]

// Two ways to improve the first model, on the same 2,134 later sales (July 2025 to December
// 2026): change in average miss in points, with 95% intervals. The first model's own average miss
// is 15.4%. `shown` rows are drawn; the table lists them all. `latest` is the typical miss, a different measure, on the 522 sales from October 2026.
export const dataTests = [
  { label: 'All the facts', note: 'first model', shown: true, full: 'First model, all the facts', gap: -1.06, low: -1.37, high: -0.78, average: 14.33, latest: 9.67 },
  { label: 'Detailed linear', full: 'Detailed linear, all the facts', gap: -1.15, low: -1.56, high: -0.76, average: 14.25, latest: 9.5 },
  { label: 'Boosted trees', full: 'Boosted trees, all the facts', gap: -0.249, low: -0.68, high: 0.17, average: 15.15, latest: 10.32 },
  { label: 'Missing miles only', note: 'first model', shown: true, full: 'First model, missing miles filled in', gap: -0.5, low: -0.74, high: -0.26, average: 14.9, latest: 10.63 }
]
// All 16 other models, closest first. `shown` rows are drawn; the table lists them all.
export const modelTests = [
  { label: 'Average of seven', shown: true, gap: -0.53, low: -0.77, high: -0.31, average: 14.86, latest: 11.14 },
  { label: 'Weighted mix of five', shown: true, gap: -0.48, low: -0.68, high: -0.29, average: 14.91, latest: 10.39 },
  { label: 'First model + mixed fix', gap: -0.41, low: -0.62, high: -0.21, average: 14.99, latest: 10.61 },
  { label: 'First model + simple fix', gap: -0.32, low: -0.53, high: -0.13, average: 15.07, latest: 10.76 },
  { label: 'Bayesian, extra effects', gap: -0.23, low: -0.46, high: 0.0, average: 15.17, latest: 11.14 },
  { label: 'Detailed linear', shown: true, gap: -0.17, low: -0.46, high: 0.11, average: 15.22, latest: 10.39 },
  { label: 'Bayesian', gap: -0.13, low: -0.34, high: 0.1, average: 15.27, latest: 11.13 },
  { label: 'All similar sales', gap: 0.12, low: -0.12, high: 0.37, average: 15.51, latest: 10.85 },
  { label: 'Neural net, past sales', gap: 0.4, low: -0.03, high: 0.83, average: 15.79, latest: 12.15 },
  { label: 'Boosted trees, three mixed', gap: 0.47, low: 0.07, high: 0.86, average: 15.87, latest: 11.51 },
  { label: 'Boosted trees', shown: true, gap: 0.55, low: 0.14, high: 0.96, average: 15.95, latest: 11.51 },
  { label: 'Neural net, basic', gap: 0.61, low: 0.19, high: 1.03, average: 16.0, latest: 13.03 },
  { label: 'Simple linear', gap: 1.0, low: 0.55, high: 1.5, average: 16.4, latest: 11.75 },
  { label: 'Forest, from recent sales', gap: 1.02, low: 0.58, high: 1.45, average: 16.41, latest: 12.09 },
  { label: 'Nearest sales', gap: 1.29, low: 0.76, high: 1.86, average: 16.69, latest: 11.7 },
  { label: 'Forest, from scratch', shown: true, gap: 2.38, low: 1.81, high: 3.03, average: 17.77, latest: 13.59 }
]

// Links, not causes. The first eight hold up when all 1,633 effects tested are corrected for.
export const effects = [
  { label: 'Hardtop', value: 10, low: 5, high: 15, n: 70 },
  { label: 'Paint to sample', value: 9, low: 6, high: 13, n: 82 },
  { label: 'Ceramic brakes', value: 5, low: 3, high: 7, n: 1278 },
  { label: 'Green outside', value: 5, low: 2, high: 8, n: 118 },
  { label: 'Sticker total 10% above usual', value: 3, low: 2, high: 4, n: 132, detail: '132 sales above the usual total, 42 of them by 10% or more' },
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

// The live tool's own miles curves (release of December 2026, as corrected on 23 December), as whole percent against the
// same car at 10,000 miles, every 1,000 miles from 1,000 to 40,000.
export const milesCurves = [
  { label: 'Mazda Miata (NA)', values: [48, 37, 29, 23, 17, 13, 9, 6, 3, 0, -2, -5, -7, -8, -10, -12, -13, -15, -16, -17, -18, -19, -20, -21, -22, -23, -24, -25, -26, -26, -27, -28, -29, -29, -30, -30, -31, -32, -32, -33] },
  { label: 'Ford GT (2005–06)', values: [27, 21, 17, 13, 10, 8, 5, 3, 2, 0, -1, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12, -12, -13, -14, -14, -15, -15, -16, -16, -17, -18, -18, -18, -19, -19, -20, -20, -21, -21, -21] },
  { label: 'Porsche 911 (992)', values: [10, 8, 6, 5, 4, 3, 2, 1, 1, 0, -1, -1, -2, -2, -3, -3, -3, -4, -4, -4, -5, -5, -5, -6, -6, -6, -6, -7, -7, -7, -7, -8, -8, -8, -8, -8, -9, -9, -9, -9] }
]
