import { useState } from 'react'
import { ColorBreakdown, LandOdds, ManaCurve, TypeBreakdown } from './components/Charts'
import { MulliganSim } from './components/MulliganSim'
import { SampleHand } from './components/SampleHand'
import { parseDeck } from './lib/parseDeck'
import { fetchCards } from './lib/scryfall'
import type { DeckCard } from './lib/stats'

const EXAMPLE = `Deck
4 Monastery Swiftspear
4 Goblin Guide
4 Eidolon of the Great Revel
4 Lightning Bolt
4 Rift Bolt
4 Lava Spike
4 Skewer the Critics
4 Boros Charm
4 Lightning Helix
4 Searing Blaze
2 Skullcrack
4 Sacred Foundry
4 Inspiring Vantage
9 Mountain
1 Plains

Sideboard
3 Path to Exile
2 Rest in Peace`

export default function App() {
  const [text, setText] = useState(EXAMPLE)
  const [deck, setDeck] = useState<DeckCard[]>([])
  const [loading, setLoading] = useState(false)
  const [problems, setProblems] = useState<string[]>([])

  async function analyze() {
    setLoading(true)
    setProblems([])
    try {
      const { entries, errors } = parseDeck(text)
      // Only the main deck (and commander) goes into the stats and sample hands.
      const main = entries.filter((e) => e.section !== 'sideboard')
      const { cards, notFound } = await fetchCards(main.map((e) => e.name))

      setDeck(
        main.flatMap((e) => {
          const card = cards.get(e.name.toLowerCase())
          return card ? [{ card, count: e.count }] : []
        }),
      )
      setProblems([
        ...errors.map((l) => `Couldn't read line: "${l}"`),
        ...notFound.map((n) => `Card not found: ${n}`),
      ])
    } catch (err) {
      setProblems([`Something went wrong: ${(err as Error).message}`])
    } finally {
      setLoading(false)
    }
  }

  const total = deck.reduce((n, d) => n + d.count, 0)

  return (
    <div className="app">
      <header className="top">
        <h1>Deck Lab</h1>
        <p className="muted">Paste a decklist to see its curve, colors and sample hands.</p>
      </header>

      <div className="layout">
        <aside className="panel input">
          <h2>Decklist</h2>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            placeholder={'4 Lightning Bolt\n20 Mountain'}
          />
          <button className="primary" onClick={analyze} disabled={loading || !text.trim()}>
            {loading ? 'Looking up cards…' : 'Analyze deck'}
          </button>
          {problems.length > 0 && (
            <ul className="problems">
              {problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          )}
          <p className="muted small">Card data and images from Scryfall.</p>
        </aside>

        <main className="results">
          {deck.length === 0 ? (
            <div className="panel empty">
              <p>Press <strong>Analyze deck</strong> to get started. An example list is already filled in.</p>
            </div>
          ) : (
            <>
              <p className="summary">{total} cards in main deck</p>
              <div className="grid">
                <ManaCurve deck={deck} />
                <LandOdds deck={deck} />
                <MulliganSim deck={deck} />
                <ColorBreakdown deck={deck} />
                <TypeBreakdown deck={deck} />
                <SampleHand deck={deck} />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
