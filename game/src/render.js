// DOM rendering for LAST LETTER LEAGUE. The renderer builds each screen once
// and then updates only the parts that change, so the input never loses focus
// while the player types. The chain itself is the star: every link letter
// glows gold, so the rule reads off the screen without reading the rules.
import { comboMultiplier, neededLetter } from './chain.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** One word chip; its first letter glows gold when it links from the word before. */
function chainChip(word, linked) {
  const chip = el('span', 'chain-chip');
  [...word].forEach((letter, i) => {
    const letterEl = el('span', 'chain-letter' + (linked && i === 0 ? ' chain-link' : ''), letter.toUpperCase());
    chip.appendChild(letterEl);
  });
  return chip;
}

/** The example chain on the title screen: COLD → DOG → GOAT → TREE → EAGLE. */
function demoChain() {
  const row = el('div', 'demo-chain');
  row.appendChild(el('div', 'demo-label', 'ONE CHAIN, FIVE LINKS:'));
  ['cold', 'dog', 'goat', 'tree', 'eagle'].forEach((word, i) => {
    if (i > 0) row.appendChild(el('span', 'demo-arrow', '→'));
    row.appendChild(chainChip(word, i > 0));
  });
  return row;
}

/** The title screen: the twist, the rules, and the three ways to play. */
export function drawTitle(root, best, onPlay) {
  root.innerHTML = '';
  const screen = el('div', 'screen screen-title');
  screen.appendChild(el('div', 'badge', 'A WORD GAME PEOPLE WANT TO PLAY'));
  screen.appendChild(el('h1', 'game-title', 'LAST LETTER'));
  screen.appendChild(el('h1', 'game-title game-title-2', 'LEAGUE'));
  screen.appendChild(el('p', 'tagline', 'Every word must start with the last letter of the last word.'));
  const how = el('div', 'howto');
  how.appendChild(el('h2', 'howto-title', 'HOW TO PLAY'));
  const steps = [
    ['1', 'TYPE a real word — 3 letters or more, never used twice.'],
    ['2', 'Your next word must START with the LAST letter of your last word.'],
    ['3', 'Chain fast: 4 words in a row raises your COMBO, J/Q/X/Z pay a bonus.'],
  ];
  steps.forEach(([num, text]) => {
    const row = el('div', 'howto-row');
    row.appendChild(el('span', 'howto-num', num));
    row.appendChild(el('span', 'howto-text', text));
    how.appendChild(row);
  });
  screen.appendChild(how);
  screen.appendChild(demoChain());
  const modes = el('div', 'mode-row');
  const blitz = el('button', 'btn btn-big', '▶  BLITZ · 90 SEC');
  blitz.addEventListener('click', () => onPlay('blitz'));
  const daily = el('button', 'btn btn-big btn-ghost', 'DAILY CHAIN');
  daily.addEventListener('click', () => onPlay('daily'));
  const zen = el('button', 'btn btn-big btn-ghost', 'ZEN · NO CLOCK');
  zen.addEventListener('click', () => onPlay('zen'));
  modes.append(blitz, daily, zen);
  screen.appendChild(modes);
  screen.appendChild(el('p', 'foot', best > 0
    ? `Your best chain: ${best.toLocaleString()} points  ·  Enter submits  ·  F finishes a Zen game`
    : 'Enter submits  ·  F finishes a Zen game  ·  The gold letter is the link'));
  root.appendChild(screen);
}

/** The play skeleton, built once per game; updatePlay refreshes the live bits. */
export function drawPlaySkeleton(root, game) {
  root.innerHTML = '';
  const screen = el('div', 'screen screen-play');
  const head = el('header', 'hud');
  const modeBox = el('div', 'hud-item hud-mode');
  modeBox.id = 'hud-mode';
  modeBox.textContent = game.mode === 'zen' ? 'ZEN · NO CLOCK' : game.mode === 'daily' ? 'DAILY CHAIN' : 'BLITZ · 90 SEC';
  const scoreBox = el('div', 'hud-item hud-score');
  scoreBox.appendChild(el('span', 'hud-label', 'SCORE'));
  const scoreValue = el('span', 'hud-value', '0');
  scoreValue.id = 'hud-score';
  scoreBox.appendChild(scoreValue);
  const timeBox = el('div', 'hud-item hud-time');
  timeBox.appendChild(el('span', 'hud-label', game.mode === 'zen' ? 'TIME' : 'TIME LEFT'));
  const timeValue = el('span', 'hud-value', game.mode === 'zen' ? '0:00' : '1:30');
  timeValue.id = 'hud-time';
  timeBox.appendChild(timeValue);
  const comboBox = el('div', 'hud-item hud-combo');
  comboBox.appendChild(el('span', 'hud-label', 'COMBO'));
  const comboValue = el('span', 'hud-value', 'x1');
  comboValue.id = 'hud-combo';
  comboBox.appendChild(comboValue);
  const wordsBox = el('div', 'hud-item hud-words');
  wordsBox.appendChild(el('span', 'hud-label', 'WORDS'));
  const wordsValue = el('span', 'hud-value', '1');
  wordsValue.id = 'hud-words';
  wordsBox.appendChild(wordsValue);
  head.append(modeBox, scoreBox, timeBox, comboBox, wordsBox);
  screen.appendChild(head);

  const main = el('div', 'play-main');
  const left = el('section', 'chain-col');
  left.appendChild(el('h2', 'col-title', 'YOUR CHAIN — LAST LETTER LINKS EVERY WORD'));
  const flow = el('div', 'chain-flow');
  flow.id = 'chain-flow';
  left.appendChild(flow);
  const stats = el('div', 'stat-row');
  stats.id = 'stat-row';
  left.appendChild(stats);
  main.appendChild(left);

  const right = el('section', 'play-col');
  const next = el('div', 'next-box');
  next.appendChild(el('div', 'next-label', 'NEXT WORD MUST START WITH'));
  const nextLetter = el('div', 'next-letter');
  nextLetter.id = 'next-letter';
  next.appendChild(nextLetter);
  right.appendChild(next);
  const inputRow = el('div', 'input-row');
  const input = document.createElement('input');
  input.id = 'word-input';
  input.type = 'text';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.placeholder = 'Type a word…';
  inputRow.appendChild(input);
  const submit = el('button', 'btn btn-submit', 'LINK IT ↵');
  submit.id = 'submit-btn';
  inputRow.appendChild(submit);
  right.appendChild(inputRow);
  const feedback = el('div', 'feedback');
  feedback.id = 'feedback';
  feedback.textContent = 'Chain from the start word — any real word will do.';
  right.appendChild(feedback);
  const actions = el('div', 'action-row');
  const finish = el('button', 'btn btn-small btn-ghost', 'FINISH (F)');
  finish.id = 'finish-btn';
  actions.appendChild(finish);
  right.appendChild(actions);
  const rules = el('div', 'rules-card');
  rules.innerHTML = '<b>THE TWIST:</b> the last letter of your word is the first letter of the '
    + 'next one — the gold letter is the link. Chain 4 in a row for COMBO x2, up to x5. '
    + 'Words with J, Q, X or Z pay +25.';
  right.appendChild(rules);
  main.appendChild(right);
  screen.appendChild(main);
  root.appendChild(screen);
  return { input, submit, finish, feedback };
}

/** Refresh the live numbers, chain flow and next letter after every move. */
export function updatePlay(game, refs) {
  document.getElementById('hud-score').textContent = game.score.toLocaleString();
  document.getElementById('hud-combo').textContent = `x${comboMultiplier(game.streak)}`;
  document.getElementById('hud-words').textContent = String(game.chain.length);
  const timeEl = document.getElementById('hud-time');
  if (game.secondsLeft === null) {
    timeEl.textContent = formatTime(game.secondsUsed);
  } else {
    timeEl.textContent = formatTime(game.secondsLeft);
    timeEl.classList.toggle('time-low', game.secondsLeft <= 10);
  }
  document.getElementById('next-letter').textContent = neededLetter(game).toUpperCase();
  const flow = document.getElementById('chain-flow');
  flow.innerHTML = '';
  const shown = game.chain.slice(-16);
  shown.forEach((word, i) => {
    if (i > 0) flow.appendChild(el('span', 'chain-arrow', '→'));
    flow.appendChild(chainChip(word, i > 0));
  });
  if (game.chain.length > 16) {
    flow.insertBefore(el('span', 'chain-more', `+${game.chain.length - 16} more…`), flow.firstChild);
  }
  const stats = document.getElementById('stat-row');
  stats.innerHTML = '';
  const statItems = [
    ['BEST STREAK', `${game.bestStreak} in a row`],
    ['LONGEST WORD', game.longestWord.toUpperCase()],
    ['RARE LETTERS', `${game.rareHits} hits`],
  ];
  statItems.forEach(([label, value]) => {
    const box = el('div', 'stat-box');
    box.appendChild(el('span', 'stat-label', label));
    box.appendChild(el('span', 'stat-value', value));
    stats.appendChild(box);
  });
  refs.input.focus();
}

/** Flash a message under the input: green for a good link, red for a bad one. */
export function showFeedback(refs, message, kind) {
  refs.feedback.textContent = message;
  refs.feedback.className = `feedback feedback-${kind}`;
}

/** The end screen: the whole chain, link by link. */
export function drawEnd(root, game, best, onAgain, onTitle) {
  root.innerHTML = '';
  const screen = el('div', 'screen screen-end');
  screen.appendChild(el('div', 'badge', game.mode === 'zen' ? 'ZEN CHAIN FINISHED' : 'TIME!'));
  screen.appendChild(el('h1', 'game-title', `${game.chain.length} WORDS!`));
  screen.appendChild(el('p', 'end-score', `FINAL SCORE  ${game.score.toLocaleString()}`));
  screen.appendChild(el('p', 'end-line',
    `Best streak ${game.bestStreak} in a row  ·  Longest word ${game.longestWord.toUpperCase()}  ·  Rare letters ${game.rareHits}  ·  Best ${best.toLocaleString()} points`));
  const flow = el('div', 'end-chain');
  game.chain.forEach((word, i) => {
    if (i > 0) flow.appendChild(el('span', 'chain-arrow', '→'));
    flow.appendChild(chainChip(word, i > 0));
  });
  screen.appendChild(flow);
  const again = el('button', 'btn btn-big', '↻  CHAIN AGAIN');
  again.addEventListener('click', onAgain);
  const title = el('button', 'btn btn-big btn-ghost', 'BACK TO TITLE');
  title.addEventListener('click', onTitle);
  const row = el('div', 'mode-row');
  row.append(again, title);
  screen.appendChild(row);
  root.appendChild(screen);
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
