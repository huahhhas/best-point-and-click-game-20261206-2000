// input.js — clicks, taps and keys. A click on a hotspot makes Wren walk
// to it first, then the action fires when she arrives; a click on an
// inventory object selects it; a click with an object selected tries to
// use that object on the hotspot. Dialogue clicks advance the lines.
import {
  SLOT_SIZE, SLOT_GAP, SLOT_START_X, SLOT_Y,
  DIALOGUE_TOP, DIALOGUE_HEIGHT, GROUND_Y,
} from './config.js';
import { SCENES, ITEMS } from './data.js';
import {
  hasItem, addItem, setFlag, hasFlag, say, advanceDialogue,
  currentLine,
} from './state.js';
import {
  playClick, playPickup, playUnlock, playDenied, playWin, startAmbience,
} from './audio.js';

export function hotspotAt(state, x, y) {
  const scene = SCENES[state.scene];
  for (const spot of scene.hotspots) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

function inventorySlotAt(x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_SIZE) return -1;
  for (let i = 0; i < 8; i += 1) {
    const sx = SLOT_START_X + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_SIZE) return i;
  }
  return -1;
}

function dialogueAt(x, y) {
  return y >= DIALOGUE_TOP && y <= DIALOGUE_TOP + DIALOGUE_HEIGHT;
}

// Resolve what a hotspot does when Wren reaches it. Returns true when the
// click was consumed by a hotspot action.
function resolveHotspot(state, spot, usedItem) {
  // One-use take spots vanish once their item is in the satchel.
  if (spot.verb === 'take') {
    if (hasItem(state, spot.item)) {
      say(state, spot.goneLine);
      return true;
    }
    addItem(state, spot.item);
    setFlag(state, `${spot.id}-taken`);
    setFlag(state, `${spot.item === 'brass-key' ? 'key' : 'oil'}-taken`);
    state.selectedItem = spot.item;
    playPickup();
    say(state, spot.takeLine);
    return true;
  }
  if (spot.verb === 'talk' || spot.verb === 'look') {
    playClick();
    say(state, spot.lines);
    return true;
  }
  if (spot.verb === 'go') {
    if (spot.needsFlag && !hasFlag(state, spot.needsFlag)) {
      playDenied();
      say(state, spot.needLine);
      return true;
    }
    playClick();
    if (spot.lines) say(state, spot.lines);
    state.scene = spot.target;
    state.heroX = spot.target === 'cliff' ? 120 : 640;
    state.walkTarget = null;
    state.pendingAction = null;
    state.selectedItem = null;
    return true;
  }
  if (spot.verb === 'use') {
    // The great lamp has two steps: lens first, then oil.
    if (spot.altNeedsItem) {
      if (!hasFlag(state, spot.altFlag)) {
        return useWithItem(state, spot, usedItem, spot.needsItem, spot.setFlag, spot.useLine, spot.needLine, spot.doneLine);
      }
      return useWithItem(state, spot, usedItem, spot.altNeedsItem, spot.altSetFlag, spot.altUseLine, spot.altNeedLine, spot.altDoneLine);
    }
    return useWithItem(state, spot, usedItem, spot.needsItem, spot.setFlag, spot.useLine, spot.needLine, spot.doneLine);
  }
  return false;
}

function useWithItem(state, spot, usedItem, needsItem, setFlagName, useLine, needLine, doneLine) {
  if (hasFlag(state, setFlagName)) {
    say(state, doneLine);
    return true;
  }
  if (needsItem && usedItem !== needsItem) {
    playDenied();
    say(state, needLine);
    return true;
  }
  setFlag(state, setFlagName);
  state.selectedItem = null;
  if (spot.givesItem) {
    addItem(state, spot.givesItem);
    state.selectedItem = spot.givesItem;
  }
  if (setFlagName === 'lamp-lit') {
    playWin();
    state.won = true;
    say(state, [
      'Wren: The light is back! It sweeps the sea, gold as morning, and somewhere below a ship sounds its horn.',
      'Miso (from below): Mrrp. Told you the oil would do it.',
    ]);
    return true;
  }
  playUnlock();
  say(state, useLine);
  return true;
}

// Walk to the hotspot, then act. If Wren is already close, act at once.
function walkToAndAct(state, spot, usedItem) {
  const targetX = Math.max(60, Math.min(1220, spot.x + spot.w / 2));
  if (Math.abs(state.heroX - targetX) < 90) {
    resolveHotspot(state, spot, usedItem);
    return;
  }
  state.walkTarget = targetX;
  state.pendingAction = { spot, usedItem };
}

export function handleClick(state, x, y) {
  startAmbience();
  if (state.won) {
    // Any click after the win just closes the banner's dialogue.
    if (currentLine(state)) advanceDialogue(state);
    return;
  }
  if (currentLine(state) && dialogueAt(x, y)) {
    playClick();
    advanceDialogue(state);
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    if (itemId) {
      playClick();
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      say(state, `${ITEMS[itemId].name}: ${ITEMS[itemId].blurb}`);
    }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    walkToAndAct(state, spot, state.selectedItem);
    return;
  }
  // Clicking bare ground: just walk there.
  if (y < GROUND_Y + 40 && y > 120) {
    state.walkTarget = Math.max(40, Math.min(1240, x));
    state.pendingAction = null;
  }
}

export function handleHover(state, x, y) {
  const spot = hotspotAt(state, x, y);
  state.hovered = spot ? spot.id : null;
  return Boolean(spot) || inventorySlotAt(x, y) >= 0;
}

export function handleKey(state, key, restart) {
  if (key === 'm' || key === 'M') {
    return 'mute';
  }
  if (key === 'r' || key === 'R') {
    if (state.won) restart();
    return null;
  }
  if (key === 'Escape') {
    if (currentLine(state)) { advanceDialogue(state); return null; }
    state.selectedItem = null;
    return null;
  }
  if (key === 'Enter' || key === ' ') {
    if (currentLine(state)) { advanceDialogue(state); return null; }
    if (state.hovered) {
      const spot = SCENES[state.scene].hotspots.find((s) => s.id === state.hovered);
      if (spot) walkToAndAct(state, spot, state.selectedItem);
    }
    return null;
  }
  if (key === 'Tab') {
    const spots = SCENES[state.scene].hotspots;
    const idx = spots.findIndex((s) => s.id === state.hovered);
    const next = spots[(idx + 1) % spots.length];
    state.hovered = next.id;
    return 'tab';
  }
  const num = Number.parseInt(key, 10);
  if (num >= 1 && num <= 8 && state.inventory[num - 1]) {
    const itemId = state.inventory[num - 1];
    state.selectedItem = state.selectedItem === itemId ? null : itemId;
    say(state, `${ITEMS[itemId].name}: ${ITEMS[itemId].blurb}`);
  }
  return null;
}

// Called every frame: move Wren, and fire a pending action on arrival.
export function updateWalk(state, dt, walkSpeed, arriveDistance) {
  if (state.walkTarget === null) return;
  const dx = state.walkTarget - state.heroX;
  if (Math.abs(dx) <= arriveDistance) {
    state.heroX = state.walkTarget;
    state.walkTarget = null;
    if (state.pendingAction) {
      const { spot, usedItem } = state.pendingAction;
      state.pendingAction = null;
      resolveHotspot(state, spot, usedItem);
    }
    return;
  }
  state.facing = dx > 0 ? 1 : -1;
  state.heroX += Math.sign(dx) * walkSpeed * dt;
  state.walkPhase += dt * 10;
}
