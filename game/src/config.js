// Tuning for LAST LETTER LEAGUE: chain words in 90 seconds; each word must
// start with the last letter of the one before it. Combos and rare letters
// are where the big points live.
export const BLITZ_SECONDS = 90;
export const MIN_WORD_LENGTH = 3;
export const POINTS_PER_LETTER = 10;
export const RARE_LETTERS = ['j', 'q', 'x', 'z'];
export const RARE_BONUS = 25;
/** Combo multiplier rises one step every 4 words in a row, capped at x5. */
export const COMBO_STEP = 4;
export const COMBO_MAX = 5;
export const BEST_KEY = 'last-letter-league-best';
export const DAILY_KEY = 'last-letter-league-daily';
