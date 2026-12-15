import { useMemo, useState } from 'react'
import type { Card } from '../lib/scryfall'
import { simulateMulligans, type MulliganResult } from '../lib/mulligan'
import type { DeckCard } from '../lib/stats'

const RUNS = 10_000

export function MulliganSim({ deck }: { deck: DeckCard[] }) {
  const library = useMemo(
    () => deck.flatMap(({ card, count }) => Array<Card>(count).fill(card)),
    [deck],
  )
  const [result, setResult] = useState<MulliganResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ms, setMs] = useState(0)

  function run() {
    setError(null)
    try {
      const start = performance.now()
      setResult(simulateMulligans(library, RUNS))
      setMs(performance.now() - start)
    } catch (err) {
      setResult(null)
      setError((err as Error).message)
    }
  }

  // Show 7 down to 4, and lump anything smaller together.
  const rows = result
    ? [7, 6, 5, 4].map((size) => ({
        label: size === 4 ? '4 or fewer' : `${size} cards`,
        count: size === 4 ? result.keptAt.slice(0, 5).reduce((a, b) => a + b, 0) : result.keptAt[size],
      }))
    : []
  const tracked = rows.reduce((n, r) => n + r.count, 0)

  return (
    <section className="panel">
      <header>
        <h2>Mulligan simulator</h2>
        <button onClick={run}>Run {RUNS.toLocaleString()} hands</button>
      </header>

      {error && (
        <div className="todo">
          <strong>Your turn:</strong> {error}.
          <br />
          Open <code>src/lib/mulligan.ts</code> to write it.
        </div>
      )}

      {result && (
        <>
          <ul className="odds">
            {rows.map((r) => {
              const pct = result.runs ? r.count / result.runs : 0
              return (
                <li key={r.label} className="wide-label">
                  <span>{r.label}</span>
                  <div className="odds-track">
                    <div className="odds-fill" style={{ width: `${pct * 100}%` }} />
                  </div>
                  <span className="odds-p">{(pct * 100).toFixed(1)}%</span>
                </li>
              )
            })}
          </ul>
          <p className="muted">
            {tracked === result.runs
              ? `Finished in ${ms.toFixed(0)} ms.`
              : `Heads up: ${tracked.toLocaleString()} of ${result.runs.toLocaleString()} runs were recorded. Check that every run adds one to keptAt.`}
          </p>
        </>
      )}

      {!result && !error && (
        <p className="muted">Shuffles and deals thousands of hands to see how often you keep 7.</p>
      )}
    </section>
  )
}
