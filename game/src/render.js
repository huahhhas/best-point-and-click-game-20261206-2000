// render.js — paints everything on one canvas: the dusk sky, the three
// rooms, Wren herself, the shimmering hotspots, the inventory strip, the
// dialogue box and the win banner. All art is drawn here from shapes and
// gradients; the game loads no image at all.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_BOTTOM, INVENTORY_TOP,
  DIALOGUE_TOP, DIALOGUE_HEIGHT,
  SLOT_SIZE, SLOT_GAP, SLOT_START_X, SLOT_Y, GROUND_Y,
  SHIMMER_PERIOD, PALETTE, TITLE, SUBTITLE,
} from './config.js';
import { SCENES, ITEMS, OBJECTIVE_TEXT } from './data.js';
import { currentLine, objective } from './state.js';

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------- scenes

function paintSky(ctx, colors) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, SCENE_BOTTOM, [
    [0, colors[0]], [0.55, colors[1]], [1, colors[2]],
  ]);
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_BOTTOM);
}

function paintStars(ctx, count, seed) {
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i += 1) {
    const x = rand() * CANVAS_WIDTH;
    const y = rand() * 240;
    const r = rand() * 1.6 + 0.6;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, r, '#ffeec2');
  }
  ctx.globalAlpha = 1;
}

function paintSea(ctx, y, height) {
  ctx.fillStyle = gradient(ctx, 0, y, 0, y + height, [
    [0, PALETTE.seaLight], [1, PALETTE.seaDeep],
  ]);
  ctx.fillRect(0, y, CANVAS_WIDTH, height);
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 40) {
      const yy = y + 18 + row * 22 + Math.sin(x * 0.02 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function paintMoon(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 90);
  glow.addColorStop(0, 'rgba(255, 240, 200, 0.85)');
  glow.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, y - 90, 180, 180);
  circle(ctx, x, y, 34, '#ffefc4');
  circle(ctx, x - 12, y - 8, 7, '#e8d49a');
  circle(ctx, x + 10, y + 12, 5, '#e8d49a');
}

function paintCottage(ctx, state) {
  paintSky(ctx, SCENES.cottage.sky);
  // Wooden plank walls.
  rect(ctx, 0, 0, CANVAS_WIDTH, SCENE_BOTTOM, PALETTE.woodDark);
  for (let y = 0; y < SCENE_BOTTOM; y += 46) {
    rect(ctx, 0, y, CANVAS_WIDTH, 3, 'rgba(0,0,0,0.35)');
    rect(ctx, 0, y + 3, CANVAS_WIDTH, 2, 'rgba(255,220,160,0.08)');
  }
  for (let x = 0; x < CANVAS_WIDTH; x += 160) {
    rect(ctx, x, 0, 3, SCENE_BOTTOM, 'rgba(0,0,0,0.25)');
  }
  // Floorboards.
  ctx.fillStyle = gradient(ctx, 0, 420, 0, SCENE_BOTTOM, [
    [0, PALETTE.woodMid], [1, '#33241a'],
  ]);
  ctx.fillRect(0, 420, CANVAS_WIDTH, SCENE_BOTTOM - 420);
  for (let x = 0; x < CANVAS_WIDTH; x += 90) {
    rect(ctx, x, 420, 2, SCENE_BOTTOM - 420, 'rgba(0,0,0,0.3)');
  }
  // Window with rain and the grey sea beyond.
  rect(ctx, 48, 102, 206, 186, '#1c2f4a');
  rect(ctx, 56, 110, 190, 170, '#33507a');
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const rx = 70 + i * 22;
    ctx.beginPath();
    ctx.moveTo(rx, 120);
    ctx.lineTo(rx - 8, 270);
    ctx.stroke();
  }
  rect(ctx, 44, 98, 214, 12, PALETTE.woodLight);
  rect(ctx, 44, 284, 214, 12, PALETTE.woodLight);
  rect(ctx, 146, 98, 10, 198, PALETTE.woodLight);
  // Fireplace, left, with a warm glow.
  const fireGlow = ctx.createRadialGradient(120, 410, 10, 120, 410, 220);
  fireGlow.addColorStop(0, 'rgba(255, 170, 60, 0.5)');
  fireGlow.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(0, 190, 340, 370);
  rect(ctx, 60, 270, 150, 190, '#5a4a42');
  rect(ctx, 76, 360, 118, 100, '#241812');
  ellipse(ctx, 135, 432, 28, 34, '#ff9a2e');
  ellipse(ctx, 135, 438, 16, 24, '#ffd97a');
  rect(ctx, 48, 258, 174, 18, '#3a2c22');
  // Rug under the cat.
  ellipse(ctx, 675, 480, 150, 26, '#7a2e2e');
  ellipse(ctx, 675, 480, 118, 18, '#a34a3a');
  // Workbench with the keeper's log and tools.
  rect(ctx, 400, 360, 180, 18, PALETTE.woodLight);
  rect(ctx, 412, 378, 14, 72, PALETTE.woodDark);
  rect(ctx, 554, 378, 14, 72, PALETTE.woodDark);
  rect(ctx, 430, 336, 60, 24, '#e8d9b0');
  rect(ctx, 500, 340, 46, 20, '#8a8f96');
  circle(ctx, 540, 348, 6, PALETTE.brass);
  // Shelf with the oil can.
  rect(ctx, 220, 300, 150, 12, PALETTE.woodLight);
  if (!state.flags['oil-taken']) {
    rect(ctx, 252, 240, 54, 60, '#5d6b7a');
    rect(ctx, 252, 228, 54, 14, '#7d8a99');
    ellipse(ctx, 306, 246, 16, 8, '#7d8a99');
    rect(ctx, 300, 222, 8, 20, '#9aa5b1');
  }
  // Brass key on its hook by the door.
  rect(ctx, 1000, 150, 10, 90, PALETTE.woodLight);
  circle(ctx, 1005, 246, 5, '#3a2c22');
  if (!state.flags['key-taken']) {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(1005, 268, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1005, 280);
    ctx.lineTo(1005, 312);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1005, 300);
    ctx.lineTo(1020, 300);
    ctx.moveTo(1005, 310);
    ctx.lineTo(1018, 310);
    ctx.stroke();
  }
  // The door to the cliff, rain beyond its round window.
  rect(ctx, 1108, 170, 118, 270, '#3a2416');
  rect(ctx, 1122, 186, 90, 234, '#54341e');
  circle(ctx, 1167, 250, 26, '#33507a');
  ctx.strokeStyle = 'rgba(220,235,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1150, 232);
  ctx.lineTo(1180, 268);
  ctx.stroke();
  circle(ctx, 1206, 330, 6, PALETTE.brass);
  // Miso the cat, curled on the rug.
  ellipse(ctx, 675, 460, 62, 26, '#e8a34a');
  circle(ctx, 622, 445, 24, '#e8a34a');
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath();
  ctx.moveTo(606, 430); ctx.lineTo(600, 408); ctx.lineTo(616, 426);
  ctx.moveTo(634, 428); ctx.lineTo(640, 406); ctx.lineTo(644, 428);
  ctx.fill();
  ctx.strokeStyle = '#b97a2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(700, 468, 26, Math.PI, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 614, 442, 3, '#2b2118');
  circle(ctx, 630, 442, 3, '#2b2118');
  // Hanging lantern over the workbench.
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(490, 0);
  ctx.lineTo(490, 60);
  ctx.stroke();
  const lg = ctx.createRadialGradient(490, 90, 4, 490, 90, 70);
  lg.addColorStop(0, 'rgba(255, 217, 122, 0.8)');
  lg.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(420, 20, 140, 140);
  rect(ctx, 472, 72, 36, 40, '#2b2118');
  rect(ctx, 478, 78, 24, 28, PALETTE.lampGlow);
}

function paintCliff(ctx, state) {
  paintSky(ctx, SCENES.cliff.sky);
  paintStars(ctx, 60, 12345);
  paintMoon(ctx, 1080, 110);
  paintSea(ctx, 340, SCENE_BOTTOM - 340);
  // The lighthouse tower, dark against the sky.
  ctx.fillStyle = '#2c3247';
  ctx.beginPath();
  ctx.moveTo(1090, 360); ctx.lineTo(1120, 120); ctx.lineTo(1180, 120); ctx.lineTo(1210, 360);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 1108, 96, 84, 26, '#2c3247');
  circle(ctx, 1150, 96, 12, state.flags['lamp-lit'] ? PALETTE.lampGlow : '#4a5a86');
  if (state.flags['lamp-lit']) {
    const beam = ctx.createLinearGradient(1150, 96, 700, 60);
    beam.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
    beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1150, 84); ctx.lineTo(700, 20); ctx.lineTo(700, 150); ctx.lineTo(1150, 108);
    ctx.closePath();
    ctx.fill();
  }
  // Cliff rock the path runs along.
  ctx.fillStyle = gradient(ctx, 0, 360, 0, SCENE_BOTTOM, [
    [0, '#3d3a44'], [1, '#232028'],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, 370);
  ctx.lineTo(340, 350); ctx.lineTo(620, 380); ctx.lineTo(900, 360);
  ctx.lineTo(CANVAS_WIDTH, 390);
  ctx.lineTo(CANVAS_WIDTH, SCENE_BOTTOM); ctx.lineTo(0, SCENE_BOTTOM);
  ctx.closePath();
  ctx.fill();
  // The old chest, half-buried in the grass.
  ellipse(ctx, 225, 470, 100, 16, '#2e4a2e');
  rect(ctx, 140, 400, 170, 80, '#5a3a22');
  ctx.beginPath();
  ctx.ellipse(225, 400, 85, 34, 0, Math.PI, 0);
  ctx.fillStyle = '#6b4a2f';
  ctx.fill();
  rect(ctx, 210, 392, 30, 88, '#3a2c22');
  if (state.flags['chest-open']) {
    ctx.save();
    ctx.translate(225, 400);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-85, -34, 170, 30);
    ctx.restore();
    rect(ctx, 190, 420, 70, 26, '#f4e3b8');
  } else {
    circle(ctx, 225, 436, 12, PALETTE.brass);
    rect(ctx, 221, 436, 8, 14, '#7a5a1e');
  }
  // The rusted gate and the stairs beyond it.
  rect(ctx, 556, 190, 16, 250, '#4a4a52');
  rect(ctx, 730, 190, 16, 250, '#4a4a52');
  if (state.flags['gate-oiled']) {
    // Swung open: the leaf leans out to the left of its hinge.
    ctx.save();
    ctx.translate(556, 190);
    ctx.rotate(0.85);
    ctx.fillStyle = '#6a6a72';
    ctx.fillRect(0, 0, 190, 250);
    ctx.fillStyle = '#4a4a52';
    for (let y = 20; y < 240; y += 34) ctx.fillRect(0, y, 190, 8);
    ctx.restore();
  } else {
    for (let y = 210; y < 430; y += 34) {
      rect(ctx, 556, y, 190, 8, '#6e3b22');
    }
  }
  rect(ctx, 540, 176, 222, 18, '#3a3a42');
  // Stone stairs up to the lamp room.
  for (let i = 0; i < 6; i += 1) {
    rect(ctx, 1080 + i * 4, 440 - i * 34, 130 - i * 4, 20, i % 2 ? '#5a5a66' : '#4a4a56');
  }
  // The cottage door back inside.
  rect(ctx, 30, 340, 110, 130, '#3a2416');
  rect(ctx, 42, 352, 86, 118, '#54341e');
  circle(ctx, 120, 428, 5, PALETTE.brass);
  // The seagull on its post.
  rect(ctx, 1000, 210, 10, 60, '#4a3a2a');
  ellipse(ctx, 1005, 195, 42, 20, '#e8e8e8');
  circle(ctx, 1038, 182, 14, '#e8e8e8');
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath();
  ctx.moveTo(1050, 180); ctx.lineTo(1066, 184); ctx.lineTo(1050, 188);
  ctx.fill();
  circle(ctx, 1042, 178, 2, '#2b2118');
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(990, 190);
  ctx.quadraticCurveTo(960, 150, 930, 165);
  ctx.stroke();
}

function paintLampRoom(ctx, state) {
  paintSky(ctx, SCENES.lamp.sky);
  paintStars(ctx, 40, 777);
  // Round stone room.
  rect(ctx, 0, 0, CANVAS_WIDTH, SCENE_BOTTOM, '#2e3247');
  for (let y = 0; y < SCENE_BOTTOM; y += 52) {
    rect(ctx, 0, y, CANVAS_WIDTH, 2, 'rgba(0,0,0,0.3)');
  }
  ellipse(ctx, 640, 500, 560, 60, '#3d3a44');
  // Dawn window: grey sea and a waiting ship.
  rect(ctx, 68, 92, 226, 246, '#1c2f4a');
  rect(ctx, 76, 100, 210, 230, '#6a7a8c');
  rect(ctx, 76, 260, 210, 70, '#3a4a5e');
  rect(ctx, 150, 300, 60, 14, '#2b2118');
  rect(ctx, 172, 282, 8, 20, '#2b2118');
  rect(ctx, 146, 292, 68, 6, '#2b2118');
  rect(ctx, 72, 92, 218, 10, '#4a4a56');
  rect(ctx, 72, 334, 218, 10, '#4a4a56');
  rect(ctx, 176, 92, 10, 252, '#4a4a56');
  // The great lamp on its brass pedestal.
  rect(ctx, 590, 360, 100, 90, '#3a2c22');
  rect(ctx, 560, 350, 160, 16, PALETTE.brass);
  rect(ctx, 600, 290, 80, 62, '#2b2118');
  circle(ctx, 640, 270, 62, '#1a1a22');
  if (state.flags['lens-in']) {
    circle(ctx, 640, 270, 52, 'rgba(191, 227, 234, 0.85)');
    circle(ctx, 640, 270, 34, 'rgba(255, 255, 255, 0.5)');
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(600, 240); ctx.lineTo(680, 300);
    ctx.moveTo(680, 240); ctx.lineTo(600, 300);
    ctx.stroke();
  }
  if (state.flags['lamp-lit']) {
    const glow = ctx.createRadialGradient(640, 270, 10, 640, 270, 320);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.9)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(320, -50, 640, 640);
    circle(ctx, 640, 270, 46, '#fff3c4');
    const beam = ctx.createLinearGradient(640, 270, 1180, 200);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 240); ctx.lineTo(1180, 120); ctx.lineTo(1180, 320); ctx.lineTo(640, 300);
    ctx.closePath();
    ctx.fill();
  } else if (state.flags['lamp-oiled']) {
    circle(ctx, 640, 270, 40, 'rgba(255, 200, 100, 0.25)');
  }
  // Brass crank on the wall.
  circle(ctx, 961, 395, 44, '#3a2c22');
  circle(ctx, 961, 395, 30, PALETTE.brass);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(961, 395);
  ctx.lineTo(961 + Math.cos(state.time * 0.6) * 52, 395 + Math.sin(state.time * 0.6) * 52);
  ctx.stroke();
  circle(ctx, 961, 395, 8, '#7a5a1e');
  // The keeper's logbook on its stand.
  rect(ctx, 300, 440, 130, 14, '#4a3220');
  rect(ctx, 356, 454, 12, 30, '#4a3220');
  rect(ctx, 316, 402, 98, 38, '#e8d9b0');
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(326, 414 + i * 9);
    ctx.lineTo(404, 414 + i * 9);
    ctx.stroke();
  }
  // Stairs down.
  for (let i = 0; i < 5; i += 1) {
    rect(ctx, 1120 + i * 3, 460 - i * 26, 110 - i * 3, 16, i % 2 ? '#5a5a66' : '#4a4a56');
  }
}

// ---------------------------------------------------------------- the hero

function paintHero(ctx, state) {
  const x = state.heroX;
  const bob = state.walkTarget !== null ? Math.abs(Math.sin(state.walkPhase)) * 4 : Math.sin(state.time * 2) * 1.5;
  const y = GROUND_Y - bob;
  // Soft shadow.
  ellipse(ctx, x, GROUND_Y + 8, 34, 8, 'rgba(0,0,0,0.35)');
  // Cloak.
  ctx.fillStyle = PALETTE.heroCloak;
  ctx.beginPath();
  ctx.moveTo(x, y - 96);
  ctx.lineTo(x - 26, y - 6);
  ctx.lineTo(x + 26, y - 6);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  circle(ctx, x, y - 104, 20, PALETTE.heroCloak);
  circle(ctx, x + state.facing * 4, y - 102, 13, PALETTE.heroSkin);
  // Keeper's cap.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y - 112, 15, Math.PI, 0);
  ctx.fill();
  rect(ctx, x - 17, y - 114, 34, 5, PALETTE.brass);
  // Eyes.
  circle(ctx, x + state.facing * 8, y - 104, 2, '#2b2118');
  // Lantern in hand, glowing warm.
  const lg = ctx.createRadialGradient(x + state.facing * 30, y - 52, 2, x + state.facing * 30, y - 52, 42);
  lg.addColorStop(0, 'rgba(255, 217, 122, 0.7)');
  lg.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x + state.facing * 30 - 42, y - 94, 84, 84);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + state.facing * 18, y - 62);
  ctx.lineTo(x + state.facing * 30, y - 52);
  ctx.stroke();
  rect(ctx, x + state.facing * 30 - 7, y - 62, 14, 20, '#2b2118');
  rect(ctx, x + state.facing * 30 - 4, y - 58, 8, 12, PALETTE.lampGlow);
}

// ---------------------------------------------------------------- overlays

function paintHotspotMarkers(ctx, state) {
  const scene = SCENES[state.scene];
  const pulse = 0.55 + 0.45 * Math.sin((state.time / SHIMMER_PERIOD) * Math.PI * 2);
  for (const spot of scene.hotspots) {
    if (spot.once && state.flags[`${spot.id}-taken`]) continue;
    if (spot.verb === 'take' && state.inventory.includes(spot.item)) continue;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const isHover = state.hovered === spot.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.35 + pulse * 0.4;
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
    ctx.setLineDash([]);
    // Sparkle at the hotspot's corner.
    const sx = spot.x + spot.w - 6;
    const sy = spot.y + 6;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 8 - pulse * 3);
    ctx.lineTo(sx + 3, sy);
    ctx.lineTo(sx, sy + 8 + pulse * 3);
    ctx.lineTo(sx - 3, sy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (isHover) {
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(spot.label).width + 18;
      rect(ctx, cx - w / 2, spot.y - 30, w, 24, 'rgba(20, 16, 10, 0.85)');
      text(ctx, spot.label, cx, spot.y - 13, 15, PALETTE.parchment, 'center', true);
    }
  }
}

function paintItemIcon(ctx, itemId, x, y, size) {
  const item = ITEMS[itemId];
  if (!item) return;
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'brass-key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(32, 22, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 33); ctx.lineTo(32, 56);
    ctx.moveTo(32, 48); ctx.lineTo(44, 48);
    ctx.moveTo(32, 56); ctx.lineTo(42, 56);
    ctx.stroke();
  } else if (itemId === 'oil-can') {
    ctx.fillStyle = '#7d8a99';
    ctx.fillRect(14, 26, 36, 28);
    ctx.fillRect(14, 18, 36, 10);
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.moveTo(50, 30); ctx.lineTo(60, 22); ctx.lineTo(60, 34); ctx.lineTo(50, 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(24, 12, 8, 8);
  } else if (itemId === 'glass-lens') {
    ctx.fillStyle = 'rgba(191, 227, 234, 0.9)';
    ctx.beginPath();
    ctx.ellipse(32, 32, 20, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(32, 32, 20, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, 24); ctx.lineTo(30, 16);
    ctx.moveTo(24, 40); ctx.lineTo(36, 48);
    ctx.stroke();
  }
  ctx.restore();
}

function paintInventory(ctx, state) {
  rect(ctx, 0, INVENTORY_TOP, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_TOP, '#241a12');
  rect(ctx, 0, INVENTORY_TOP, CANVAS_WIDTH, 4, PALETTE.brass);
  text(ctx, 'SATCHEL', 48, INVENTORY_TOP + 22, 13, PALETTE.brassLight, 'left', true);
  for (let i = 0; i < 8; i += 1) {
    const x = SLOT_START_X + i * (SLOT_SIZE + SLOT_GAP);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    rect(ctx, x, SLOT_Y, SLOT_SIZE, SLOT_SIZE, selected ? '#6b4a2f' : '#3a2c22');
    ctx.strokeStyle = selected ? PALETTE.brassLight : '#6b4a2f';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(x, SLOT_Y, SLOT_SIZE, SLOT_SIZE);
    if (itemId) paintItemIcon(ctx, itemId, x, SLOT_Y, SLOT_SIZE);
  }
  if (state.selectedItem) {
    text(ctx, `Using: ${ITEMS[state.selectedItem].name} — click a hotspot, or press Esc to put it away.`,
      SLOT_START_X, SLOT_Y + SLOT_SIZE + 14, 12, PALETTE.parchment);
  } else if (state.inventory.length > 0) {
    text(ctx, 'Click an object to pick it up, then click a hotspot to use it.',
      SLOT_START_X, SLOT_Y + SLOT_SIZE + 14, 12, '#b8a888');
  }
  // Objective on the right.
  const obj = OBJECTIVE_TEXT[objective(state)];
  text(ctx, 'TASK', 1000, INVENTORY_TOP + 22, 13, PALETTE.brassLight, 'left', true);
  ctx.font = '15px Georgia, serif';
  const lines = wrapText(ctx, obj, 260);
  lines.forEach((line, i) => text(ctx, line, 1000, INVENTORY_TOP + 44 + i * 18, 15, PALETTE.parchment));
}

function paintDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const x = 40;
  const y = DIALOGUE_TOP;
  const w = CANVAS_WIDTH - 80;
  const h = DIALOGUE_HEIGHT;
  rect(ctx, x, y, w, h, 'rgba(24, 18, 12, 0.92)');
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  text(ctx, line.speaker, x + 20, y + 28, 16, PALETTE.brassLight, 'left', true);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  const lines = wrapText(ctx, line.text, w - 40);
  lines.forEach((row, i) => {
    ctx.fillText(row, x + 20, y + 56 + i * 26);
  });
  if (state.dialogue.length > 1) {
    text(ctx, 'click to continue ▸', x + w - 20, y + h - 12, 13, '#b8a888', 'right');
  } else {
    text(ctx, 'click to close', x + w - 20, y + h - 12, 13, '#b8a888', 'right');
  }
}

function paintTopBar(ctx, state) {
  const scene = SCENES[state.scene];
  rect(ctx, 0, 0, CANVAS_WIDTH, 34, 'rgba(16, 12, 8, 0.72)');
  text(ctx, TITLE, 16, 23, 16, PALETTE.parchment, 'left', true);
  text(ctx, `— ${scene.name}`, 16 + ctx.measureText(TITLE).width + 14, 23, 15, '#b8a888');
  text(ctx, state.won ? '★ the light is back ★' : 'click a glowing hotspot • Tab cycles • M sound',
    CANVAS_WIDTH - 16, 23, 13, '#b8a888', 'right');
}

function paintWinBanner(ctx, state) {
  ctx.fillStyle = 'rgba(10, 8, 4, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_BOTTOM);
  // A ribbon low across the room, so the lit lamp and its beam stay visible.
  const w = 660;
  const h = 180;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = 320;
  rect(ctx, x, y, w, h, 'rgba(24, 18, 10, 0.96)');
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  text(ctx, 'THE LIGHT IS BACK!', x + w / 2, y + 54, 34, PALETTE.lampGlow, 'center', true);
  text(ctx, 'Marrow Bay is safe — the ships can find their way home.',
    x + w / 2, y + 92, 17, PALETTE.parchment, 'center');
  text(ctx, 'Thank you for playing. Press R to play again.',
    x + w / 2, y + 124, 14, '#b8a888', 'center');
  text(ctx, '★  Wren, Apprentice Keeper  ★', x + w / 2, y + 156, 14, PALETTE.brassLight, 'center');
}

// ---------------------------------------------------------------- entry

export function render(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.scene === 'cottage') paintCottage(ctx, state);
  else if (state.scene === 'cliff') paintCliff(ctx, state);
  else paintLampRoom(ctx, state);
  paintHero(ctx, state);
  paintHotspotMarkers(ctx, state);
  paintTopBar(ctx, state);
  paintInventory(ctx, state);
  paintDialogue(ctx, state);
  if (state.won) paintWinBanner(ctx, state);
  // Vignette to make it feel painted.
  const v = ctx.createRadialGradient(
    CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.45,
    CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, CANVAS_HEIGHT * 0.95,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}
