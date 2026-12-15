import type { Card } from "./scryfall";

export interface DeckCard {
	card: Card;
	count: number;
}

export const isLand = (c: Card) => c.typeLine.includes("Land");
export const isCreature = (c: Card) => c.typeLine.includes("Creature");

// ---------- Mana curve ----------

export const CURVE_BUCKETS = ["0", "1", "2", "3", "4", "5", "6", "7+"];

export function manaCurve(deck: DeckCard[]) {
	const creatures = new Array(CURVE_BUCKETS.length).fill(0);
	const spells = new Array(CURVE_BUCKETS.length).fill(0);
	let totalCmc = 0;
	let nonland = 0;

	for (const { card, count } of deck) {
		if (isLand(card)) continue;
		const bucket = Math.min(Math.floor(card.cmc), 7);
		if (card.typeLine.includes("Creature")) creatures[bucket] += count;
		else spells[bucket] += count;
		totalCmc += card.cmc * count;
		nonland += count;
	}

	return {
		creatures,
		spells,
		averageCmc: nonland ? totalCmc / nonland : 0,
	};
}

// ---------- Colors ----------

export const COLORS = [
	{ key: "W", label: "White", hex: "#f3ead2" },
	{ key: "U", label: "Blue", hex: "#4a90d9" },
	{ key: "B", label: "Black", hex: "#7d6f86" },
	{ key: "R", label: "Red", hex: "#e0533d" },
	{ key: "G", label: "Green", hex: "#3e9a5c" },
] as const;

/** Counts colored mana symbols in costs, e.g. {1}{R}{R} adds 2 to red. */
export function colorPips(deck: DeckCard[]): Record<string, number> {
	const pips: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 };
	for (const { card, count } of deck) {
		for (const [, symbol] of card.manaCost.matchAll(/\{([^}]+)\}/g)) {
			// Hybrid symbols like {W/U} count toward both colors.
			for (const color of Object.keys(pips)) {
				if (symbol.includes(color)) pips[color] += count;
			}
		}
	}
	return pips;
}

// ---------- Card types ----------

// A card is counted once, under the first type in this list it has.
// So an "Artifact Creature" is counted as a Creature.
export const TYPES = [
	"Land",
	"Creature",
	"Planeswalker",
	"Battle",
	"Instant",
	"Sorcery",
	"Artifact",
	"Enchantment",
];

export function typeBreakdown(deck: DeckCard[]): Record<string, number> {
	const out: Record<string, number> = {};
	for (const { card, count } of deck) {
		const type = TYPES.find(t => card.typeLine.includes(t)) ?? "Other";
		out[type] = (out[type] ?? 0) + count;
	}
	return out;
}

// ---------- Opening hand odds ----------

function choose(n: number, k: number): number {
	if (k < 0 || k > n) return 0;
	let result = 1;
	for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
	return result;
}

/**
 * Chance of drawing exactly `k` lands in a hand of `hand` cards
 * (the hypergeometric distribution).
 */
export function landOdds(deckSize: number, lands: number, hand = 7): number[] {
	const total = choose(deckSize, hand);
	return Array.from(
		{ length: hand + 1 },
		(_, k) =>
			(choose(lands, k) * choose(deckSize - lands, hand - k)) / total,
	);
}

// ---------- Shuffling ----------

/** Fisher–Yates shuffle. Returns a new array. */
export function shuffle<T>(items: T[]): T[] {
	const a = [...items];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
