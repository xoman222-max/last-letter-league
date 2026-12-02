// Screenshot scenes behind ?shot=cover|play|combo|end. Each one plays the real
// rules forward from a fresh game, fed by a small autopilot that always picks
// a valid next link, so the frame is what a real game looks like and the same
// seed always gives the same frame. No input is faked: every word on screen
// passed submitWord.
import { WORDS3, WORDS4, WORDS5, WORDS6, WORDS7, WORDS8 } from './words.js';
import { comboMultiplier, submitWord, wordPoints } from './chain.js';

const ALL_WORDS = [...WORDS3, ...WORDS4, ...WORDS5, ...WORDS6, WORDS7, ...WORDS8];
const BY_FIRST = new Map();
for (const word of ALL_WORDS) {
  const first = word[0];
  if (!BY_FIRST.has(first)) BY_FIRST.set(first, []);
  BY_FIRST.get(first).push(word);
}

/** A valid next link for the chain, preferring longer words for a livelier shot. */
function autopilotWord(game) {
  const last = game.chain[game.chain.length - 1];
  const needed = last[last.length - 1];
  const candidates = (BY_FIRST.get(needed) ?? []).filter((word) => !game.used.has(word));
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return candidates[0];
}

/** Play `count` valid links in a row; returns how many actually linked. */
export function autoplayLinks(game, count) {
  let linked = 0;
  for (let i = 0; i < count; i += 1) {
    const next = autopilotWord(game);
    if (next === null) break;
    const result = submitWord(game, next);
    if (!result.ok) break;
    linked += 1;
  }
  return linked;
}

/**
 * Stage the named scene on a fresh game and return what to draw:
 * cover (title), play (mid-blitz), combo (a long chain at x4) or end (final).
 */
export function stageShot(name, game) {
  if (name === 'end') {
    autoplayLinks(game, 22);
    game.secondsLeft = 0;
    game.finished = true;
    return { screen: 'end' };
  }
  if (name === 'combo') {
    autoplayLinks(game, 17);
    game.secondsLeft = 41;
    const lastWord = game.chain[game.chain.length - 1];
    const points = wordPoints(lastWord, game.streak - 1);
    const combo = comboMultiplier(game.streak - 1);
    const next = nextCandidate(game);
    return {
      screen: 'play',
      feedback: { message: `+${points}  ·  COMBO x${combo} — ${lastWord.toUpperCase()} links the chain!`, kind: 'good' },
      typed: next.slice(0, 3),
    };
  }
  if (name === 'play') {
    autoplayLinks(game, 8);
    game.secondsLeft = 47;
    const lastWord = game.chain[game.chain.length - 1];
    const points = wordPoints(lastWord, game.streak - 1);
    const combo = comboMultiplier(game.streak - 1);
    const next = nextCandidate(game);
    return {
      screen: 'play',
      feedback: { message: `+${points}  ·  COMBO x${combo} — ${lastWord.toUpperCase()} links the chain!`, kind: 'good' },
      typed: next.slice(0, 2),
    };
  }
  return { screen: 'cover' };
}

/** A real unused word starting with the needed letter, for the half-typed input. */
function nextCandidate(game) {
  const last = game.chain[game.chain.length - 1];
  const needed = last[last.length - 1];
  return (BY_FIRST.get(needed) ?? []).find((word) => !game.used.has(word)) ?? '';
}
