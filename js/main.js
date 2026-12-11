import { createGame } from './game.js';

const byId = id => document.getElementById(id);
const tiles = byId('tiles');
const checks = [...document.querySelectorAll('.checklist input')];
const recordKey = 'color-sense-best';
const digits = '零一二三四五六七八九';
const largeNumber = new Intl.NumberFormat('zh-Hant-u-nu-hanidec');
function chineseNumber(value) {
  if (value < 10) return digits[value];
  if (value < 100) {
    const tens = Math.floor(value / 10);
    const ones = value % 10;
    return (tens === 1 ? '' : digits[tens]) + '十' + (ones ? digits[ones] : '');
  }
  if (value < 1000) {
    const rest = value % 100;
    const hundreds = digits[Math.floor(value / 100)] + '百';
    if (!rest) return hundreds;
    if (rest < 10) return hundreds + '零' + digits[rest];
    return hundreds + (rest < 20 ? '一' : '') + chineseNumber(rest);
  }
  return largeNumber.format(value);
}


const disclaimer = '本遊戲僅供娛樂與初步自我評估，不具醫療診斷效力。螢幕顯示、亮度及環境光線皆可能影響結果。如有辨色能力相關疑慮，請尋求專業眼科評估。';
document.querySelectorAll('.disclaimer').forEach(node => {
  const paragraphs = disclaimer.match(/[^。]+。/g).map(sentence => {
    const paragraph = document.createElement('p');
    paragraph.textContent = sentence;
    return paragraph;
  });
  node.replaceChildren(...paragraphs);
});

let best = 0;
try { best = Math.max(0, Number.parseInt(localStorage.getItem(recordKey), 10) || 0); }
catch { /* 儲存空間不可用時，本次仍可遊玩。 */ }
byId('header-best').textContent = chineseNumber(best) + '分';
let currentPhase = 'home';
let currentPuzzle;
let focusIndex = 0;
const setText = (id, value) => {
  const node = byId(id);
  if (node.textContent !== String(value)) node.textContent = value;
};

function drawPuzzle(puzzle) {
  currentPuzzle = puzzle;
  focusIndex = 0;
  tiles.style.setProperty('--size', puzzle.size);
  const buttons = Array.from({ length: puzzle.size ** 2 }, (_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.index = index;
    button.tabIndex = index === 0 ? 0 : -1;
    button.style.backgroundColor = index === puzzle.answer ? puzzle.target : puzzle.base;
    button.setAttribute('aria-label', `第 ${Math.floor(index / puzzle.size) + 1} 列，第 ${index % puzzle.size + 1} 欄`);
    return button;
  });
  tiles.replaceChildren(...buttons);
}

const game = createGame(state => {
  const previous = currentPhase;
  const changed = state.phase !== previous;
  currentPhase = state.phase;
  if (changed) {
    byId('home').hidden = state.phase !== 'home';
    byId('play').hidden = !['playing', 'paused'].includes(state.phase);
    byId('results').hidden = state.phase !== 'finished';
  }
  if (state.phase === 'playing' || state.phase === 'paused') {
    const redraw = state.puzzle !== currentPuzzle;
    const hadFocus = tiles.contains(document.activeElement);
    if (redraw) drawPuzzle(state.puzzle);
    const paused = state.phase === 'paused';
    tiles.inert = paused;
    tiles.classList.toggle('concealed', paused);
    byId('paused').hidden = !paused;
    setText('pause', paused ? '繼續' : '暫停');
    setText('level', state.level);
    setText('score', state.score);
    setText('seconds', Math.ceil(state.remaining / 1000));
    setText('feedback', paused ? '' : state.feedback);
    byId('progress').value = state.remaining;
    if (paused && changed) byId('resume').focus();
    if (!paused && (changed || (redraw && hadFocus))) tiles.children[focusIndex].focus();
  }
  if (changed && state.phase === 'finished') {
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem(recordKey, String(best)); }
      catch { /* 保留目前頁面的最佳紀錄。 */ }
    }
    setText('header-best', chineseNumber(best) + '分');
    setText('result-score', chineseNumber(state.score) + '分');
    setText('result-levels', chineseNumber(state.score) + '關');
    setText('result-accuracy', state.attempts ? '百分之' + chineseNumber(Math.round(state.score / state.attempts * 100)) : '未作答');
    setText('result-best', chineseNumber(best) + '分');
    byId('result-title').focus();
  }
  if (changed && state.phase === 'home') byId('prepare').focus();
});

function startIfReady() {
  const unchecked = checks.find(check => !check.checked);
  if (!unchecked) {
    setText('check-message', '');
    game.start();
    return;
  }
  setText('check-message', '請先完成四項環境確認。');
  unchecked.focus();
}
byId('prepare').onclick = startIfReady;
byId('restart').onclick = game.start;
byId('return').onclick = game.home;
byId('pause').onclick = game.togglePause;
byId('resume').onclick = game.togglePause;
checks.forEach(check => check.addEventListener('change', () => {
  if (checks.every(item => item.checked)) setText('check-message', '');
}));

tiles.addEventListener('focusin', event => {
  const index = Number(event.target.dataset.index);
  if (!Number.isInteger(index)) return;
  tiles.children[focusIndex].tabIndex = -1;
  focusIndex = index;
  event.target.tabIndex = 0;
});
tiles.addEventListener('click', event => {
  const button = event.target.closest('.tile');
  if (button && event.detail < 2) game.guess(Number(button.dataset.index));
});
tiles.addEventListener('keydown', event => {
  if (event.repeat && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    return;
  }
  const size = currentPuzzle.size;
  const row = Math.floor(focusIndex / size);
  const column = focusIndex % size;
  const moves = {
    ArrowLeft: column > 0 ? -1 : 0,
    ArrowRight: column < size - 1 ? 1 : 0,
    ArrowUp: row > 0 ? -size : 0,
    ArrowDown: row < size - 1 ? size : 0,
  };
  if (Object.hasOwn(moves, event.key)) {
    event.preventDefault();
    tiles.children[focusIndex + moves[event.key]].focus();
  }
});
