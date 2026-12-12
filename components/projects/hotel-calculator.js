import { useId, useState } from 'react'
import { flagShares, testMonths } from '../../lib/data/hotel'

// Savings calculator from the project notebook, rebuilt for the page.
// A manager enters their own hotel's numbers; the model side (how many flags
// really cancel, and how valuable those bookings are) comes from logistic
// regression on the five test months.

const avgBooking = testMonths.booked / testMonths.bookings
const canceledShareOfValue = testMonths.canceled / testMonths.booked

const DEFAULTS = {
  bookings: Math.round(testMonths.bookings / testMonths.months),
  value: Math.round(avgBooking),
  share: 10,
  resell: 60,
  price: 85,
  relocShare: 50,
  relocCost: 400,
  flagCost: 5
}

const eur = (v) => {
  const sign = v < 0 ? '−' : ''
  return `${sign}€${Math.round(Math.abs(v)).toLocaleString('en-US')}`
}
const whole = (v) => Math.round(v).toLocaleString('en-US')

export function calculate(input) {
  const row = flagShares.find((r) => r.share === input.share)
  const p = row.precision / 100
  // Flagged cancellations are bigger than the average booking.
  const valueRatio =
    ((row.valueCaught / 100) * testMonths.canceled) /
    (p * (row.share / 100) * testMonths.bookings) /
    avgBooking
  const flaggedCancelValue = input.value * valueRatio

  const flags = input.bookings * (row.share / 100)
  const caught = flags * p
  const falseAlarms = flags - caught
  const relocated = falseAlarms * (input.relocShare / 100)

  const recovered = caught * flaggedCancelValue * (input.resell / 100) * (input.price / 100)
  const relocation = relocated * input.relocCost
  const acting = flags * input.flagCost
  const net = recovered - relocation - acting

  const perResold = caught * flaggedCancelValue * (input.price / 100)
  const breakEvenResell = perResold > 0 ? (relocation + acting) / perResold : Infinity
  const breakEvenReloc =
    falseAlarms * (input.relocShare / 100) > 0
      ? (recovered - acting) / (falseAlarms * (input.relocShare / 100))
      : Infinity
  const lostToday = input.bookings * input.value * canceledShareOfValue

  return {
    precision: row.precision,
    flags,
    caught,
    falseAlarms,
    relocated,
    recovered,
    relocation,
    acting,
    net,
    breakEvenResell,
    breakEvenReloc,
    lostToday
  }
}

function Field({ label, hint, unit, prefix, value, onChange, min = 0, max, step = 1 }) {
  const id = useId()
  return (
    <div className="calc-field">
      <label htmlFor={id}>{label}</label>
      <div className="calc-input">
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            const v = e.target.value === '' ? '' : Number(e.target.value)
            onChange(v)
          }}
        />
        {unit && <span aria-hidden="true">{unit}</span>}
      </div>
      {hint && (
        <span id={`${id}-hint`} className="calc-hint">
          {hint}
        </span>
      )}
    </div>
  )
}

export function SavingsCalculator() {
  const [input, setInput] = useState(DEFAULTS)
  const set = (key) => (v) => setInput((s) => ({ ...s, [key]: v }))
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0))
  const safe = {
    ...input,
    bookings: clamp(input.bookings, 0, 1e7),
    value: clamp(input.value, 0, 1e6),
    resell: clamp(input.resell, 0, 100),
    price: clamp(input.price, 0, 200),
    relocShare: clamp(input.relocShare, 0, 100),
    relocCost: clamp(input.relocCost, 0, 1e5),
    flagCost: clamp(input.flagCost, 0, 1e4)
  }
  const r = calculate(safe)
  const isDefault = Object.keys(DEFAULTS).every((k) => input[k] === DEFAULTS[k])
  const biggest = Math.max(r.recovered, r.relocation, r.acting, 1)
  const parts = [
    { label: 'Revenue recovered from resold rooms', value: r.recovered, kind: 'gain' },
    { label: 'Relocating guests after false alarms', value: -r.relocation, kind: 'loss' },
    { label: 'Acting on flags (calls, staff time)', value: -r.acting, kind: 'loss' }
  ]

  return (
    <section className="calc" aria-labelledby="calc-title">
      <div className="calc-head">
        <h3 id="calc-title">Savings calculator</h3>
        <p>
          Enter your own hotel's numbers. How many flags really cancel comes from the logistic
          regression model on the five test months; everything else is yours.
        </p>
      </div>

      <form className="calc-form" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>Your hotel</legend>
          <Field label="Bookings per month" value={input.bookings} onChange={set('bookings')} step={10} />
          <Field
            label="Average booking value"
            hint="Nightly rate × nights"
            prefix="€"
            value={input.value}
            onChange={set('value')}
            step={10}
          />
        </fieldset>

        <fieldset>
          <legend>Bookings to flag</legend>
          <div className="calc-seg" role="group" aria-label="Share of bookings to flag, riskiest first">
            {flagShares.map((row) => (
              <button
                key={row.share}
                type="button"
                aria-pressed={input.share === row.share}
                onClick={() => set('share')(row.share)}
              >
                Riskiest {row.share}%
              </button>
            ))}
          </div>
          <p className="calc-hint">{r.precision}% of these flags really cancel.</p>
        </fieldset>

        <fieldset>
          <legend>When a flagged guest cancels</legend>
          <Field label="Freed rooms you resell" unit="%" value={input.resell} onChange={set('resell')} max={100} />
          <Field
            label="Resale price"
            hint="As a share of the original price"
            unit="%"
            value={input.price}
            onChange={set('price')}
            max={200}
          />
        </fieldset>

        <fieldset>
          <legend>When a flagged guest arrives</legend>
          <Field
            label="False alarms that leave you short of a room"
            unit="%"
            value={input.relocShare}
            onChange={set('relocShare')}
            max={100}
          />
          <Field
            label="Cost of relocating a guest"
            hint="Other hotel, transport, compensation"
            prefix="€"
            value={input.relocCost}
            onChange={set('relocCost')}
            step={25}
          />
          <Field label="Cost of acting on a flag" prefix="€" value={input.flagCost} onChange={set('flagCost')} />
        </fieldset>
      </form>

      <div className="calc-results" aria-live="polite">
        <dl className="calc-headline">
          <div>
            <dt>Net per month</dt>
            <dd className={r.net < 0 ? 'calc-neg' : undefined}>{eur(r.net)}</dd>
          </div>
          <div>
            <dt>Net per year</dt>
            <dd className={r.net < 0 ? 'calc-neg' : undefined}>{eur(r.net * 12)}</dd>
          </div>
          <div>
            <dt>Lost to cancellations today</dt>
            <dd>{eur(r.lostToday)}</dd>
            <dd className="calc-sub">a month, before any resale</dd>
          </div>
        </dl>

        <ul className="calc-parts">
          {parts.map((p) => (
            <li key={p.label}>
              <span className="calc-part-label">{p.label}</span>
              <span className="calc-part-track" aria-hidden="true">
                <span
                  className={`calc-part-bar calc-${p.kind}`}
                  style={{ width: `${(Math.abs(p.value) / biggest) * 100}%` }}
                />
              </span>
              <span className="calc-part-value">{p.value > 0 ? `+${eur(p.value)}` : eur(p.value)}</span>
            </li>
          ))}
        </ul>

        <p className="calc-ops">
          Each month: {whole(r.flags)} bookings flagged, {whole(r.caught)} of them cancel, and about{' '}
          {whole(r.relocated)} guests need relocating.
        </p>

        <p className="calc-breakeven">
          {Number.isFinite(r.breakEvenResell) && r.breakEvenResell <= 1
            ? `Holding the rest fixed, this pays off once you resell about ${Math.round(
                r.breakEvenResell * 100
              )}% of freed rooms or more`
            : 'Holding the rest fixed, this loses money even if every freed room is resold'}
          {Number.isFinite(r.breakEvenReloc) && r.breakEvenReloc > 0
            ? `, or relocating a guest costs under ${eur(r.breakEvenReloc)}.`
            : '.'}
        </p>

        {!isDefault && (
          <button type="button" className="calc-reset" onClick={() => setInput(DEFAULTS)}>
            Reset to the example numbers
          </button>
        )}
      </div>
    </section>
  )
}
