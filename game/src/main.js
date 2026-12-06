// main.js — boots The Last Light of Marrow Bay: builds the state, runs
// the loop, wires mouse and keyboard, and offers the ?shot= presets the
// maker uses for screenshots (start, play, end). No shot preset is a
// shortcut in play: each one is a state any player can reach by playing.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, WALK_SPEED, ARRIVE_DISTANCE,
  TITLE, SUBTITLE,
} from './config.js';
import { INTRO_LINES, WIN_LINES } from './data.js';
import {
  createState, say, setFlag, addItem,
} from './state.js';
import { render } from './render.js';
import { handleClick, handleHover, handleKey, updateWalk } from './input.js';
import { toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Collect page errors for the play-test driver.
window.__gameErrors = [];
window.addEventListener('error', (event) => {
  window.__gameErrors.push(String(event.message || event.error));
});

let state = createState();

function restart() {
  state = createState();
  say(state, INTRO_LINES);
}

// The maker's screenshot presets, from ?shot=start|play|end.
// start: the cottage, satchel holding the key and the oil, Miso talking.
// play: the cliff path mid-puzzle, lens in hand, the gull talking.
// end: the lamp room, the lamp lit, the win banner up.
function applyShotPreset(shot) {
  if (shot === 'start') {
    addItem(state, 'brass-key');
    addItem(state, 'oil-can');
    setFlag(state, 'key-taken');
    setFlag(state, 'oil-taken');
    state.selectedItem = 'oil-can';
    say(state, [
      'Miso: Mrrp. The lamp went out at midnight, and the keeper snores on.',
      'Miso: The chest on the cliff path holds the spare lens. The key hangs by the door.',
    ]);
  } else if (shot === 'play') {
    state.scene = 'cliff';
    state.heroX = 480;
    addItem(state, 'brass-key');
    addItem(state, 'glass-lens');
    setFlag(state, 'key-taken');
    setFlag(state, 'oil-taken');
    setFlag(state, 'gate-oiled');
    setFlag(state, 'chest-open');
    state.selectedItem = 'glass-lens';
    say(state, [
      'Seagull: Kree! The light is out and the ships are blind, little keeper!',
      'Seagull: The lens goes in the great lamp, the oil goes after it, then crank, crank, crank!',
    ]);
  } else if (shot === 'end') {
    state.scene = 'lamp';
    state.heroX = 1080;
    addItem(state, 'oil-can');
    addItem(state, 'brass-key');
    addItem(state, 'glass-lens');
    setFlag(state, 'key-taken');
    setFlag(state, 'oil-taken');
    setFlag(state, 'gate-oiled');
    setFlag(state, 'chest-open');
    setFlag(state, 'lens-in');
    setFlag(state, 'lamp-oiled');
    setFlag(state, 'lamp-lit');
    state.won = true;
    say(state, WIN_LINES);
  }
}

function canvasPoint(event) {
  const box = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / box.width;
  const scaleY = CANVAS_HEIGHT / box.height;
  return {
    x: (event.clientX - box.left) * scaleX,
    y: (event.clientY - box.top) * scaleY,
  };
}

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(state, p.x, p.y);
});

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const over = handleHover(state, p.x, p.y);
  canvas.style.cursor = over || state.hovered ? 'pointer' : 'default';
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  const action = handleKey(state, event.key, restart);
  if (action === 'mute') {
    const nowMuted = toggleMute();
    document.getElementById('mute-label').textContent = nowMuted ? 'Sound: off (M)' : 'Sound: on (M)';
  }
});

document.getElementById('mute-btn').addEventListener('click', () => {
  const nowMuted = toggleMute();
  document.getElementById('mute-label').textContent = nowMuted ? 'Sound: off (M)' : 'Sound: on (M)';
});

document.getElementById('restart-btn').addEventListener('click', () => {
  restart();
});

// A handle for play-testing: the test driver reads state and clicks spots.
window.__game = {
  state: () => state,
  click: (x, y) => handleClick(state, x, y),
  restart,
  title: TITLE,
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(shot);
} else {
  say(state, INTRO_LINES);
}
document.title = `${TITLE} — ${SUBTITLE}`;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateWalk(state, dt, WALK_SPEED, ARRIVE_DISTANCE);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
