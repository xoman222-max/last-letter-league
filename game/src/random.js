// Seeded random numbers (xorshift32): one stream per game so a seed always
// replays the same start words, and ?seed=N fixes the screenshot scenes.
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` with the seeded stream. */
export function pickOne(random, items) {
  return items[Math.floor(random() * items.length)];
}

/** Today's start word index, so every player chains from the same word. */
export function dailyIndex(count) {
  const now = new Date();
  return Math.floor(now.getTime() / 86400000) % count;
}
