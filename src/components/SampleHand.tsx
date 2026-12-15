import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Card } from '../lib/scryfall'
import { shuffle, type DeckCard } from '../lib/stats'

export function SampleHand({ deck }: { deck: DeckCard[] }) {
  // Expand "4 Lightning Bolt" into four separate cards.
  const library = useMemo(
    () => deck.flatMap(({ card, count }) => Array<Card>(count).fill(card)),
    [deck],
  )

  const [shuffled, setShuffled] = useState<Card[]>([])
  const [drawn, setDrawn] = useState(7)

  const newHand = useCallback(() => {
    setShuffled(shuffle(library))
    setDrawn(7)
  }, [library])

  useEffect(newHand, [newHand])

  const hand = shuffled.slice(0, drawn)

  return (
    <section className="panel wide">
      <header>
        <h2>Sample hand</h2>
        <div className="buttons">
          <button onClick={newHand}>New hand</button>
          <button onClick={() => setDrawn((n) => n + 1)} disabled={drawn >= shuffled.length}>
            Draw a card
          </button>
        </div>
      </header>
      <div className="hand">
        {hand.map((card, i) =>
          card.image ? (
            <img key={i} src={card.image} alt={card.name} title={card.name} loading="lazy" />
          ) : (
            <div key={i} className="card-fallback">{card.name}</div>
          ),
        )}
      </div>
      <p className="muted">
        {drawn === 7 ? 'Opening hand' : `Turn ${drawn - 7} draw`} · {shuffled.length - drawn} cards left in library
      </p>
    </section>
  )
}
