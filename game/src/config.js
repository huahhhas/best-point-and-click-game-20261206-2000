// config.js — fixed numbers for The Last Light of Marrow Bay.
// One place for the canvas size, the layout bands and the palette so the
// painter, the input handler and the shot presets all agree on them.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The scene is painted in the band above the inventory strip.
export const SCENE_BOTTOM = 618;
export const INVENTORY_TOP = 628;
export const INVENTORY_HEIGHT = 84;
export const DIALOGUE_TOP = 492;
export const DIALOGUE_HEIGHT = 118;

// Inventory slots: eight 60px slots starting at this x.
export const SLOT_SIZE = 60;
export const SLOT_GAP = 10;
export const SLOT_START_X = 48;
export const SLOT_Y = 636;

// The hero walks along this ground line in every scene.
export const GROUND_Y = 500;

// How fast Wren walks, in pixels per second, and how close is "arrived".
export const WALK_SPEED = 320;
export const ARRIVE_DISTANCE = 6;

// A hotspot's golden shimmer pulses on this cycle (seconds).
export const SHIMMER_PERIOD = 1.6;

// The palette is a stormy dusk: deep blues, warm lamplight, brass.
export const PALETTE = {
  skyTop: '#1b2a52',
  skyMid: '#3a4a7d',
  skyLow: '#7d6a8c',
  seaDeep: '#16263f',
  seaLight: '#2c4a6e',
  woodDark: '#4a3220',
  woodMid: '#6b4a2f',
  woodLight: '#8a6238',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  parchment: '#f4e3b8',
  ink: '#2b2118',
  lampGlow: '#ffd97a',
  heroCloak: '#7a2e2e',
  heroSkin: '#f2c9a0',
};

export const TITLE = 'The Last Light of Marrow Bay';
export const SUBTITLE = 'a point-and-click tale in three rooms';
