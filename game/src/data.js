// data.js — the world of Marrow Bay: its three scenes, every hotspot,
// every item, and every line of dialogue. No code lives here, only the
// facts the engine paints and the input handler acts on.
//
// The story: Wren, apprentice to the lighthouse keeper, wakes to a dark
// lamp on the last night before dawn. To relight it she needs oil for the
// rusted gate, the brass key for the old chest, and the glass lens inside
// it — then oil and a turn of the crank in the lamp room.
export const ITEMS = {
  'brass-key': {
    id: 'brass-key',
    name: 'Brass Key',
    blurb: 'Heavy, warm from the hook by the door.',
    color: '#d9a441',
  },
  'oil-can': {
    id: 'oil-can',
    name: 'Oil Can',
    blurb: 'Lamp oil, sloshing. Smells of long nights.',
    color: '#7d8a99',
  },
  'glass-lens': {
    id: 'glass-lens',
    name: 'Glass Lens',
    blurb: 'A flawless disc of lighthouse glass.',
    color: '#bfe3ea',
  },
};

export const SCENES = {
  cottage: {
    id: 'cottage',
    name: "Keeper's Cottage",
    hint: 'The lamp is dark. Find oil, find the key.',
    sky: ['#2a2118', '#4a3220', '#6b4a2f'],
    hotspots: [
      {
        id: 'key-hook', label: 'Brass Key', x: 968, y: 150, w: 96, h: 120,
        verb: 'take', item: 'brass-key', once: true,
        takeLine: 'Wren: The brass key — the chest on the cliff has waited years for this.',
        goneLine: 'Wren: Only the empty hook now. The key is in my satchel.',
      },
      {
        id: 'oil-shelf', label: 'Oil Can', x: 236, y: 208, w: 110, h: 92,
        verb: 'take', item: 'oil-can', once: true,
        takeLine: 'Wren: Lamp oil. The gate on the cliff squeals like a gull — this will quiet it.',
        goneLine: 'Wren: The shelf holds only dust and an old wick now.',
      },
      {
        id: 'miso', label: 'Miso the Cat', x: 600, y: 392, w: 150, h: 108,
        verb: 'talk',
        lines: [
          'Miso: Mrrp. The lamp went out at midnight, and the keeper snores on.',
          'Miso: The chest on the cliff path holds the spare lens. The key hangs by the door.',
          'Miso: Oil the gate first — it has not moved since the great storm.',
        ],
      },
      {
        id: 'workbench', label: 'Workbench', x: 400, y: 300, w: 180, h: 110,
        verb: 'look',
        lines: [
          'Wren: Spare wicks, a cracked compass, and the keeper\'s log: "Lens cracked. Spare in the cliff chest."',
        ],
      },
      {
        id: 'cottage-window', label: 'Window', x: 56, y: 110, w: 190, h: 170,
        verb: 'look',
        lines: [
          'Wren: Rain on the glass, and the cliff path below. Dawn comes whether the lamp burns or not.',
        ],
      },
      {
        id: 'cottage-door', label: 'Door to the Cliff', x: 1108, y: 170, w: 118, h: 270,
        verb: 'go', target: 'cliff',
        lines: ['Wren: Out into the rain, then. The lamp will not light itself.'],
      },
    ],
  },
  cliff: {
    id: 'cliff',
    name: 'Cliff Path',
    hint: 'Oil the gate. The chest wants its key.',
    sky: ['#1b2a52', '#3a4a7d', '#7d6a8c'],
    hotspots: [
      {
        id: 'rusted-gate', label: 'Rusted Gate', x: 556, y: 190, w: 190, h: 250,
        verb: 'use', needsItem: 'oil-can', needsFlag: null,
        setFlag: 'gate-oiled',
        useLine: 'Wren: There — oil in the hinges. The gate swings open, groaning like a waking bear.',
        needLine: 'Wren: Rusted shut. It needs oil before it will budge an inch.',
        doneLine: 'Wren: The gate stands open. The stairs to the lamp room wait beyond it.',
      },
      {
        id: 'old-chest', label: 'Old Chest', x: 140, y: 360, w: 170, h: 120,
        verb: 'use', needsItem: 'brass-key', needsFlag: null,
        setFlag: 'chest-open', givesItem: 'glass-lens',
        useLine: 'Wren: The brass key turns! Inside, wrapped in sailcloth — the spare glass lens!',
        needLine: 'Wren: Locked fast. The brass key by the cottage door must fit this.',
        doneLine: 'Wren: The chest is empty now, save for the smell of salt and old rope.',
      },
      {
        id: 'seagull', label: 'Seagull', x: 946, y: 130, w: 130, h: 100,
        verb: 'talk',
        lines: [
          'Seagull: Kree! The light is out and the ships are blind, little keeper!',
          'Seagull: The lens goes in the great lamp, the oil goes after it, then crank, crank, crank!',
        ],
      },
      {
        id: 'cliff-stairs', label: 'Stairs to the Lamp Room', x: 1078, y: 260, w: 140, h: 210,
        verb: 'go', target: 'lamp', needsFlag: 'gate-oiled',
        needLine: 'Wren: The rusted gate blocks the stairs. It needs oil first.',
        lines: ['Wren: Up the winding stairs — one hundred and nine steps, and I have counted them all.'],
      },
      {
        id: 'cliff-cottage-door', label: 'Back to the Cottage', x: 30, y: 340, w: 110, h: 130,
        verb: 'go', target: 'cottage',
        lines: ['Wren: Back inside, out of the rain, just for a breath.'],
      },
    ],
  },
  lamp: {
    id: 'lamp',
    name: 'Lamp Room',
    hint: 'Lens, then oil, then the crank.',
    sky: ['#101a33', '#24365e', '#4a5a86'],
    hotspots: [
      {
        id: 'great-lamp', label: 'The Great Lamp', x: 520, y: 110, w: 240, h: 310,
        verb: 'use', needsItem: 'glass-lens', needsFlag: null,
        setFlag: 'lens-in',
        useLine: 'Wren: The lens slides home with a soft click. Now it needs oil.',
        needLine: 'Wren: The great lamp gapes open — its lens is cracked and dark. It needs a new lens.',
        doneLine: 'Wren: The lens gleams, waiting for oil and the crank.',
        altNeedsItem: 'oil-can', altFlag: 'lens-in', altSetFlag: 'lamp-oiled',
        altUseLine: 'Wren: Oil glugs into the reservoir. One turn of the crank should wake it.',
        altNeedLine: 'Wren: The lens is in, but the reservoir is dry. It needs oil.',
        altDoneLine: 'Wren: Oiled and lensed. Now — the crank!',
      },
      {
        id: 'crank', label: 'Brass Crank', x: 896, y: 340, w: 130, h: 130,
        verb: 'use', needsItem: null, needsFlag: 'lamp-oiled',
        setFlag: 'lamp-lit',
        useLine: 'Wren: Crank… crank… CRANK — light floods the room like sunrise!',
        needLine: 'Wren: The crank will not turn until the lamp is lensed and oiled.',
        doneLine: 'Wren: The crank spins freely now. The light is doing its work.',
      },
      {
        id: 'lamp-window', label: 'Dawn Window', x: 76, y: 100, w: 210, h: 230,
        verb: 'look',
        lines: [
          'Wren: Grey sea, grey sky — and far below, a ship waiting for a light that is not there yet.',
        ],
      },
      {
        id: 'logbook', label: "Keeper's Logbook", x: 300, y: 402, w: 130, h: 88,
        verb: 'look',
        lines: [
          'Wren: "A lamp is a promise," the keeper wrote. "Ships trust it with their lives."',
        ],
      },
      {
        id: 'lamp-stairs-down', label: 'Stairs Down', x: 1120, y: 380, w: 110, h: 130,
        verb: 'go', target: 'cliff',
        lines: ['Wren: Down the stairs again — the cliff wind tugs at my cloak.'],
      },
    ],
  },
};

export const INTRO_LINES = [
  'Wren: Midnight, and the great lamp is dark. If dawn finds Marrow Bay without its light, the ships are blind.',
  'Wren: I am only the apprentice — but the keeper snores, the cat watches, and the lamp will not light itself.',
];

export const WIN_LINES = [
  'Wren: The light is back! It sweeps the sea, gold as morning, and somewhere below a ship sounds its horn.',
  'Miso (from below): Mrrp. Told you the oil would do it.',
];

export const OBJECTIVE_TEXT = {
  start: 'Relight the great lamp before dawn.',
  gate: 'Oil the rusted gate on the cliff path.',
  chest: 'Open the old chest with the brass key.',
  lamp: 'Fit the lens, pour the oil, turn the crank.',
  done: 'The light is back — Marrow Bay is safe!',
};
