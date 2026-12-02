// The rules of LAST LETTER LEAGUE, pure logic with no DOM: chain words so
// each one starts with the last letter of the one before it. Real words only,
// no repeats, 3 letters or more. Combos grow with every four words in a row;
// rare letters (J, Q, X, Z) pay a bonus.
import { WORDS3, WORDS4, WORDS5, WORDS6, WORDS7, WORDS8 } from './words.js';
import {
  BLITZ_SECONDS, COMBO_MAX, COMBO_STEP, MIN_WORD_LENGTH,
  POINTS_PER_LETTER, RARE_BONUS, RARE_LETTERS,
} from './config.js';
import { dailyIndex, pickOne } from './random.js';

const ALL_WORDS = [...WORDS3, ...WORDS4, ...WORDS5, ...WORDS6, WORDS7, ...WORDS8];
const WORD_SET = new Set(ALL_WORDS);
const STARTERS = WORDS4.filter((word) => !/[jqxz]/.test(word));

/** The combo multiplier for a streak of `streak` valid words in a row. */
export function comboMultiplier(streak) {
  return Math.min(COMBO_MAX, 1 + Math.floor(streak / COMBO_STEP));
}

/** Points for `word` at the given streak, before the word is counted. */
export function wordPoints(word, streak) {
  const base = word.length * POINTS_PER_LETTER;
  const rare = [...word].some((letter) => RARE_LETTERS.includes(letter)) ? RARE_BONUS : 0;
  return (base + rare) * comboMultiplier(streak);
}

/** Build a game. Mode `daily` chains from today's seeded word; `zen` has no clock. */
export function createGame(random, mode) {
  const startWord = mode === 'daily'
    ? STARTERS[dailyIndex(STARTERS.length)]
    : pickOne(random, STARTERS);
  return {
    mode, startWord,
    chain: [startWord],
    used: new Set([startWord]),
    score: 0, streak: 0, bestStreak: 0,
    wordsPlayed: 0, rareHits: 0, longestWord: startWord,
    secondsLeft: mode === 'zen' ? null : BLITZ_SECONDS,
    secondsUsed: 0, finished: false,
  };
}

/** The letter the next word must start with. */
export function neededLetter(game) {
  const last = game.chain[game.chain.length - 1];
  return last[last.length - 1];
}

/**
 * Try `raw` as the next link. Returns { ok, message } and mutates the game on
 * success: the word joins the chain, the streak and score grow.
 */
export function submitWord(game, raw) {
  const word = raw.trim().toLowerCase();
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, message: `Words need at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (!/^[a-z]+$/.test(word)) {
    return { ok: false, message: 'Letters only — no numbers or spaces.' };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, message: `"${word.toUpperCase()}" is not in the wordbook.` };
  }
  if (game.used.has(word)) {
    return { ok: false, message: `"${word.toUpperCase()}" is already in your chain.` };
  }
  const needed = neededLetter(game);
  if (word[0] !== needed) {
    return { ok: false, message: `Must start with ${needed.toUpperCase()} — the last letter of ${game.chain[game.chain.length - 1].toUpperCase()}.` };
  }
  const points = wordPoints(word, game.streak);
  const combo = comboMultiplier(game.streak);
  const rare = [...word].some((letter) => RARE_LETTERS.includes(letter));
  game.chain.push(word);
  game.used.add(word);
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.wordsPlayed += 1;
  if (rare) game.rareHits += 1;
  if (word.length > game.longestWord.length) game.longestWord = word;
  game.score += points;
  const bits = [`+${points}`];
  if (combo > 1) bits.push(`COMBO x${combo}`);
  if (rare) bits.push(`RARE LETTER +${RARE_BONUS}`);
  return { ok: true, points, message: `${bits.join('  ·  ')} — ${word.toUpperCase()} links the chain!` };
}

/** One second of clock. Returns true when the blitz clock runs out. */
export function tickClock(game) {
  if (game.secondsLeft === null || game.finished) return false;
  game.secondsLeft -= 1;
  game.secondsUsed += 1;
  if (game.secondsLeft <= 0) {
    game.finished = true;
    return true;
  }
  return false;
}
