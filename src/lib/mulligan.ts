import type { Card } from "./scryfall";
import { isLand, shuffle } from "./stats";

/**
 * Results of a simulation.
 * keptAt[7] = how many runs kept a 7-card hand,
 * keptAt[6] = how many kept after one mulligan, and so on down to keptAt[0].
 */
export interface MulliganResult {
	runs: number;
	keptAt: number[];
}

/**
 * ─── YOUR TURN #1 ──────────────────────────────────────────────
 * Decide whether a 7-card hand is one you'd keep.
 *
 * This is the interesting design question, and there's no single
 * right answer. Start simple, then make it smarter. Some ideas:
 *
 *   1. Keep if it has 2–5 lands.                  (a good first version)
 *   2. ...and at least one spell you can cast with those lands.
 *   3. ...and be less picky as `mulligans` goes up (a 2-lander
 *      is fine on 5 cards, but maybe not on 7).
 *
 * Useful tools you already have:
 *   - isLand(card)       → true for lands
 *   - card.cmc           → mana value (Lightning Bolt = 1)
 *   - card.typeLine      → "Creature — Human Monk"
 *   - card.name
 *
 * `mulligans` = how many times you've already mulliganed (0 on the first hand).
 */
export function isKeepable(hand: Card[], mulligans: number): boolean {
	// Delete these two lines when you start. The throw tells the UI you
	// haven't written this yet; the void line just silences "unused" errors.
	// void hand, mulligans
	// throw new Error('isKeepable is not written yet')

	// Version 1: Keep if it has 2–5 lands.
	const lands = hand.filter(isLand).length;

	if (lands < 2) {
		mulligans = mulligans + 1;
		return false;
	}

	return lands <= 5;
}

/**
 * ─── YOUR TURN #2 ──────────────────────────────────────────────
 * Play out `runs` opening hands using the London mulligan:
 *
 *   - Shuffle, draw 7.
 *   - If isKeepable says yes, keep it, at 7 minus the number of mulligans.
 *   - If no, shuffle again, draw a fresh 7, and try again.
 *   - Give up and keep whatever you have once you're down to 0 cards
 *     (in practice, most people stop mulliganing at 5 or 4).
 *
 * Record each result with:  keptAt[7 - mulligans]++
 *
 * Tools: shuffle(library) returns a new shuffled copy.
 *        library.slice(0, 7) is the top 7 cards.
 *
 * Stretch goal: in the real London mulligan you draw 7 and put
 * cards on the bottom. Choosing WHICH cards to bottom (keep the
 * lands you need, ditch the expensive stuff) makes the sim smarter.
 */
export function simulateMulligans(
	library: Card[],
	runs: number,
): MulliganResult {
	const keptAt = new Array(8).fill(0);

	// Your loop goes here. These stop TypeScript complaining about unused
	// imports and variables until you use them; delete them when you do.
	void shuffle;
	void isLand;
	void library;
	isKeepable([], 0);

	return { runs, keptAt };
}
