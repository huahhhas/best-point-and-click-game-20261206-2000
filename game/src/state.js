// state.js — the game's mutable state: where Wren is, what she carries,
// what she has done, and what she is saying. The engine reads this and
// nothing else to decide what a click means.
import { ITEMS } from './data.js';

export function createState() {
  return {
    // Which scene is on screen: 'cottage', 'cliff' or 'lamp'.
    scene: 'cottage',
    // Wren's walk: her x, the x she is walking to, and the action that
    // waits until she arrives.
    heroX: 640,
    walkTarget: null,
    pendingAction: null,
    facing: 1,
    walkPhase: 0,
    // Inventory holds item ids, in the order they were picked up.
    inventory: [],
    // The item the player has clicked on, waiting for a hotspot.
    selectedItem: null,
    // Flags the puzzles set: gate-oiled, chest-open, lens-in, lamp-oiled, lamp-lit.
    flags: {},
    // Dialogue queue: lines of { speaker, text }. The first shows.
    dialogue: [],
    dialogueIndex: 0,
    // True while the win banner is up.
    won: false,
    // Seconds since the game started; drives the shimmer and the walk bob.
    time: 0,
    // Hovered hotspot id, for the cursor and the label.
    hovered: null,
    // The last hint line, shown when nothing else is said.
    said: '',
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
}

export function setFlag(state, flag) {
  if (flag) state.flags[flag] = true;
}

export function hasFlag(state, flag) {
  return flag ? Boolean(state.flags[flag]) : true;
}

export function itemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

// Say a line (or several): replaces the dialogue queue and shows the first.
export function say(state, lines) {
  const list = Array.isArray(lines) ? lines : [lines];
  state.dialogue = list.map((text) => splitSpeaker(text));
  state.dialogueIndex = 0;
  state.said = list[0];
}

// Advance the dialogue; returns true while more lines remain.
export function advanceDialogue(state) {
  if (state.dialogueIndex < state.dialogue.length - 1) {
    state.dialogueIndex += 1;
    state.said = state.dialogue[state.dialogueIndex].text;
    return true;
  }
  state.dialogue = [];
  state.dialogueIndex = 0;
  return false;
}

export function currentLine(state) {
  if (state.dialogue.length === 0) return null;
  return state.dialogue[state.dialogueIndex];
}

function splitSpeaker(text) {
  const cut = text.indexOf(': ');
  if (cut > 0 && cut < 24) {
    return { speaker: text.slice(0, cut), text: text.slice(cut + 2) };
  }
  return { speaker: 'Wren', text };
}

// The one-line objective the inventory strip shows, from the flags.
export function objective(state) {
  if (state.flags['lamp-lit']) return 'done';
  if (state.flags['lens-in']) return 'lamp';
  if (state.flags['chest-open']) return 'lamp';
  if (state.flags['gate-oiled']) return 'chest';
  if (state.inventory.length > 0) return 'gate';
  return 'start';
}
