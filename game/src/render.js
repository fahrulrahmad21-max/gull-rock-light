// The painting of Gull Rock Light: two candle-lit rooms against a storm,
// drawn fresh on a canvas every frame. Static speckle (wall grain, stars,
// spray) comes from a seeded generator, so a seed always paints the same
// room; flame, rain, glints and the great beam move with the clock.

import { hotspotsFor, ITEMS } from './story.js';
import { makeRng } from './rng.js';

export const VIEW = { W: 960, H: 600, SCENE_H: 456, LINE_Y: 456, BAG_Y: 536 };

const INK = '#0d0f14';
const BRASS = '#c9a227';
const PARCH = '#e8dcc0';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  return g;
}

/** Wrap `text` to `maxWidth` under the canvas' current font. */
function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A four-point glint, the game's quiet way of saying "this can be used". */
function glint(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
  ctx.restore();
}

function rainStreaks(ctx, clip, t, rng, count) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(clip.x, clip.y, clip.w, clip.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,215,235,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const bx = clip.x + rng.range(0, clip.w);
    const speed = rng.range(160, 300);
    const by = clip.y + ((rng.range(0, clip.h) + t * speed) % clip.h);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 4, by + 13);
  }
  ctx.stroke();
  ctx.restore();
}

function seaAndBoat(ctx, box, t, rng, boatAway) {
  // Sky and sea through glass: a hard night, whitecaps worrying the rocks.
  const sky = lin(ctx, 0, box.y, 0, box.y + box.h);
  sky.addColorStop(0, '#131c2e');
  sky.addColorStop(0.55, '#1d2c44');
  sky.addColorStop(0.56, '#0a1420');
  sky.addColorStop(1, '#0a1420');
  ctx.fillStyle = sky;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  // Stars the storm has not quite drowned.
  ctx.fillStyle = 'rgba(230,238,250,0.7)';
  for (let i = 0; i < 26; i++) {
    if (rng.chance(0.6)) ctx.fillRect(box.x + rng.range(0, box.w), box.y + rng.range(0, box.h * 0.4), 1.6, 1.6);
  }
  // Whitecaps.
  ctx.strokeStyle = 'rgba(215,232,242,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 22; i++) {
    const cx = box.x + rng.range(0, box.w);
    const cy = box.y + box.h * 0.62 + rng.range(0, box.h * 0.34);
    const wob = Math.sin(t * 1.7 + cx) * 2;
    ctx.moveTo(cx - 7, cy + wob);
    ctx.quadraticCurveTo(cx, cy - 3 + wob, cx + 7, cy + wob);
  }
  ctx.stroke();
  // The rocks, mid-right, black and patient.
  ctx.fillStyle = '#05080d';
  ctx.beginPath();
  ctx.moveTo(box.x + box.w * 0.58, box.y + box.h);
  ctx.lineTo(box.x + box.w * 0.68, box.y + box.h * 0.66);
  ctx.lineTo(box.x + box.w * 0.76, box.y + box.h * 0.8);
  ctx.lineTo(box.x + box.w * 0.83, box.y + box.h * 0.6);
  ctx.lineTo(box.x + box.w * 0.94, box.y + box.h);
  ctx.closePath();
  ctx.fill();
  // The Petrel: two ragged sails and a stern lantern. When the light is lit
  // she rides further off and smaller — bearing away.
  const bx = box.x + box.w * (boatAway ? 0.3 : 0.16);
  const by = box.y + box.h * (boatAway ? 0.6 : 0.64);
  const s = boatAway ? 0.62 : 0.85;
  ctx.fillStyle = '#04070c';
  ctx.beginPath();
  ctx.moveTo(bx - 20 * s, by);
  ctx.lineTo(bx + 22 * s, by);
  ctx.lineTo(bx + 14 * s, by + 7 * s);
  ctx.lineTo(bx - 12 * s, by + 7 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx, by - 34 * s);
  ctx.lineTo(bx + 15 * s, by - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx - 2 * s, by);
  ctx.lineTo(bx - 2 * s, by - 26 * s);
  ctx.lineTo(bx - 14 * s, by - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(bx + 15 * s, by - 4 * s, 2.4, 2.4);
  ctx.restore();
}

function paintCottage(ctx, story, t, seed) {
  const rng = makeRng(seed);
  // Walls: peat-brown plaster over a cold floor line.
  const wall = lin(ctx, 0, 0, 0, VIEW.SCENE_H);
  wall.addColorStop(0, '#2b2019');
  wall.addColorStop(0.75, '#3a2b1f');
  wall.addColorStop(1, '#241a12');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  // Wall grain.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 260; i++) ctx.fillRect(rng.range(0, 960), rng.range(0, 400), rng.range(1, 3), 1.2);
  // Floor boards.
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(0, 404, 960, 52);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let x = 20; x < 960; x += 74) {
    ctx.beginPath();
    ctx.moveTo(x, 404);
    ctx.lineTo(x - 12, 456);
    ctx.stroke();
  }
  // A braided rug under the table.
  ctx.fillStyle = '#5d2f28';
  rr(ctx, 268, 428, 240, 20, 9);
  ctx.fill();
  ctx.fillStyle = '#77502e';
  rr(ctx, 292, 432, 192, 12, 6);
  ctx.fill();

  // --- The hearth (left): stone, fire, a kettle on its hook. ---
  ctx.fillStyle = '#585048';
  rr(ctx, 66, 246, 176, 178, 6);
  ctx.fill();
  ctx.fillStyle = '#3d3831';
  rr(ctx, 84, 268, 140, 132, 5);
  ctx.fill();
  const flick = 0.82 + 0.18 * Math.sin(t * 11) * Math.sin(t * 5.3 + 1.7);
  const fire = ctx.createRadialGradient(154, 386, 4, 154, 386, 74 * flick);
  fire.addColorStop(0, 'rgba(255,214,120,0.95)');
  fire.addColorStop(0.4, 'rgba(240,130,40,0.75)');
  fire.addColorStop(1, 'rgba(120,30,10,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(74, 300, 160, 110);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(112, 392, 88, 10);
  ctx.fillStyle = '#0a0a0c';
  ctx.beginPath();
  ctx.ellipse(196, 322, 17, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(193, 288, 5, 22);
  // Mantel candle.
  ctx.fillStyle = '#e6ddc4';
  ctx.fillRect(104, 224, 7, 20);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.ellipse(107.5, 218, 3.4, 6 + Math.sin(t * 9) * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Storm window (centre): the sea, the rain, the Petrel far off. ---
  ctx.fillStyle = '#17110b';
  rr(ctx, 364, 76, 174, 188, 4);
  ctx.fill();
  seaAndBoat(ctx, { x: 372, y: 84, w: 158, h: 172 }, t, makeRng(seed + 5), story.lampLit);
  rainStreaks(ctx, { x: 372, y: 84, w: 158, h: 172 }, t, makeRng(seed + 9), 26);
  ctx.strokeStyle = '#17110b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(451, 84);
  ctx.lineTo(451, 256);
  ctx.moveTo(372, 170);
  ctx.lineTo(530, 170);
  ctx.stroke();

  // --- Table and the keeper's log. ---
  ctx.fillStyle = '#503a22';
  ctx.fillRect(284, 372, 132, 10);
  ctx.fillRect(296, 382, 9, 42);
  ctx.fillRect(396, 382, 9, 42);
  ctx.fillStyle = '#e9e0c8';
  ctx.beginPath();
  ctx.moveTo(306, 372);
  ctx.lineTo(350, 360);
  ctx.lineTo(394, 372);
  ctx.lineTo(350, 378);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,60,40,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(316, 366 + i * 4);
    ctx.lineTo(344, 362 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a2e22';
  rr(ctx, 402, 352, 15, 20, 3);
  ctx.fill();

  // --- The tower door: banded oak, ajar once the key has turned. ---
  ctx.fillStyle = '#120d08';
  rr(ctx, 548, 114, 118, 318, 5);
  ctx.fill();
  if (story.doorOpen) {
    const grad = lin(ctx, 560, 0, 660, 0);
    grad.addColorStop(0, '#060a12');
    grad.addColorStop(1, '#1c2a44');
    ctx.fillStyle = grad;
    rr(ctx, 560, 126, 94, 294, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,245,0.25)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(566, 400 - i * 62);
      ctx.lineTo(648, 400 - i * 62);
      ctx.stroke();
    }
    ctx.fillStyle = '#3d2c17';
    ctx.beginPath();
    ctx.moveTo(556, 122);
    ctx.lineTo(600, 140);
    ctx.lineTo(600, 404);
    ctx.lineTo(556, 428);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#4c3519';
    rr(ctx, 556, 122, 102, 302, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(556, 196, 102, 9);
    ctx.fillRect(556, 322, 102, 9);
    ctx.fillStyle = '#22242a';
    ctx.beginPath();
    ctx.arc(636, 282, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(630, 282, 12, 16);
  }
  // The key hook beside the door, and the key itself while it still hangs.
  ctx.fillStyle = '#22242a';
  ctx.fillRect(706, 148, 5, 16);
  if (!story.carried.includes('key')) drawKey(ctx, 714, 176, 0.9, -0.5);

  // --- The bunk (right): blanket, pillow, folded oilskin. ---
  ctx.fillStyle = '#33241a';
  rr(ctx, 776, 330, 158, 78, 6);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  rr(ctx, 782, 318, 146, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#d9d2bd';
  rr(ctx, 790, 306, 52, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#31435c';
  rr(ctx, 852, 344, 66, 20, 5);
  ctx.fill();
}

function paintTower(ctx, story, t, seed) {
  const rng = makeRng(seed + 31);
  // Curved stone walls, colder than the cottage.
  const wall = lin(ctx, 0, 0, 0, VIEW.SCENE_H);
  wall.addColorStop(0, '#171b26');
  wall.addColorStop(0.8, '#232936');
  wall.addColorStop(1, '#14161d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let y = 66; y < 420; y += 58) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 200; i++) ctx.fillRect(rng.range(0, 960), rng.range(0, 420), 2, 1.4);
  // Iron floor plates.
  ctx.fillStyle = '#1d212c';
  ctx.fillRect(0, 408, 960, 48);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  for (let x = 40; x < 960; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 408);
    ctx.lineTo(x, 456);
    ctx.stroke();
  }

  // --- The gallery glass (right): the whole storm, framed. ---
  ctx.fillStyle = '#0b0d12';
  rr(ctx, 628, 48, 268, 192, 8);
  ctx.fill();
  seaAndBoat(ctx, { x: 636, y: 56, w: 252, h: 176 }, t, makeRng(seed + 41), story.lampLit);
  rainStreaks(ctx, { x: 636, y: 56, w: 252, h: 176 }, t, makeRng(seed + 43), 40);
  ctx.strokeStyle = '#0b0d12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(762, 56);
  ctx.lineTo(762, 232);
  ctx.moveTo(636, 144);
  ctx.lineTo(888, 144);
  ctx.stroke();

  // --- Store shelf (left): jars, a spare wick, and the flask. ---
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(78, 276, 150, 10);
  ctx.fillRect(84, 196, 8, 84);
  ctx.fillRect(214, 196, 8, 84);
  ctx.fillStyle = 'rgba(190,200,190,0.35)';
  rr(ctx, 104, 232, 26, 44, 5);
  ctx.fill();
  rr(ctx, 140, 240, 20, 36, 5);
  ctx.fill();
  ctx.fillStyle = '#6d5a33';
  rr(ctx, 196, 244, 24, 32, 4);
  ctx.fill();
  if (!story.carried.includes('flask')) drawFlask(ctx, 168, 276, 1);
  else {
    ctx.strokeStyle = 'rgba(230,220,190,0.35)';
    ctx.beginPath();
    ctx.ellipse(168, 274, 15, 3.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // --- Stairs down (right): iron steps falling away into dark. ---
  ctx.fillStyle = '#0a0c10';
  ctx.beginPath();
  ctx.moveTo(776, 456);
  ctx.lineTo(776, 300);
  ctx.lineTo(934, 268);
  ctx.lineTo(934, 456);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#262c3a';
  for (let i = 0; i < 5; i++) ctx.fillRect(786, 316 + i * 27, 138 - i * 8, 8);

  // --- The great lantern (centre): brass, glass, and — at last — light. ---
  const cx = 480;
  // Pedestal and base.
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(cx - 66, 330, 132, 78);
  ctx.fillStyle = '#565d6e';
  ctx.fillRect(cx - 74, 322, 148, 12);
  ctx.fillStyle = BRASS;
  ctx.fillRect(cx - 88, 300, 176, 24);
  // Glass chamber.
  const glass = lin(ctx, 0, 84, 0, 300);
  if (story.lampLit) {
    glass.addColorStop(0, 'rgba(255,236,170,0.95)');
    glass.addColorStop(1, 'rgba(255,180,80,0.85)');
  } else {
    glass.addColorStop(0, 'rgba(120,150,180,0.20)');
    glass.addColorStop(1, 'rgba(60,80,110,0.28)');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(cx - 84, 92, 168, 208);
  // The burner and mantle.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(cx - 16, 236, 32, 64);
  if (story.lampLit) {
    const core = ctx.createRadialGradient(cx, 218, 2, cx, 218, 44 + Math.sin(t * 7) * 3);
    core.addColorStop(0, 'rgba(255,252,230,1)');
    core.addColorStop(0.5, 'rgba(255,205,100,0.9)');
    core.addColorStop(1, 'rgba(255,160,50,0)');
    ctx.fillStyle = core;
    ctx.fillRect(cx - 52, 160, 104, 116);
  } else {
    ctx.fillStyle = '#39404f';
    ctx.beginPath();
    ctx.ellipse(cx, 222, 13, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Reservoir band: brassy, and visibly fuller once Wrenna has poured.
  ctx.fillStyle = story.reservoirFull ? '#a87f24' : '#6d5a26';
  ctx.fillRect(cx - 84, 268, 168, 14);
  // Mullions and dome.
  ctx.strokeStyle = '#15171d';
  ctx.lineWidth = 6;
  for (const dx of [-84, -28, 28, 84]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 92);
    ctx.lineTo(cx + dx, 300);
    ctx.stroke();
  }
  ctx.fillStyle = '#22262f';
  ctx.beginPath();
  ctx.moveTo(cx - 96, 92);
  ctx.lineTo(cx, 40);
  ctx.lineTo(cx + 96, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 8, 24, 16, 20);

  // The beam, once lit: two slow wedges sweeping the murk.
  if (story.lampLit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const flip of [0, Math.PI]) {
      const a = t * 0.45 + flip;
      const grad = ctx.createRadialGradient(cx, 196, 10, cx, 196, 620);
      grad.addColorStop(0, 'rgba(255,230,150,0.34)');
      grad.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, 196);
      ctx.arc(cx, 196, 620, a - 0.16, a + 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const halo = ctx.createRadialGradient(cx, 196, 8, cx, 196, 240);
    halo.addColorStop(0, 'rgba(255,220,130,0.30)');
    halo.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 240, 0, 480, 436);
  }
}

/** The brass key, drawn hanging or held: bow, shaft and two teeth. */
export function drawKey(ctx, x, y, s, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -12, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(10, 16);
  ctx.moveTo(0, 26);
  ctx.lineTo(12, 26);
  ctx.stroke();
  ctx.restore();
}

/** The oil flask: green glass, a cork, and a dark fill of lamp oil. */
export function drawFlask(ctx, x, yBase, s) {
  ctx.save();
  ctx.translate(x, yBase);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(70,120,80,0.75)';
  ctx.beginPath();
  ctx.moveTo(-7, -34);
  ctx.lineTo(7, -34);
  ctx.lineTo(11, -18);
  ctx.quadraticCurveTo(17, -8, 15, 0);
  ctx.lineTo(-15, 0);
  ctx.quadraticCurveTo(-17, -8, -11, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(40,30,8,0.85)';
  ctx.fillRect(-13, -11, 26, 10);
  ctx.fillStyle = '#c8a165';
  ctx.fillRect(-5, -42, 10, 9);
  ctx.restore();
}

/** Wrenna herself: oilskin coat, ochre scarf, hood up, hand-lamp swinging. */
function paintWrenna(ctx, x, y, face, t) {
  const bob = Math.sin(t * 2.2) * 1.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);
  // Coat: a long bell of deep teal oilskin.
  ctx.fillStyle = '#274b52';
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.quadraticCurveTo(19, -84, 22, -30);
  ctx.quadraticCurveTo(24, -6, 27, 0);
  ctx.lineTo(-27, 0);
  ctx.quadraticCurveTo(-24, -8, -22, -32);
  ctx.quadraticCurveTo(-19, -84, 0, -88);
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#14100c';
  ctx.fillRect(-23, -38, 46, 6);
  ctx.fillStyle = BRASS;
  for (const dy of [-64, -52]) {
    ctx.beginPath();
    ctx.arc(0, dy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Scarf.
  ctx.fillStyle = '#c07f2e';
  ctx.beginPath();
  ctx.moveTo(-11, -86);
  ctx.lineTo(11, -86);
  ctx.lineTo(7, -70);
  ctx.lineTo(-7, -70);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(4, -70, 7, 20);
  // Head and hood.
  ctx.fillStyle = '#20343c';
  ctx.beginPath();
  ctx.arc(0, -98, 14, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(13, -84, 9, -80);
  ctx.lineTo(-9, -80);
  ctx.quadraticCurveTo(-13, -84, -13, -96);
  ctx.fill();
  ctx.fillStyle = '#d9a37e';
  ctx.beginPath();
  ctx.arc(0, -94, 8.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.arc(-3.4, -95, 1.15, 0, Math.PI * 2);
  ctx.arc(3.4, -95, 1.15, 0, Math.PI * 2);
  ctx.fill();
  // Arm and hand-lamp, swinging gently at her side.
  const swing = Math.sin(t * 2.2) * 3;
  ctx.strokeStyle = '#274b52';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, -72);
  ctx.quadraticCurveTo(26, -52, 27 + swing * 0.4, -38);
  ctx.stroke();
  ctx.save();
  ctx.translate(28 + swing * 0.4, -30);
  ctx.fillStyle = '#15171c';
  ctx.fillRect(-6, -8, 12, 15);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 17);
  glow.addColorStop(0, 'rgba(255,214,110,0.95)');
  glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-17, -17, 34, 34);
  ctx.restore();
  ctx.restore();
}

function paintDialogue(ctx, story) {
  ctx.fillStyle = '#171310';
  ctx.fillRect(0, VIEW.LINE_Y, VIEW.W, VIEW.BAG_Y - VIEW.LINE_Y);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, VIEW.LINE_Y, VIEW.W, 2);
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = '#d8b34a';
  ctx.fillText(story.line.who.toUpperCase(), 22, VIEW.LINE_Y + 24);
  ctx.font = '16.5px Georgia, serif';
  ctx.fillStyle = PARCH;
  const lines = wrap(ctx, story.line.text, 916);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 22, VIEW.LINE_Y + 48 + i * 21));
}

function paintInventory(ctx, story, hoverItem) {
  ctx.fillStyle = '#100d0a';
  ctx.fillRect(0, VIEW.BAG_Y, VIEW.W, VIEW.H - VIEW.BAG_Y);
  ctx.fillStyle = 'rgba(201,162,39,0.5)';
  ctx.fillRect(0, VIEW.BAG_Y, VIEW.W, 1.5);
  ctx.font = '600 11px Georgia, serif';
  ctx.fillStyle = '#9a8a68';
  ctx.fillText('CARRYING', 20, VIEW.BAG_Y + 16);
  const slots = ['key', 'flask'];
  slots.forEach((item, i) => {
    const x = 18 + i * 66;
    const y = VIEW.BAG_Y + 20;
    const held = story.carried.includes(item);
    const selected = story.selected === item;
    ctx.fillStyle = selected ? '#3a2f16' : '#1b1712';
    rr(ctx, x, y, 56, 38, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd95e' : hoverItem === item && held ? '#8a7433' : '#3d3423';
    ctx.lineWidth = selected ? 2.4 : 1.4;
    rr(ctx, x, y, 56, 38, 6);
    ctx.stroke();
    if (held) {
      if (item === 'key') drawKey(ctx, x + 28, y + 21, 0.62, 0.4);
      else drawFlask(ctx, x + 28, y + 33, 0.72);
    } else {
      ctx.fillStyle = 'rgba(230,220,190,0.16)';
      ctx.beginPath();
      ctx.arc(x + 28, y + 19, 9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(230,220,190,0.16)';
      ctx.stroke();
    }
  });
  ctx.font = '13.5px Georgia, serif';
  ctx.fillStyle = '#b7a888';
  const hint = story.selected
    ? `${ITEMS[story.selected].name} in hand — click where it belongs.`
    : story.finished
      ? 'The light is lit. The Petrel is safe.'
      : 'Click a thing to look at it. Select a carried thing, then click where it belongs.';
  ctx.fillText(hint, 176, VIEW.BAG_Y + 40);
}

/** Paint one whole frame. `view` carries the story plus presentation state. */
export function paintFrame(ctx, view) {
  const { story, t, seed } = view;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  if (story.scene === 'tower') paintTower(ctx, story, t, seed);
  else paintCottage(ctx, story, t, seed);

  // Hotspot glints, breathing slowly; the hovered one burns brighter.
  hotspotsFor(story.scene).forEach((spot, i) => {
    const cxp = spot.rect.x + spot.rect.w / 2;
    const cyp = spot.rect.y + 14;
    const hovered = view.hoverId === spot.id;
    const a = hovered ? 0.95 : 0.34 + 0.16 * Math.sin(t * 2 + i * 1.3);
    glint(ctx, cxp, cyp, hovered ? 9 : 6.5, a);
  });

  paintWrenna(ctx, view.wrenX, view.wrenY, view.face, t);

  // The hovered hotspot's name, on a small brass-rimmed chip.
  if (view.hoverId) {
    const spot = hotspotsFor(story.scene).find((h) => h.id === view.hoverId);
    if (spot) {
      ctx.font = '600 13px Georgia, serif';
      const w = ctx.measureText(spot.label).width + 20;
      const x = Math.min(Math.max(spot.rect.x + spot.rect.w / 2 - w / 2, 8), VIEW.W - w - 8);
      const y = Math.max(spot.rect.y - 34, 8);
      ctx.fillStyle = 'rgba(12,10,8,0.88)';
      rr(ctx, x, y, w, 24, 6);
      ctx.fill();
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 1.2;
      rr(ctx, x, y, w, 24, 6);
      ctx.stroke();
      ctx.fillStyle = '#f2e3b2';
      ctx.fillText(spot.label, x + 10, y + 16.5);
    }
  }

  paintDialogue(ctx, story);
  paintInventory(ctx, story, view.hoverItem);

  if (story.finished) {
    ctx.fillStyle = 'rgba(5,6,10,0.42)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
    ctx.fillStyle = PARCH;
    rr(ctx, 250, 128, 460, 176, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    rr(ctx, 258, 136, 444, 160, 8);
    ctx.stroke();
    ctx.fillStyle = '#2c2114';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Light Holds', 480, 182);
    ctx.font = '16.5px Georgia, serif';
    ctx.fillText('The Petrel passed Gull Rock at ten to eight,', 480, 220);
    ctx.fillText('all souls safe, the mail only slightly damp.', 480, 244);
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#6d5a33';
    ctx.fillText("— tonight's line in the keeper's log, written at last —", 480, 272);
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Click anywhere to keep the light again.', 480, 292);
    ctx.textAlign = 'left';
  }
}
