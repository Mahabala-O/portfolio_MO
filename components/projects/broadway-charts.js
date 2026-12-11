import {
  BarChart,
  DivergingBars,
  Figure,
  LineChart,
  StatRow,
  pct
} from '../charts'
import {
  holidays,
  missByType,
  models,
  months,
  seasons,
  summary,
  test,
  weeks
} from '../../lib/data/broadway'

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'
]
const signed = (v, digits = 0) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}%`
// Round half up so 2.775 shows as $2.78M, matching the notebook's tables.
const money = (v, digits = 1) => `$${(Math.round(v * 10 ** digits + 1e-6) / 10 ** digits).toFixed(digits)}M`
const best = models[0]
const naive = models.find((m) => m.label === 'Same as last week')
const peakWeek = weeks.reduce((a, b) => (a.gross > b.gross ? a : b))

export function BroadwayStats() {
  return (
    <StatRow
      items={[
        {
          label: 'Weekly box office reports',
          value: summary.reports.toLocaleString('en-US'),
          detail: `${summary.shows.toLocaleString('en-US')} shows, ${summary.seasons} seasons`
        },
        {
          label: 'Christmas–New Year’s week',
          value: signed(peakWeek.gross),
          detail: 'vs. an average week'
        },
        {
          label: 'Typical forecast miss',
          value: money(best.mae, 2),
          detail: 'per week, 2016–2020 test'
        },
        {
          label: 'Better than “same as last week”',
          value: pct(best.vsNaive)
        }
      ]}
    />
  )
}

export function GrowthChart() {
  const first = seasons[0]
  const last = seasons[seasons.length - 1]
  return (
    <Figure
      title="Average weekly Broadway gross, by season"
      subtitle="All shows combined, in March 2020 dollars"
      table={{
        columns: ['Season', 'Average week'],
        rows: seasons.map((s) => [s.season, money(s.gross, 2)])
      }}
    >
      <LineChart
        labels={seasons.map((s) => s.season)}
        series={[
          {
            label: 'average week',
            color: 'var(--viz-accent)',
            values: seasons.map((s) => s.gross)
          }
        ]}
        yFormat={(v, tip) => (tip ? money(v, 1) : `$${v}M`)}
        xTicks={[0, 10, 20, seasons.length - 1]}
        xFormat={(l, tip) => (tip ? `${l} season` : l.slice(0, 4))}
        markers={[
          { index: 0, label: money(first.gross), dy: -12, anchor: 'start', dx: 4 },
          { index: seasons.length - 1, label: money(last.gross), dy: -12, anchor: 'end', dx: -4 }
        ]}
      />
    </Figure>
  )
}

function monthTip(m, i) {
  return {
    title: MONTH_NAMES[i],
    rows: [
      { label: 'regular weeks', value: signed(m.regular, 1) },
      { label: 'all weeks', value: signed(m.all, 1) },
      { label: 'seats filled', value: pct(m.capacity) }
    ]
  }
}

export function MonthChart() {
  const data = months.map((m, i) => ({ ...m, value: m.regular, idx: i }))
  return (
    <Figure
      title="Gross in a regular week of each month"
      subtitle="% above or below an average week of the same season, holiday weeks removed. The thin mark is the figure with holidays left in."
      table={{
        columns: ['Month', 'Regular weeks', 'All weeks', 'Seats filled'],
        rows: months.map((m) => [m.label, signed(m.regular, 1), signed(m.all, 1), pct(m.capacity)])
      }}
    >
      <DivergingBars
        data={data}
        domain={[-30, 20]}
        ticks={[-30, -20, -10, 0, 10, 20]}
        format={(v) => signed(v)}
        ghost="all"
        tip={(d) => monthTip(d, d.idx)}
      />
    </Figure>
  )
}

export function WeekChart() {
  // Mark the weeks a producer plans around, by position in the season.
  const find = (label) => weeks.findIndex((w) => w.date === label)
  const labelled = [
    { date: peakWeek.date, label: 'Christmas–New Year’s' },
    { date: weeks.reduce((a, b) => (a.gross < b.gross ? a : b)).date, label: 'Early February' }
  ]
  return (
    <Figure
      title="Gross by week of the season"
      subtitle="% vs. an average week, averaged over 34 seasons (June to May)"
      legend={[
        { label: 'gross', color: 'var(--viz-accent)', shape: 'line' },
        { label: 'attendance', color: 'var(--viz-trend)', shape: 'line' }
      ]}
      table={{
        columns: ['Week', 'Starts', 'Gross', 'Attendance', 'Seats filled'],
        rows: weeks.map((w) => [w.week, w.date, signed(w.gross, 1), signed(w.attendance, 1), pct(w.capacity)])
      }}
    >
      <LineChart
        labels={weeks.map((w) => w.date)}
        series={[
          { label: 'gross', color: 'var(--viz-accent)', values: weeks.map((w) => w.gross) },
          { label: 'attendance', color: 'var(--viz-trend)', width: 1.5, values: weeks.map((w) => w.attendance) }
        ]}
        yMin={Math.min(...weeks.map((w) => Math.min(w.gross, w.attendance)))}
        yFormat={(v) => signed(v)}
        xTicks={[0, 13, 26, 39, 51]}
        xFormat={(l, tip) => (tip ? `Week of ${l}` : l)}
        markers={labelled.map((m) => {
          const i = find(m.date)
          return {
            index: i,
            label: m.label,
            dy: weeks[i].gross > 0 ? -12 : 20,
            anchor: i > 40 ? 'end' : i < 10 ? 'start' : 'middle'
          }
        })}
      />
    </Figure>
  )
}

export function HolidayChart() {
  const data = holidays.map((h) => ({ ...h, value: h.lift }))
  return (
    <Figure
      title="What each holiday does to a week's gross"
      subtitle="% vs. the regular weeks of the same month and season"
      table={{
        columns: ['Holiday week', 'Gross', 'Ticket price', 'Seats filled (pts)', 'Seasons above normal'],
        rows: holidays.map((h) => [
          h.label,
          signed(h.lift, 1),
          signed(h.price, 1),
          `${h.capacity > 0 ? '+' : h.capacity < 0 ? '−' : ''}${Math.abs(h.capacity).toFixed(1)}`,
          pct(h.shareAbove)
        ])
      }}
    >
      <DivergingBars
        data={data}
        domain={[-20, 60]}
        ticks={[-20, 0, 20, 40, 60]}
        format={(v) => signed(v)}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'gross', value: signed(d.lift, 1) },
            { label: 'average ticket price', value: signed(d.price, 1) },
            { label: 'of seasons above normal', value: pct(d.shareAbove) }
          ]
        })}
      />
    </Figure>
  )
}

export function SeptemberChart() {
  const pick = ['Feb', 'Apr', 'Aug', 'Sep']
  const rows = months.filter((m) => pick.includes(m.label))
  const data = rows.flatMap((m) => [
    { label: `${m.label}: shows open`, value: m.shows },
    { label: `${m.label}: per show`, value: m.perShow }
  ])
  return (
    <Figure
      title="Shows open vs. gross per show, four telling months"
      subtitle="Regular weeks, % vs. an average week of the season: how many shows are open, and how much each one grosses"
      table={{
        columns: ['Month', 'Shows running', 'Gross per show', 'Seats filled'],
        rows: months.map((m) => [m.label, signed(m.shows, 1), signed(m.perShow, 1), pct(m.capacity)])
      }}
    >
      <DivergingBars
        data={data}
        domain={[-30, 20]}
        ticks={[-30, -20, -10, 0, 10, 20]}
        format={(v) => signed(v)}
      />
    </Figure>
  )
}

export function ModelChart() {
  return (
    <Figure
      title="Average forecast miss per week, 2016–2020"
      subtitle={`Mean absolute error on ${summary.testWeeks} test weeks the models never saw. Lower is better.`}
      table={{
        columns: ['Model', 'MAE', 'RMSE', 'R²', 'vs. same as last week'],
        rows: models.map((m) => [m.label, money(m.mae, 2), money(m.rmse, 2), m.r2.toFixed(2), signed(m.vsNaive, 1)])
      }}
    >
      <BarChart
        data={models.map((m) => ({ label: m.label, value: m.mae }))}
        // Extra room so the longest value label fits on phones
        max={Math.max(...models.map((m) => m.mae)) * 1.12}
        format={(v) => money(v, 2)}
        emphasis={(d) => d.label === best.label}
        reference={{ value: naive.mae, label: 'same as last week' }}
        tip={(d) => {
          const m = models.find((x) => x.label === d.label)
          return {
            title: m.label,
            rows: [
              { label: 'average miss', value: money(m.mae, 2) },
              { label: 'R²', value: m.r2.toFixed(2) }
            ]
          }
        }}
      />
    </Figure>
  )
}

export function ForecastChart() {
  const fmt = (iso) => {
    const d = new Date(`${iso}T12:00:00`)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }
  const yearStarts = test
    .map((t, i) => [t.week.slice(0, 4), i])
    .filter(([y], i, all) => i === 0 || y !== all[i - 1][0])
    .map(([, i]) => i)
  return (
    <Figure
      title="Forecast vs. actual, every test week"
      subtitle="Total Broadway gross per week, $ millions. Forecasts are one week ahead."
      legend={[
        { label: 'actual', color: 'var(--viz-trend)', shape: 'line' },
        { label: 'forecast', color: 'var(--viz-accent)', shape: 'line' }
      ]}
      table={{
        columns: ['Week ending', 'Actual', 'Forecast', 'Holiday'],
        rows: test.map((t) => [t.week, money(t.actual, 2), money(t.forecast, 2), t.holiday || ''])
      }}
    >
      <LineChart
        labels={test.map((t) => t.week)}
        series={[
          { label: 'actual', color: 'var(--viz-trend)', width: 1.5, values: test.map((t) => t.actual) },
          { label: 'forecast', color: 'var(--viz-accent)', values: test.map((t) => t.forecast) }
        ]}
        height={260}
        yMin={20}
        baseline={20}
        yFormat={(v, tip) => (tip ? money(v, 2) : `$${v}M`)}
        xTicks={yearStarts}
        xFormat={(l, tip) => (tip ? `Week ending ${fmt(l)}` : l.slice(0, 4))}
      />
    </Figure>
  )
}

export function MissChart() {
  const data = [...missByType]
    .sort((a, b) => b.mae - a.mae)
    .map((m) => ({ ...m, value: m.mae }))
  return (
    <Figure
      title="Where the forecast misses most"
      subtitle="Average miss by type of week, best model, test period"
      table={{
        columns: ['Week type', 'Average miss', 'Average error (actual − forecast)', 'Weeks'],
        rows: data.map((m) => [m.label, money(m.mae, 2), money(m.bias, 2), m.weeks])
      }}
    >
      <BarChart
        data={data}
        format={(v) => money(v, 2)}
        max={data[0].value * 1.12}
        emphasis={(d) => d.label !== 'Regular week'}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'average miss', value: money(d.mae, 2) },
            {
              label: d.bias >= 0 ? 'too low on average' : 'too high on average',
              value: money(Math.abs(d.bias), 2)
            },
            { label: 'test weeks', value: d.weeks }
          ]
        })}
      />
    </Figure>
  )
}


// The month-by-month playbook from the app's executive summary: one move per
// month, with the number behind it. Same rules and wording as the app.
const MOVES = {
  up: { label: 'Price up', meaning: 'hold back discounts' },
  promo: { label: 'Promote', meaning: 'discounts and marketing pay off most' },
  test: { label: 'Test prices', meaning: 'demand supports higher prices' },
  stand: { label: 'Stand out', meaning: 'more shows competing' },
  hold: { label: 'Hold price', meaning: 'fewer shows, not fewer buyers' },
  std: { label: 'Standard', meaning: 'no special action' }
}

function playbook() {
  const m = Object.fromEntries(months.map((x) => [x.label, x]))
  const h = Object.fromEntries(holidays.map((x) => [x.label, x]))
  const s = (v, d = 0) => signed(v, d)
  return [
    ['Jan', 'promo', 'Post-holiday slump', `Regular weeks ${s(m.Jan.regular)}; New Year’s week ${s(h["New Year's"].lift)} vs. them`],
    ['Feb', 'promo', 'Discount around Presidents’ Day', `Regular weeks ${s(m.Feb.regular)}; Presidents’ Day ${s(h["Presidents' Day"].lift)} vs. them`],
    ['Mar', 'std', 'Quiet build-up', `Regular weeks ${s(m.Mar.regular)}; Easter week ${s(h['Easter & spring break'].lift)} when early`],
    ['Apr', 'stand', 'Busy but crowded', `Regular weeks ${s(m.Apr.regular)}, with ${Math.round(m.Apr.shows)}% more shows competing`],
    ['May', 'stand', 'Most people before the Tonys', `Attendance ${s(m.May.attendance)}; Memorial Day week ${s(h['Memorial Day'].lift)}`],
    ['Jun', 'std', 'Steady season opener', `Regular weeks ${s(m.Jun.regular)}`],
    ['Jul', 'test', 'Full houses, flat prices', `${Math.round(m.Jul.capacity)}% full, price ${s(m.Jul.price)}; July 4 week ${s(h['July 4'].lift)}`],
    ['Aug', 'test', 'Fullest regular weeks', `${Math.round(m.Aug.capacity)}% full, price ${s(m.Aug.price)}`],
    ['Sep', 'hold', 'Fewer shows, not emptier houses', `Market ${s(m.Sep.regular)}, but per show ${s(m.Sep.perShow, 1)}`],
    ['Oct', 'std', 'Recovery', `Regular weeks ${s(m.Oct.regular)}`],
    ['Nov', 'up', 'Thanksgiving week', `Thanksgiving ${s(h.Thanksgiving.lift)} vs. regular November weeks`],
    ['Dec', 'up', 'The year’s peak', `Christmas week ${s(h.Christmas.lift)}; prices ${s(h.Christmas.price)}`]
  ].map(([month, move, headline, detail]) => ({ month, move, headline, detail }))
}

export function Playbook() {
  const rows = playbook()
  const used = [...new Set(rows.map((r) => r.move))]
  const order = ['up', 'promo', 'test', 'stand', 'hold', 'std'].filter((k) => used.includes(k))
  return (
    <Figure
      title="The playbook: one move for each month"
      subtitle="What a producer should do in each month, from 34 seasons of Broadway-wide data. Holiday weeks are compared with regular weeks of the same month."
      table={{
        columns: ['Month', 'Move', 'Why', 'The numbers'],
        rows: rows.map((r) => [r.month, MOVES[r.move].label, r.headline, r.detail])
      }}
    >
      <ol className="playbook">
        {rows.map((r) => (
          <li key={r.month} className="playbook-month">
            <span className="playbook-name">{r.month}</span>
            <span className={`playbook-move move-${r.move}`}>{MOVES[r.move].label}</span>
            <span className="playbook-headline">{r.headline}</span>
            <span className="playbook-detail">{r.detail}</span>
          </li>
        ))}
      </ol>
      <ul className="playbook-key" aria-label="What each move means">
        {order.map((k) => (
          <li key={k}>
            <span className={`playbook-move move-${k}`}>{MOVES[k].label}</span>
            {MOVES[k].meaning}
          </li>
        ))}
      </ul>
    </Figure>
  )
}
