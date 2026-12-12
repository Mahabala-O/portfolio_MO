import {
  BarChart,
  DivergingBars,
  DotPlot,
  Figure,
  LineChart,
  StackedBars,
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
  steps,
  notice,
  timingRule,
  monthlyNet,
  calibration,
  portugal,
  agents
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

// ---- Follow-up analyses -------------------------------------------------

const NOTICE_SERIES = [
  { key: 'late', label: 'Within 30 days', color: 'var(--viz-2)', ink: 'var(--viz-2-ink)' },
  { key: 'mid', label: '31 to 90 days', color: 'var(--viz-gray)', ink: 'var(--viz-gray-ink)' },
  { key: 'early', label: 'More than 90 days', color: 'var(--viz-1)', ink: 'var(--viz-1-ink)' }
]

export function NoticeChart() {
  return (
    <Figure
      title="Flagged bookings tend to cancel months ahead"
      subtitle="Share of cancellations by how long before arrival they came, test months"
      legend={NOTICE_SERIES}
      table={{
        columns: ['Group', ...NOTICE_SERIES.map((s) => s.label)],
        rows: notice.map((d) => [d.label, ...NOTICE_SERIES.map((s) => pct(d[s.key], 1))])
      }}
      note="Within 30 days includes 170 no-shows and 138 same-day cancellations across all test cancellations."
    >
      <StackedBars
        data={notice}
        series={NOTICE_SERIES}
        tip={(d, s) => ({ title: d.label, rows: [{ label: s.label, value: pct(d[s.key], 1), color: s.color }] })}
      />
    </Figure>
  )
}

const thousands = (v) => (v < 0 ? `−€${Math.abs(v)}k` : `€${v}k`)

export function TimingChart() {
  return (
    <Figure
      title="If only late cancellations count, the plan loses money"
      subtitle="Net value of flagging the riskiest 10%, when resale is credited only for cancellations within the given window"
      table={{
        columns: ['Resale credited for', 'Net value'],
        rows: timingRule.map((d) => [d.label, thousands(d.value)])
      }}
      note="Same base case as above: half of each freed booking recovered, half of a booking per false alarm. False alarms cost €184k in every row."
    >
      <DivergingBars
        data={timingRule}
        domain={[-200, 400]}
        ticks={[-200, 0, 200, 400]}
        format={thousands}
      />
    </Figure>
  )
}

export function MonthlyNetChart() {
  return (
    <Figure
      title="Most of the value comes in July and August"
      subtitle="Base-case net value by test month, with the 90% range from resampling bookings"
      table={{
        columns: ['Month', 'Net value', '90% range', 'Bookings flagged'],
        rows: monthlyNet.map((d) => [
          d.label,
          thousands(d.value),
          `${thousands(d.low)} to ${thousands(d.high)}`,
          pct(d.flagged, 1)
        ])
      }}
    >
      <BarChart
        data={monthlyNet.map((d) => ({ ...d, note: `${pct(d.flagged, 1)} flagged` }))}
        format={thousands}
        max={136}
        emphasis={(d) => d.value > 100}
        tip={(d) => ({
          title: `${d.label} 2017`,
          rows: [
            { label: 'Net value', value: thousands(d.value) },
            { label: '90% range', value: `${thousands(d.low)} to ${thousands(d.high)}` },
            { label: 'Bookings flagged', value: pct(d.flagged, 1) }
          ]
        })}
      />
    </Figure>
  )
}

const CAL_SERIES = [
  { key: 'raw', label: 'Raw score says', color: 'var(--viz-trend)' },
  { key: 'actual', label: 'Actually canceled', color: 'var(--viz-accent)' }
]

export function CalibrationChart() {
  return (
    <Figure
      title="The raw score overstates the chance of canceling"
      subtitle="Logistic regression's average score against the share that canceled, by tenth of risk"
      legend={CAL_SERIES.map((s) => ({ ...s, shape: 'dot' }))}
      table={{
        columns: ['Tenth of risk', 'Raw score', 'Calibrated score', 'Actually canceled'],
        rows: calibration.map((d) => [d.label, pct(d.raw, 1), pct(d.calibrated, 1), pct(d.actual, 1)])
      }}
    >
      <DotPlot
        data={calibration}
        series={CAL_SERIES}
        domain={[0, 100]}
        ticks={[0, 25, 50, 75, 100]}
        format={(v) => pct(v)}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'Raw score', value: pct(d.raw, 1) },
            { label: 'Calibrated', value: pct(d.calibrated, 1) },
            { label: 'Canceled', value: pct(d.actual, 1) }
          ]
        })}
      />
    </Figure>
  )
}

const PRT_SERIES = [
  { key: 'withoutCountry', label: 'Model without country', color: 'var(--viz-trend)' },
  { key: 'withCountry', label: 'Model as built', color: 'var(--viz-2)' }
]

export function PortugalChart() {
  return (
    <Figure
      title="Half the false alarms land on guests from Portugal"
      subtitle="Guests from Portugal: 21.9% of test bookings. Their share of the riskiest-10% list and of its false alarms."
      legend={PRT_SERIES.map((s) => ({ ...s, shape: 'dot' }))}
      table={{
        columns: ['Measure', 'Model as built', 'Model without country'],
        rows: portugal.map((d) => [d.label, pct(d.withCountry, 1), pct(d.withoutCountry, 1)])
      }}
    >
      <DotPlot
        data={portugal}
        series={PRT_SERIES}
        domain={[0, 60]}
        ticks={[0, 20, 40, 60]}
        format={(v) => pct(v)}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'Model as built', value: pct(d.withCountry, 1) },
            { label: 'Without country', value: pct(d.withoutCountry, 1) }
          ]
        })}
      />
    </Figure>
  )
}

export function AgentChart() {
  return (
    <Figure
      title="Two booking agents hold three quarters of the canceled value"
      subtitle="Share of canceled value, test months. Agent IDs are anonymized in the public data."
      table={{
        columns: ['Agent', 'Share of canceled value', 'Share of flags'],
        rows: agents.map((d) => [d.note ? `${d.label} (${d.note})` : d.label, pct(d.value, 1), pct(d.flags, 1)])
      }}
    >
      <BarChart
        data={agents}
        format={(v) => pct(v, 1)}
        max={50}
        emphasis={(d) => d.value > 30}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'Canceled value', value: pct(d.value, 1) },
            { label: 'Flags', value: pct(d.flags, 1) }
          ]
        })}
      />
    </Figure>
  )
}
