// A small slice of Scryfall's card object: only the fields this app uses.
// Full reference: https://scryfall.com/docs/api/cards
interface CardFace {
  name: string
  mana_cost?: string
  type_line?: string
  colors?: string[]
  image_uris?: { small: string; normal: string }
}

export interface ScryfallCard {
  id: string
  name: string
  cmc: number
  type_line: string
  mana_cost?: string
  colors?: string[]
  image_uris?: { small: string; normal: string }
  card_faces?: CardFace[]
}

// Simplified card the rest of the app works with.
export interface Card {
  name: string
  cmc: number
  typeLine: string
  manaCost: string
  image?: string
}

const API = 'https://api.scryfall.com/cards/collection'
const BATCH_SIZE = 75 // Scryfall's limit per collection request
const DELAY_MS = 100 // Scryfall asks for 50–100ms between requests

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function toCard(c: ScryfallCard): Card {
  // Double-faced cards keep their cost and art on the faces, not the card itself.
  const front = c.card_faces?.[0]
  return {
    name: c.name,
    cmc: c.cmc,
    typeLine: front?.type_line ?? c.type_line,
    manaCost: c.mana_cost || front?.mana_cost || '',
    image: c.image_uris?.normal ?? front?.image_uris?.normal,
  }
}

/**
 * Look up card names on Scryfall. Returns a map keyed by the lowercased name
 * you asked for, plus the names Scryfall couldn't find.
 */
export async function fetchCards(
  names: string[],
): Promise<{ cards: Map<string, Card>; notFound: string[] }> {
  const cards = new Map<string, Card>()
  const notFound: string[] = []
  const unique = [...new Set(names.map((n) => n.toLowerCase()))]

  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    if (i > 0) await sleep(DELAY_MS)
    const batch = unique.slice(i, i + BATCH_SIZE)

    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ identifiers: batch.map((name) => ({ name })) }),
    })
    if (!res.ok) throw new Error(`Scryfall returned ${res.status}`)

    const json: { data: ScryfallCard[]; not_found: { name: string }[] } = await res.json()

    for (const c of json.data) {
      const card = toCard(c)
      // Match back by full name, and by front face name ("Delver of Secrets").
      const keys = [c.name, c.name.split(' // ')[0]].map((k) => k.toLowerCase())
      for (const k of keys) if (batch.includes(k)) cards.set(k, card)
    }
    notFound.push(...json.not_found.map((n) => n.name))
  }

  return { cards, notFound }
}
