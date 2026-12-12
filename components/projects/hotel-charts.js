import {
  BarChart,
  DivergingBars,
  Figure,
  LineChart,
  pct,
  useWidth
} from '../charts'
import {
  average,
  baseline,
  breakEven,
  confusion,
  importance,
  leadTime,
  months,
  netValue,
  odds,
  segments,
  steps
} from '../../lib/data/hotel'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'
]
const count = (n) => n.toLocaleString('en-US')
const monthLabel = (ym, long) => {
  const [y, m] = ym.split('-').map(Number)
  return `${(long ? LONG : MONTHS)[m - 1]} ${y}`
}
const euros = (v) => `€${Math.round(v)}k`
// Multipliers below 1 keep two digits (×0.38); larger ones keep one decimal (×5.4).
const times = (m) => `×${m < 1 ? m.toFixed(2).replace(/0$/, '') : Number(m.toPrecision(2))}`

export function MonthlyChart() {
  const test = months.findIndex((m) => m.month === '2017-04')
  const low = months.findIndex((m) => m.month === '2015-11')
  const last = months.length - 1
  return (
    <Figure
      title="Share of bookings canceled, by arrival month"
      subtitle={`July 2015 to August 2017. The models train on the months before April 2017 and are tested on the five after. Average ${average}%.`}
      table={{
        columns: ['Arrival month', 'Canceled', 'Bookings'],
        rows: months.map((m) => [monthLabel(m.month, true), pct(m.rate, 1), count(m.bookings)])
      }}
    >
      <LineChart
        labels={months.map((m) => m.month)}
        series={[
          { label: 'canceled', color: 'var(--viz-accent)', values: months.map((m) => m.rate) }
        ]}
        height={240}
        yMax={40}
        yFormat={(v, tip) => (tip ? pct(v, 1) : `${v}%`)}
        xTicks={[0, 6, 12, 18, 24]}
        xFormat={(l, tip) => monthLabel(l, tip)}
        bands={[{ from: test, to: last, label: 'Test' }]}
        markers={[
          { index: low, label: '14.6%', dy: 18 },
          { index: last, label: '36.7%', anchor: 'end', dx: -8, dy: -10 }
        ]}
      />
    </Figure>
  )
}

export function LeadTimeChart() {
  return (
    <Figure
      title="The further ahead a booking is made, the likelier it is to cancel"
      subtitle="Share canceled, by lead time"
      table={{
        columns: ['Lead time', 'Canceled', 'Bookings'],
        rows: leadTime.map((d) => [d.label, pct(d.value), count(d.n)])
      }}
    >
      <BarChart
        data={leadTime.map((d) => ({ ...d, note: `n = ${count(d.n)}` }))}
        format={(v) => pct(v)}
        max={45}
        emphasis={(d) => d.value === 40}
        reference={{ value: average, label: `Average ${average}%` }}
      />
    </Figure>
  )
}

export function SegmentChart() {
  return (
    <Figure
      title="Online travel agencies cancel most often"
      subtitle="Share canceled, by market segment"
      table={{
        columns: ['Segment', 'Canceled', 'Bookings'],
        rows: segments.map((d) => [d.label, pct(d.value), count(d.n)])
      }}
    >
      <BarChart
        data={segments.map((d) => ({ ...d, note: `n = ${count(d.n)}` }))}
        format={(v) => pct(v)}
        max={40}
        emphasis={(d) => d.label === 'Online travel agency'}
        reference={{ value: average, label: `Average ${average}%` }}
      />
    </Figure>
  )
}

export function AccuracyChart() {
  return (
    <Figure
      title="Random forest accuracy on the test months, one change at a time"
      subtitle={`The rule marks always guessing “not canceled”: ${pct(baseline, 1)}`}
      table={{
        columns: ['Step', 'Accuracy'],
        rows: steps.map((d) => [d.label, pct(d.value, 1)])
      }}
    >
      <BarChart
        data={steps}
        format={(v) => pct(v, 1)}
        max={112}
        emphasis={(d) => d.label.startsWith('Final')}
        reference={{ value: baseline, label: 'Guessing' }}
      />
    </Figure>
  )
}

function Matrix({ model, note, caught, missed, falseAlarms, leftAlone }) {
  const canceled = caught + missed
  const cell = (value, label, kind) => (
    <div className={`hotel-cell hotel-cell-${kind}`}>
      <strong>{count(value)}</strong>
      <span>{label}</span>
    </div>
  )
  return (
    <div className="hotel-matrix">
      <p className="hotel-matrix-title">
        {model}
        <span>{note}</span>
      </p>
      <div className="hotel-matrix-grid">
        <span />
        <span className="hotel-matrix-col">Flagged</span>
        <span className="hotel-matrix-col">Not flagged</span>
        <span className="hotel-matrix-row">Canceled</span>
        {cell(caught, `caught (${pct((caught / canceled) * 100)})`, 'good')}
        {cell(missed, 'missed', 'bad')}
        <span className="hotel-matrix-row">Went ahead</span>
        {cell(falseAlarms, 'false alarms', 'bad')}
        {cell(leftAlone, 'correctly left alone', 'plain')}
      </div>
    </div>
  )
}

export function ConfusionChart() {
  return (
    <Figure
      title="What each model does with the 21,809 test bookings"
      subtitle="7,540 of them canceled"
      table={{
        columns: ['Model', 'Caught', 'Missed', 'False alarms', 'Correctly left alone'],
        rows: confusion.map((m) => [
          m.model,
          count(m.caught),
          count(m.missed),
          count(m.falseAlarms),
          count(m.leftAlone)
        ])
      }}
    >
      <div className="hotel-matrices">
        {confusion.map((m) => (
          <Matrix key={m.model} {...m} />
        ))}
      </div>
    </Figure>
  )
}

export function ImportanceChart() {
  return (
    <Figure
      title="What the random forest relies on"
      subtitle="Share of total importance, grouped by original feature"
      table={{
        columns: ['Feature', 'Share of importance'],
        rows: importance.map((d) => [d.label, pct(d.value, 1)])
      }}
    >
      <BarChart
        data={importance}
        format={(v) => pct(v, 1)}
        max={19}
        emphasis={(d) => d.label === 'Lead time'}
      />
    </Figure>
  )
}

export function OddsChart() {
  const data = odds.map((d) => ({ ...d, multiplier: d.value, value: Math.log2(d.value) }))
  return (
    <Figure
      title="How each booking detail changes the odds of canceling"
      subtitle="Logistic regression odds multipliers, the seven strongest each way (×1 = no effect, log scale)"
      legend={[
        { label: 'toward canceling', color: 'var(--viz-1)' },
        { label: 'away from canceling', color: 'var(--viz-2)' }
      ]}
      note="*A known quirk of this dataset: it covers about 1% of bookings, so no advice is built on it."
      table={{
        columns: ['Booking detail', 'Odds multiplier'],
        rows: odds.map((d) => [d.label, times(d.value)])
      }}
    >
      <DivergingBars
        data={data}
        domain={[-2, 4.5]}
        ticks={[-2, -1, 0, 1, 2, 3, 4]}
        format={(v) => times(2 ** v)}
      />
    </Figure>
  )
}

export function NetValueChart() {
  const labels = netValue.logistic.map((_, i) => i + 1)
  return (
    <Figure
      title="Net value over the five test months, by share of bookings flagged"
      subtitle="Base case: half of each caught booking's value is resold, and each false alarm costs half a booking"
      legend={[
        { label: 'Logistic regression', color: 'var(--viz-accent)', shape: 'line' },
        { label: 'Random forest', color: 'var(--viz-trend)', shape: 'line' }
      ]}
      note="Curves read from the report's chart, accurate to about €5k."
    >
      <LineChart
        labels={labels}
        series={[
          { label: 'Logistic regression', color: 'var(--viz-accent)', values: netValue.logistic },
          { label: 'Random forest', color: 'var(--viz-trend)', values: netValue.forest }
        ]}
        height={260}
        yMax={800}
        yFormat={(v) => (v === 0 ? '€0' : euros(v))}
        xTicks={[9, 19, 29, 39, 49, 59]}
        xFormat={(l, tip) => (tip ? `Riskiest ${l}% flagged` : `${l}%`)}
        markers={[{ index: 9, label: '€379k', anchor: 'end', dx: -8, dy: -10 }]}
      />
    </Figure>
  )
}

export function BreakEvenChart() {
  const [ref, width] = useWidth()
  const height = 280
  const pad = { top: 12, right: 16, bottom: 44, left: 76 }
  const w = width - pad.left - pad.right
  const h = height - pad.top - pad.bottom
  const maxCost = 1500
  const x = (r) => pad.left + r * w
  const y = (c) => pad.top + h - (c / maxCost) * h
  const { slope, intercept, placeholder, paysOff } = breakEven
  // Resell rate at which the break-even cost reaches each edge of the map.
  const r0 = intercept / slope
  const rTop = (maxCost + intercept) / slope
  const loses = `${x(0)},${y(0)} ${x(r0)},${y(0)} ${x(rTop)},${y(maxCost)} ${x(0)},${y(maxCost)}`
  const pays = `${x(r0)},${y(0)} ${x(1)},${y(0)} ${x(1)},${y(maxCost)} ${x(rTop)},${y(maxCost)}`
  const narrow = width < 420

  return (
    <Figure
      title="Where acting on the riskiest 10% pays off"
      subtitle="Resell rate against the cost of relocating a guest, with the break-even line"
    >
      <div ref={ref} className="viz-svg">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Break-even map. The policy pays off in ${paysOff}% of combinations, including the placeholder assumptions of ${placeholder.resell * 100}% resold and €${placeholder.cost} per relocation.`}
        >
          <polygon points={loses} className="hotel-loses" />
          <polygon points={pays} className="hotel-pays" />
          {[0, 500, 1000, 1500].map((c) => (
            <text key={c} x={pad.left - 8} y={y(c)} dy="0.32em" textAnchor="end" className="viz-axis-text">
              €{count(c)}
            </text>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <text
              key={r}
              x={x(r)}
              y={pad.top + h + 18}
              textAnchor={r === 0 ? 'start' : r === 1 ? 'end' : 'middle'}
              className="viz-axis-text"
            >
              {r * 100}%
            </text>
          ))}
          <text x={pad.left + w / 2} y={height - 4} textAnchor="middle" className="viz-axis-title">
            Share of caught cancellations whose room is resold
          </text>
          <text
            transform={`translate(14 ${pad.top + h / 2}) rotate(-90)`}
            textAnchor="middle"
            className="viz-axis-title"
          >
            Cost per relocated guest
          </text>
          <line x1={x(r0)} y1={y(0)} x2={x(rTop)} y2={y(maxCost)} className="hotel-break-even" />
          <text x={x(rTop) + 8} y={y(maxCost) + 16} className="viz-annotation">
            Break-even
          </text>
          <text x={x(0) + 12} y={y(maxCost) + 22} className="hotel-region-label hotel-loses-label">
            Loses money
          </text>
          <text x={x(1) - 12} y={y(0) - 14} textAnchor="end" className="hotel-region-label hotel-pays-label">
            {narrow ? `Pays off (${paysOff}%)` : `Pays off (${paysOff}% of this map)`}
          </text>
          <circle cx={x(placeholder.resell)} cy={y(placeholder.cost)} r={5} className="hotel-point" />
          <text
            x={x(placeholder.resell) - 10}
            y={y(placeholder.cost) - 10}
            textAnchor="end"
            className="viz-annotation"
          >
            {narrow ? 'Our assumptions' : 'Our placeholder assumptions'}
          </text>
        </svg>
      </div>
    </Figure>
  )
}
