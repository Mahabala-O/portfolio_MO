import { useState } from 'react'
import { BarChart, Figure, IntervalPlot, LineChart, StackedBars, StatRow } from '../charts'
import {
  collectingRound,
  dataTests,
  effects,
  milesCurves,
  modelTests,
  noEffect,
  rangeGroups
} from '../../lib/data/glws'

const count = (n) => n.toLocaleString('en-US')
const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '')
const signedPct = (v) => `${sign(v)}${Math.abs(v)}%`
const points = (v) => `${sign(Number(v.toFixed(1)))}${Math.abs(v).toFixed(1)}`

export function GlwsStats() {
  return (
    <StatRow
      items={[
        { label: 'Cars it can price', value: '147 of 160', detail: 'the rest have too few recent sales' },
        { label: 'Typical miss', value: '13%', detail: 'on 1,254 test sales' },
        { label: 'Within 20% of the price', value: '69 in 100', detail: 'same test sales' },
        { label: 'Sold inside the range', value: '77 in 100', detail: 'the aim was 80' }
      ]}
    />
  )
}

export function RoundChart() {
  return (
    <Figure
      title="In one round, 1,365 pages became 738 sales"
      subtitle="Sale pages left after each check, for 17 everyday enthusiast cars, December 2026"
      note="Most of the loss came first: 411 pages were for the wrong car, a modified car or a car sold incomplete."
      table={{
        columns: ['Check', 'Pages or sales left', 'Share of pages found'],
        rows: collectingRound.map((d) => [d.label, count(d.value), `${Math.round((100 * d.value) / collectingRound[0].value)}%`])
      }}
    >
      <BarChart data={collectingRound} max={1500} format={count} emphasis={(d) => d.last} />
    </Figure>
  )
}

export function DataGainChart() {
  const asRow = (d) => ({ ...d, value: d.gap })
  const cells = (d, name = d.label) => [
    name,
    `${points(d.gap)} (${points(d.low)} to ${points(d.high)})`,
    `${d.average.toFixed(1)}%`,
    `${d.latest.toFixed(1)}%`
  ]
  return (
    <Figure
      title="More facts cut the average miss further than any other model did"
      subtitle="Change in average miss against the first model, in points, with 95% intervals. Left of zero is closer. 2,134 test sales, July 2025 to December 2026."
      note="Hollow dot: too close to call. Five of the 16 are drawn, from the closest to the furthest off, and the table has them all. The best was picked after seeing these results, which favors the models. It was never tested with the added facts. With the same facts, a detailed linear model did about as well as the first model (see the table)."
      table={{
        columns: ['Version', 'Average miss against the first model, points (95%)', 'Average miss', 'Typical miss, latest 522 sales'],
        rows: [
          ['First model', 'Reference', '15.4%', '11.1%'],
          ...dataTests.map((d) => cells(d, d.full)),
          ...modelTests.map((d) => cells(d))
        ]
      }}
    >
      <IntervalPlot
        groups={[
          { label: 'Given more facts about each car', rows: dataTests.filter((d) => d.shown).map(asRow) },
          { label: 'Other models, without those facts', color: 'var(--viz-2)', rows: modelTests.filter((d) => d.shown).map(asRow) }
        ]}
        domain={[-2, 3.5]}
        ticks={[-2, -1, 0, 1, 2, 3]}
        format={points}
        axisFormat={(v) => `${sign(v)}${Math.abs(v)}`}
        tip={(d) => ({
          title: d.label,
          rows: [
            { label: 'points, 95% interval', value: `${points(d.low)} to ${points(d.high)}` },
            { label: 'average miss', value: `${d.average.toFixed(1)}%` }
          ]
        })}
      />
    </Figure>
  )
}

export function EffectsChart() {
  const withN = (d) => ({ ...d, note: `${count(d.n)} sales` })
  return (
    <Figure
      title="One owner, service records and rare colors showed no clear effect"
      subtitle="Price against the same kind of car without it, after miles, date, year, gearbox, version and the other facts, with 95% intervals"
      note="The first eight hold up when all 1,633 effects tested are corrected for together. Measured before the last clean-up: nearly all of the 60 accident cars, and some with damage listed, have since been set aside."
      table={{
        columns: ['Fact', 'Effect', '95% interval', 'Sales'],
        rows: [...effects, ...noEffect].map((d) => [
          d.detail ? `${d.label} (${d.detail})` : d.label,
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
      note="December 2026 release. The model only draws smooth curves, so a sudden drop wouldn’t show."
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
      subtitle="Where test sales landed, October 2025 to September 2026. $1 million is the price shown."
      legend={LANDED}
      note="Under each name: test sales and typical miss. A sale can be in more than one group."
      table={{
        columns: ['Group', 'Below', 'Inside', 'Above', 'Miss', 'Sales'],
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
