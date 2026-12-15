import {
  COLORS,
  CURVE_BUCKETS,
  TYPES,
  colorPips,
  isLand,
  landOdds,
  manaCurve,
  typeBreakdown,
  type DeckCard,
} from '../lib/stats'

export function ManaCurve({ deck }: { deck: DeckCard[] }) {
  const { creatures, spells, averageCmc } = manaCurve(deck)
  const max = Math.max(1, ...creatures.map((c, i) => c + spells[i]))

  return (
    <section className="panel">
      <header>
        <h2>Mana curve</h2>
        <span className="muted">Avg mana value {averageCmc.toFixed(2)}</span>
      </header>
      <div className="curve">
        {CURVE_BUCKETS.map((label, i) => {
          const total = creatures[i] + spells[i]
          return (
            <div className="curve-col" key={label}>
              <span className="curve-count">{total || ''}</span>
              <div className="curve-bar" style={{ height: `${(total / max) * 100}%` }}>
                <div className="seg spells" style={{ flex: spells[i] }} />
                <div className="seg creatures" style={{ flex: creatures[i] }} />
              </div>
              <span className="curve-label">{label}</span>
            </div>
          )
        })}
      </div>
      <div className="legend">
        <span><i className="creatures" /> Creatures</span>
        <span><i className="spells" /> Other spells</span>
      </div>
    </section>
  )
}

export function ColorBreakdown({ deck }: { deck: DeckCard[] }) {
  const pips = colorPips(deck)
  const total = Object.values(pips).reduce((a, b) => a + b, 0)

  return (
    <section className="panel">
      <header>
        <h2>Colors</h2>
        <span className="muted">Colored mana symbols in costs</span>
      </header>
      {total === 0 ? (
        <p className="muted">Colorless deck.</p>
      ) : (
        <>
          <div className="color-bar">
            {COLORS.filter((c) => pips[c.key]).map((c) => (
              <div key={c.key} style={{ flex: pips[c.key], background: c.hex }} />
            ))}
          </div>
          <ul className="rows">
            {COLORS.filter((c) => pips[c.key]).map((c) => (
              <li key={c.key}>
                <span><i className="dot" style={{ background: c.hex }} />{c.label}</span>
                <span>{pips[c.key]} <span className="muted">({Math.round((pips[c.key] / total) * 100)}%)</span></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export function TypeBreakdown({ deck }: { deck: DeckCard[] }) {
  const types = typeBreakdown(deck)
  const order = [...TYPES, 'Other'].filter((t) => types[t])

  return (
    <section className="panel">
      <header>
        <h2>Card types</h2>
      </header>
      <ul className="rows">
        {order.map((t) => (
          <li key={t}>
            <span>{t}</span>
            <span>{types[t]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function LandOdds({ deck }: { deck: DeckCard[] }) {
  const size = deck.reduce((n, d) => n + d.count, 0)
  const lands = deck.filter((d) => isLand(d.card)).reduce((n, d) => n + d.count, 0)
  if (size < 7) return null

  const odds = landOdds(size, lands)
  const keepable = odds.slice(2, 5).reduce((a, b) => a + b, 0)
  const max = Math.max(...odds)

  return (
    <section className="panel">
      <header>
        <h2>Lands in opening hand</h2>
        <span className="muted">{lands} lands in {size} cards</span>
      </header>
      <ul className="odds">
        {odds.map((p, k) => (
          <li key={k} className={k >= 2 && k <= 4 ? 'good' : ''}>
            <span className="odds-k">{k}</span>
            <div className="odds-track">
              <div className="odds-fill" style={{ width: `${(p / max) * 100}%` }} />
            </div>
            <span className="odds-p">{(p * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
      <p className="muted">
        Chance of 2–4 lands: <strong>{(keepable * 100).toFixed(1)}%</strong>
      </p>
    </section>
  )
}
