import { useState } from 'react'
import { BarChart, Figure, IntervalPlot, LineChart, StackedBars, StatRow } from '../charts'
import {
  effects,
  factGains,
  milesCurves,
  models,
  noEffect,
  rangeGroups,
  yardsticks
} from '../../lib/data/glws'

const count = (n) => n.toLocaleString('en-US')
const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '')
const signedPct = (v) => `${sign(v)}${Math.abs(v)}%`
const points = (v) => `${sign(v)}${Math.abs(v).toFixed(1)}`

export function GlwsStats() {
  return (
    <StatRow
      items={[
        { label: 'Cars tracked', value: '160', detail: 'about 5,000 auction sales since 1992' },
        { label: 'Typical miss', value: '13%', detail: 'on 1,254 test sales' },
        { label: 'Sold inside the range', value: '77 in 100', detail: 'the aim was 80' },
        { label: 'Other models tested', value: '16', detail: 'none clearly beat the one on the site' }
      ]}
    />
  )
}

export function ModelChart() {
  const asRow = (d) => ({ ...d, value: d.gap, text: 'zero' })
  const cell = (d) => (d.low == null ? 'Reference' : `${points(d.gap)} (${points(d.low)} to ${points(d.high)})`)
  return (
    <Figure
      title="How each model compared with the first one"
      subtitle="Gap in typical miss against the first model, in points, with 95% intervals. Left of zero is closer. 522 later sales."
      note="Solid dot: the interval leaves zero out. Hollow: too close to call on this measure. Each row is judged alone. Judged as 16 comparisons, only the forest from scratch is still clearly worse."
      table={{
        columns: ['Model', 'Gap, points (95%)', 'Typical miss', 'On earlier sales'],
        rows: [...models, ...yardsticks].map((d) => [
          d.label,
          cell(d),
          `${d.miss.toFixed(1)}%`,
          d.earlier ? `${d.earlier.toFixed(1)}%` : 'Not tested'
        ])
      }}
    >
      <IntervalPlot
        groups={[
          { label: 'Models', rows: models.map(asRow) },
          { label: 'Simple yardsticks', color: 'var(--viz-2)', rows: yardsticks.map(asRow) }
        ]}
        domain={[-2, 11]}
        ticks={[-2, 0, 2, 4, 6, 8, 10]}
        format={points}
        axisFormat={(v) => `${sign(v)}${Math.abs(v)}`}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'typical miss', value: `${d.miss.toFixed(1)}%` },
            ...(d.low == null ? [] : [{ label: 'points, 95% interval', value: `${points(d.low)} to ${points(d.high)}` }])
          ]
        })}
      />
    </Figure>
  )
}

export function FactsChart() {
  return (
    <Figure
      title="Half the gain was missing miles. The rest was everything else on the page"
      subtitle="Points off the average miss, each group added on top of the one above. 14.1% before, 12.5% after, on 1,528 later sales whose page was read."
      legend={[
        { label: 'A gap in the records, now filled', color: 'var(--viz-gray)' },
        { label: 'New facts', color: 'var(--viz-accent)' }
      ]}
      note="The new facts together: 0.8 points, 95% interval 0.6 to 1.0. Some effect sizes from the test period were seen before the settings of two of the three models were locked. No test sale had been scored by then."
      table={{
        columns: ['Facts added, in order', 'Points closer'],
        rows: factGains.map((d) => [d.label, d.value.toFixed(2)])
      }}
    >
      <BarChart data={factGains} format={(v) => v.toFixed(2)} emphasis={(d) => d.kind === 'fact'} />
    </Figure>
  )
}

export function EffectsChart() {
  const withN = (d) => ({ ...d, note: `${count(d.n)} sales` })
  return (
    <Figure
      title="Eight facts that stood out, and three that didn’t"
      subtitle="Price against the same kind of car without it, with 95% intervals, after miles, sale date, year, gearbox, version and the other facts"
      note="The first eight hold up when all 1,633 effects tested are corrected for together. Measured before the clean-up described below: nearly all of the 60 accident cars, and some with damage listed, are among the results that didn’t belong. The sticker row rests on 132 sales above the usual total, 42 of them by 10% or more."
      table={{
        columns: ['Fact', 'Effect', '95% interval', 'Sales'],
        rows: [...effects, ...noEffect].map((d) => [
          d.label,
          signedPct(d.value),
          `${signedPct(d.low)} to ${signedPct(d.high)}`,
          count(d.n)
        ])
      }}
    >
      <IntervalPlot
        groups={[
          { label: 'Held up on the strictest test', rows: effects.map(withN) },
          { label: 'No clear effect', color: 'var(--muted)', rows: noEffect.map(withN) }
        ]}
        domain={[-12, 16]}
        ticks={[-10, -5, 0, 5, 10, 15]}
        format={signedPct}
        axisFormat={(v) => (v % 10 ? '' : signedPct(v))}
        tip={(d) => ({
          title: d.label,
          rows: [{ label: '95% interval', value: `${signedPct(d.low)} to ${signedPct(d.high)}` }]
        })}
      />
    </Figure>
  )
}

const LINES = ['var(--viz-2)', 'var(--viz-1)', 'var(--muted)']
const START = 1000
const STEP = 1000
const NOW = 19 // 20,000 miles

export function MilesExplorer() {
  const [at, setAt] = useState(NOW)
  const miles = START + at * STEP
  const labels = milesCurves[0].values.map((_, i) => START + i * STEP)
  return (
    <Figure
      title="The same miles take more off a Miata than a new 911"
      subtitle="What the live tool answers at each mileage, against the same car at 10,000 miles"
      note="December 2026 release. The small steps are rounding. The model only draws smooth curves, so a sudden drop wouldn’t show."
      table={{
        columns: ['Miles', ...milesCurves.map((c) => c.label)],
        rows: [0, 2, 4, 9, 14, 19, 29, 39].map((i) => [
          count(labels[i]),
          ...milesCurves.map((c) => signedPct(c.values[i]))
        ])
      }}
    >
      <LineChart
        labels={labels}
        series={milesCurves.map((c, i) => ({ label: c.label, color: LINES[i], values: c.values }))}
        height={240}
        yMin={-40}
        yMax={50}
        yFormat={signedPct}
        xTicks={[9, 19, 29]}
        xFormat={(l) => `${count(l)}`}
        cursor={at}
      />
      <div className="glws-miles">
        <input
          id="glws-miles"
          type="range"
          min={START}
          max={40000}
          step={STEP}
          value={miles}
          aria-valuetext={`${count(miles)} miles. ${milesCurves.map((c) => `${c.label} ${signedPct(c.values[at])}`).join(', ')}`}
          onChange={(e) => setAt((Number(e.target.value) - START) / STEP)}
        />
        <label htmlFor="glws-miles">
          <span>Drag the miles</span>
          <output aria-live="off">{count(miles)} miles</output>
        </label>
        <ul>
          {milesCurves.map((c, i) => (
            <li key={c.label} style={{ borderColor: LINES[i] }}>
              <strong>{signedPct(c.values[at])}</strong>
              <span>{c.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Figure>
  )
}

const LANDED = [
  { key: 'below', label: 'Sold below it', color: 'var(--viz-2)', ink: 'var(--viz-2-ink)' },
  { key: 'inside', label: 'Inside the range', color: 'var(--viz-gray)', ink: 'var(--viz-gray-ink)' },
  { key: 'above', label: 'Sold above it', color: 'var(--viz-1)', ink: 'var(--viz-1-ink)' }
]

export function RangeChart() {
  return (
    <Figure
      title="77 in 100 sold inside the range. At $1 million it runs low"
      subtitle="Where test sales landed against the range on the site, October 2025 to September 2026. $1 million is the price shown. Under each name: test sales and typical miss."
      legend={LANDED}
      note="A sale can be in more than one group."
      table={{
        columns: ['Group', 'Below', 'Inside', 'Above', 'Typical miss', 'Sales'],
        rows: rangeGroups.map((d) => [d.label, `${d.below}%`, `${d.inside}%`, `${d.above}%`, `${d.miss}%`, count(d.n)])
      }}
    >
      <StackedBars
        data={rangeGroups.map((d) => ({ ...d, caption: `${count(d.n)} sales, ${d.miss}% miss` }))}
        series={LANDED}
        tip={(d, s, share) => ({ title: d.label, rows: [{ label: s.label.toLowerCase(), value: `${Math.round(share)}%`, color: s.color }] })}
      />
    </Figure>
  )
}
