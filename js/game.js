import { generateColors } from './color-utils.js';

export const duration = 60000;

export function createGame(render, now = () => performance.now()) {
  let state = { phase: 'home' };
  let timer, deadline, nextRound, pausedTransition;
  const publish = () => render({ ...state });
  function stop() {
    clearInterval(timer);
    timer = undefined;
  }
  function puzzle(level) {
    const size = Math.min(8, 2 + Math.floor((level - 1) / 2));
    return { size, answer: Math.floor(Math.random() * size ** 2), ...generateColors(level) };
  }
  // 以截止時間計算倒數，避免背景分頁節流造成計時漂移。
  function tick(time = now()) {
    if (state.phase !== 'playing') return;
    state.remaining = Math.max(0, deadline - time);
    if (state.remaining === 0) {
      stop();
      state.phase = 'finished';
    } else if (state.locked && time >= nextRound) {
      state.level++;
      state.puzzle = puzzle(state.level);
      state.locked = false;
      state.feedback = '';
    }
    publish();
  }
  function start() {
    stop();
    deadline = now() + duration;
    state = { phase: 'playing', remaining: duration, score: 0, attempts: 0, level: 1,
      puzzle: puzzle(1), locked: false, feedback: '' };
    timer = setInterval(tick, 40);
    publish();
  }
  function guess(index) {
    if (state.phase !== 'playing' || state.locked || !Number.isInteger(index)
      || index < 0 || index >= state.puzzle.size ** 2) return;
    const time = now();
    if (time >= deadline) return tick(time);
    state.attempts++;
    if (index === state.puzzle.answer) {
      state.score++;
      state.locked = true;
      nextRound = time + 330;
      state.feedback = '找到了！下一題準備中';
    } else {
      deadline -= 3000;
      state.feedback = '再觀察一下，時間 −3 秒';
    }
    tick(time);
  }
  function togglePause() {
    const time = now();
    if (state.phase === 'playing') {
      tick(time);
      if (state.phase !== 'playing') return;
      pausedTransition = state.locked ? Math.max(0, nextRound - time) : 0;
      state.phase = 'paused';
      stop();
    } else if (state.phase === 'paused') {
      deadline = time + state.remaining;
      if (state.locked) nextRound = time + pausedTransition;
      state.phase = 'playing';
      timer = setInterval(tick, 40);
    } else return;
    publish();
  }
  function home() {
    stop();
    state = { phase: 'home' };
    publish();
  }
  return { start, guess, togglePause, home, tick };
}
