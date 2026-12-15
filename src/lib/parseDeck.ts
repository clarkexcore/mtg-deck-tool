export type Section = 'main' | 'sideboard' | 'commander'

export interface DeckEntry {
  count: number
  name: string
  section: Section
}

// Lines that switch which part of the deck we're reading.
const SECTION_HEADERS: Record<string, Section> = {
  deck: 'main',
  main: 'main',
  maindeck: 'main',
  mainboard: 'main',
  sideboard: 'sideboard',
  side: 'sideboard',
  commander: 'commander',
}

// Matches "4 Lightning Bolt", "4x Lightning Bolt",
// and Arena/MTGO style "1 Sol Ring (CMR) 263".
const LINE = /^(\d+)\s*x?\s+(.+?)(?:\s+\([A-Za-z0-9]+\)(?:\s+\S+)?)?\s*$/

export function parseDeck(text: string): { entries: DeckEntry[]; errors: string[] } {
  const entries: DeckEntry[] = []
  const errors: string[] = []
  let section: Section = 'main'

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('//') || line.startsWith('#')) continue

    const header = line.replace(/:$/, '').toLowerCase()
    if (header in SECTION_HEADERS) {
      section = SECTION_HEADERS[header]
      continue
    }

    const match = line.match(LINE)
    if (!match) {
      errors.push(line)
      continue
    }

    const count = Number(match[1])
    const name = match[2].trim()
    // Merge repeated lines for the same card in the same section.
    const existing = entries.find(
      (e) => e.section === section && e.name.toLowerCase() === name.toLowerCase(),
    )
    if (existing) existing.count += count
    else entries.push({ count, name, section })
  }

  return { entries, errors }
}
