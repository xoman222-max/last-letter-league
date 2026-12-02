// Boot and the one loop for LAST LETTER LEAGUE: title, play and final screens.
// ?seed=N fixes the start word. ?shot=cover|play|combo|end (with &seed=N)
// stages that scene instead of running the game, paints it twice and sets
// window.__shotReady.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, neededLetter, submitWord, tickClock } from './chain.js';
import { createInput } from './input.js';
import { drawEnd, drawPlaySkeleton, drawTitle, showFeedback, updatePlay } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');
const random = createRandom(seed);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

let best = readBest();
let game = null;
let refs = null;
let timer = null;

function showTitle() {
  stopTimer();
  game = null;
  drawTitle(root, best, (mode) => startGame(mode));
  announce('Last Letter League. Every word must start with the last letter of the last word.');
}

function startGame(mode) {
  game = createGame(createRandom(seed), mode);
  refs = drawPlaySkeleton(root, game);
  updatePlay(game, refs);
  createInput(refs, {
    submit: onSubmit,
    finish: onFinish,
  });
  refs.input.focus();
  startTimer();
  announce(`Chain from ${game.startWord}. Next word must start with ${neededLetter(game)}.`);
}

function startTimer() {
  stopTimer();
  timer = window.setInterval(() => {
    if (game === null || game.finished) return;
    if (game.secondsLeft === null) {
      game.secondsUsed += 1;
      updatePlay(game, refs);
      return;
    }
    if (tickClock(game)) {
      finishGame();
      return;
    }
    updatePlay(game, refs);
  }, 1000);
}

function stopTimer() {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

function onSubmit(raw) {
  if (game === null || game.finished) return;
  const result = submitWord(game, raw);
  refs.input.value = '';
  if (!result.ok) {
    showFeedback(refs, result.message, 'bad');
    refs.input.classList.add('shake');
    window.setTimeout(() => refs.input.classList.remove('shake'), 350);
    announce(result.message);
    refs.input.focus();
    return;
  }
  showFeedback(refs, result.message, 'good');
  announce(result.message);
  updatePlay(game, refs);
  refs.input.focus();
}

function onFinish() {
  if (game === null || game.finished) return;
  finishGame();
}

function finishGame() {
  stopTimer();
  game.finished = true;
  if (game.score > best) {
    best = game.score;
    saveBest(best);
  }
  drawEnd(root, game, best, () => startGame('blitz'), showTitle);
  announce(`Time! ${game.chain.length} words, score ${game.score}.`);
}

function runShot(name) {
  const shotGame = createGame(createRandom(seed), 'blitz');
  const scene = stageShot(name, shotGame);
  if (scene.screen === 'end') {
    drawEnd(root, shotGame, 1840, () => {}, () => {});
  } else if (scene.screen === 'play') {
    refs = drawPlaySkeleton(root, shotGame);
    updatePlay(shotGame, refs);
    showFeedback(refs, scene.feedback.message, scene.feedback.kind);
    refs.input.value = scene.typed;
  } else {
    drawTitle(root, 1840, () => {});
  }
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else showTitle();
