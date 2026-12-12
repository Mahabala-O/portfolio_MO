// Hotel booking cancellations (BANA 273 team project).
// Monthly rates are recomputed from the public Hotel Booking Demand data with the
// report's cleaning (87,223 bookings for the exploratory charts). Other values are
// taken from the report's figures; the two net-value curves were read off the
// report's chart, so they are accurate to about €5k.

export const months = [
  { month: '2015-07', rate: 30.6, bookings: 1671 },
  { month: '2015-08', rate: 23.2, bookings: 2443 },
  { month: '2015-09', rate: 19.9, bookings: 2834 },
  { month: '2015-10', rate: 16.3, bookings: 2694 },
  { month: '2015-11', rate: 14.6, bookings: 1662 },
  { month: '2015-12', rate: 18.8, bookings: 1975 },
  { month: '2016-01', rate: 16.3, bookings: 1849 },
  { month: '2016-02', rate: 18.8, bookings: 2799 },
  { month: '2016-03', rate: 23.1, bookings: 3825 },
  { month: '2016-04', rate: 26.9, bookings: 3767 },
  { month: '2016-05', rate: 24.9, bookings: 3777 },
  { month: '2016-06', rate: 25.9, bookings: 3515 },
  { month: '2016-07', rate: 28.3, bookings: 3842 },
  { month: '2016-08', rate: 32.7, bookings: 4415 },
  { month: '2016-09', rate: 28.0, bookings: 3848 },
  { month: '2016-10', rate: 28.4, bookings: 4227 },
  { month: '2016-11', rate: 24.4, bookings: 3311 },
  { month: '2016-12', rate: 32.0, bookings: 3137 },
  { month: '2017-01', rate: 26.0, bookings: 2836 },
  { month: '2017-02', rate: 27.0, bookings: 3284 },
  { month: '2017-03', rate: 25.8, bookings: 3662 },
  { month: '2017-04', rate: 33.7, bookings: 4133 },
  { month: '2017-05', rate: 32.9, bookings: 4567 },
  { month: '2017-06', rate: 34.0, bookings: 4241 },
  { month: '2017-07', rate: 35.2, bookings: 4529 },
  { month: '2017-08', rate: 36.7, bookings: 4380 }
]

export const average = 27.5

export const leadTime = [
  { label: 'Under 1 week', value: 8, n: 18200 },
  { label: '1–4 weeks', value: 25, n: 16325 },
  { label: '1–3 months', value: 32, n: 22719 },
  { label: '3–6 months', value: 35, n: 18223 },
  { label: '6+ months', value: 40, n: 11756 }
]

export const segments = [
  { label: 'Online travel agency', value: 35, n: 51552 },
  { label: 'Groups', value: 27, n: 4921 },
  { label: 'Offline agency / tour op.', value: 15, n: 13854 },
  { label: 'Direct', value: 15, n: 11778 },
  { label: 'Other', value: 14, n: 918 },
  { label: 'Corporate', value: 12, n: 4200 }
]

export const baseline = 65.4

export const steps = [
  { label: 'Raw data, outcome columns in', value: 100.0 },
  { label: '1. Remove outcome columns', value: 78.5 },
  { label: '2. Remove duplicates', value: 75.5 },
  { label: '3. Drop check-in leaks', value: 74.5 },
  { label: '4. Fix missing and odd rows', value: 74.7 },
  { label: '5. Group country, agent', value: 75.2 },
  { label: '6–7. Final 24 features', value: 74.7 },
  { label: 'Final: + class weights', value: 75.7 }
]

// Test months: 21,809 bookings, 7,540 of them canceled.
export const confusion = [
  {
    model: 'Random forest',
    note: 'Fewer false alarms',
    caught: 4111,
    missed: 3429,
    falseAlarms: 1874,
    leftAlone: 12395
  },
  {
    model: 'Logistic regression',
    note: 'Catches more, more false alarms',
    caught: 5819,
    missed: 1721,
    falseAlarms: 4405,
    leftAlone: 9864
  }
]

export const importance = [
  { label: 'Lead time', value: 16.1 },
  { label: 'Country', value: 13.5 },
  { label: 'Daily rate', value: 10.5 },
  { label: 'Day of month', value: 8.5 },
  { label: 'Agent', value: 8.1 },
  { label: 'Special requests', value: 6.6 },
  { label: 'Arrival month', value: 6.3 },
  { label: 'Week nights', value: 5.1 },
  { label: 'Market segment', value: 4.4 },
  { label: 'Weekend nights', value: 3.2 }
]

export const odds = [
  { label: 'Non-refundable deposit*', value: 20.1 },
  { label: 'Country: Portugal', value: 5.4 },
  { label: 'Agent 9', value: 4.4 },
  { label: 'Agent 240', value: 3.3 },
  { label: 'Past cancellations (per SD)', value: 2.0 },
  { label: 'Channel: GDS', value: 1.9 },
  { label: 'Customer type: transient', value: 1.7 },
  { label: 'Channel: direct', value: 0.52 },
  { label: 'Country: Netherlands', value: 0.51 },
  { label: 'Agent 7', value: 0.49 },
  { label: 'Customer type: contract', value: 0.48 },
  { label: 'Repeat guest', value: 0.38 },
  { label: 'Agent 1', value: 0.36 },
  { label: 'Agent 28', value: 0.28 }
]

// Net value (€ thousands) of overbooking against the riskiest 1%…60% of bookings.
export const netValue = {
  logistic: [48, 104, 159, 196, 234, 269, 304, 329, 353, 379, 403, 428, 447, 473, 491, 510, 530, 552, 568, 585, 597, 604, 612, 632, 645, 649, 655, 668, 673, 676, 678, 681, 685, 689, 694, 690, 699, 691, 686, 675, 672, 665, 665, 653, 646, 634, 615, 599, 586, 574, 561, 545, 528, 513, 494, 472, 442, 409, 387, 364],
  forest: [32, 58, 87, 117, 145, 166, 193, 210, 239, 263, 286, 309, 338, 363, 395, 425, 457, 487, 522, 551, 582, 613, 636, 661, 680, 707, 724, 730, 738, 744, 748, 751, 752, 751, 750, 732, 718, 704, 693, 682, 663, 649, 640, 624, 614, 598, 575, 556, 535, 518, 499, 486, 465, 442, 421, 397, 374, 355, 329, 307]
}

// Break-even line for acting on the riskiest 10%: a relocation cost above
// slope × resell rate − intercept loses money (€, resell rate as 0–1).
export const breakEven = { slope: 3255, intercept: 23, placeholder: { resell: 0.6, cost: 400 }, paysOff: 76 }

// Logistic regression on the five test months, by share of bookings flagged
// (riskiest first): share of flags that really cancel, and share of all
// canceled value those flags hold. Used by the savings calculator.
export const flagShares = [
  { share: 5, precision: 78.6, valueCaught: 13.7 },
  { share: 10, precision: 73.3, valueCaught: 24.7 },
  { share: 20, precision: 68.4, valueCaught: 43.8 },
  { share: 30, precision: 63.8, valueCaught: 59.6 }
]

// Test months (April–August 2017): bookings, booked value and canceled value (€).
export const testMonths = { bookings: 21809, months: 5, booked: 11.6e6, canceled: 4.55e6 }

// Follow-up analyses, done after the team report on the same rebuilt models.
// When flagged guests cancel: share of cancellations by notice given (test months).
export const notice = [
  { label: 'All test cancellations', caption: 'n = 7,540 · median 65 days', late: 32.2, mid: 27.7, early: 40.1 },
  { label: 'Flagged bookings that canceled', caption: 'n = 1,598 · median 134 days', late: 15.3, mid: 19.7, early: 65.0 }
]

// Net value of the riskiest 10% if resale only counts for cancellations
// that came within X days of arrival (€ thousands).
export const timingRule = [
  { label: 'Every cancellation counts', value: 379 },
  { label: 'Within 60 days', value: -56 },
  { label: 'Within 30 days', value: -108 },
  { label: 'Within 14 days', value: -147 },
  { label: 'Within 7 days', value: -170 }
]

// Base-case net by test month (€ thousands) with 90% bootstrap ranges.
export const monthlyNet = [
  { label: 'April', value: 40, low: 33, high: 48, flagged: 7.5 },
  { label: 'May', value: 55, low: 46, high: 65, flagged: 6.9 },
  { label: 'June', value: 63, low: 50, high: 76, flagged: 9.1 },
  { label: 'July', value: 105, low: 84, high: 124, flagged: 13.7 },
  { label: 'August', value: 115, low: 95, high: 136, flagged: 12.6 }
]

// Raw vs Platt-calibrated logistic regression score against what happened,
// by tenth of risk (test months).
export const calibration = [
  { label: '2nd tenth', raw: 13.3, calibrated: 10.3, actual: 4.7 },
  { label: '4th tenth', raw: 32.2, calibrated: 22.3, actual: 20.2 },
  { label: '6th tenth', raw: 51.8, calibrated: 35.9, actual: 39.0 },
  { label: '8th tenth', raw: 70.7, calibrated: 52.0, actual: 54.7 },
  { label: 'Riskiest tenth', note: 'the flagged 10%', raw: 89.5, calibrated: 76.1, actual: 73.3 }
]

// Guests from Portugal: 21.9% of test bookings.
export const portugal = [
  { label: 'Share of flags', withCountry: 44.3, withoutCountry: 16.4 },
  { label: 'Share of false alarms', withCountry: 49.2, withoutCountry: 6.9 }
]

// Share of canceled value by booking agent (test months), and share of flags.
export const agents = [
  { label: 'Agent 9', note: 'City Hotel, online agency', value: 42.6, flags: 61.4 },
  { label: 'Agent 240', note: 'Resort Hotel, online agency', value: 31.8, flags: 17.5 },
  { label: 'Next six agents', note: '250, 14, 241, 242, 8, 7', value: 12.0, flags: 3.6 },
  { label: '155 other agents', value: 10.9, flags: 13.7 },
  { label: 'No agent', value: 2.7, flags: 3.8 }
]

// Nightly walk caps: room-nights resold, walked, worst night, net (€k).
export const walkCaps = [
  { policy: 'Flag all (page rule)', resold: 10080, walked: 2475, guests: 583, worst: 29, net: 379 },
  { policy: 'Up to 5 expected walks a night', resold: 6306, walked: 1297, guests: 327, worst: 13, net: 276 },
  { policy: 'Up to 2', resold: 3558, walked: 570, guests: 159, worst: 8, net: 175 },
  { policy: 'Up to 1', resold: 2244, walked: 287, guests: 78, worst: 5, net: 119 },
  { policy: 'Up to 0.5', resold: 1423, walked: 150, guests: 46, worst: 4, net: 75 }
]
