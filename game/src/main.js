// Gull Rock Light in the browser: a canvas, a mouse, and Wrenna's boots.
// Clicking a hotspot sends her walking to it; when she arrives, the story
// rules (story.js) decide what happens. Clicking the floor just walks.
// The ?shot=start|play|end scenes stage the game at three honest moments
// for the screenshots in shots.json — the same code a player gets.

import { createStory, hotspotsFor, hotspotById, interact, chooseItem } from './story.js';
import { paintFrame, VIEW } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

let story = createStory();
let wren = { x: 190, y: 447, face: 1 };
let walkTo = null; // {x, y, hotspotId|null}
let hoverId = null;
let hoverItem = null;

function stageShot(name) {
  if (name === 'play') {
    story.carried = ['key', 'flask'];
    story.doorOpen = true;
    story.scene = 'tower';
    story.reservoirFull = true;
    story.line = {
      who: 'Wrenna',
      text: 'The reservoir is full to the brim. One match now — one held breath — and Gull Rock wakes up.',
    };
    wren = { x: 402, y: 450, face: 1 };
  } else if (name === 'end') {
    story.carried = ['key', 'flask'];
    story.doorOpen = true;
    story.scene = 'tower';
    story.reservoirFull = true;
    story.lampLit = true;
    story.finished = true;
    story.line = { who: 'Wrenna', text: 'A match struck on the iron, one held breath — and the wick catches. Gull Rock wakes up.' };
    wren = { x: 402, y: 450, face: 1 };
  }
}
if (shot) stageShot(shot);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.H,
  };
}

function hotspotAt(x, y) {
  return (
    hotspotsFor(story.scene).find(
      (h) => x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h,
    ) ?? null
  );
}

function itemAt(x, y) {
  if (y < VIEW.BAG_Y + 20 || y > VIEW.BAG_Y + 58) return null;
  const slots = ['key', 'flask'];
  for (let i = 0; i < slots.length; i++) {
    const sx = 18 + i * 66;
    if (x >= sx && x <= sx + 56) return slots[i];
  }
  return null;
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  const spot = y < VIEW.SCENE_H ? hotspotAt(x, y) : null;
  hoverId = spot ? spot.id : null;
  hoverItem = itemAt(x, y);
  canvas.style.cursor = hoverId || hoverItem ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const { x, y } = toGameCoords(event);
  if (story.finished) {
    story = createStory();
    wren = { x: 190, y: 447, face: 1 };
    walkTo = null;
    return;
  }
  const item = itemAt(x, y);
  if (item) {
    chooseItem(story, item);
    return;
  }
  if (y >= VIEW.SCENE_H) return;
  const spot = hotspotAt(x, y);
  if (spot) {
    walkTo = { x: spot.stand.x, y: spot.stand.y, hotspotId: spot.id };
  } else {
    walkTo = { x: Math.min(Math.max(x, 30), 930), y: Math.min(Math.max(y, 428), 452), hotspotId: null };
  }
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') story.selected = null;
  if ((event.key === 'r' || event.key === 'R') && story.finished) {
    story = createStory();
    wren = { x: 190, y: 447, face: 1 };
    walkTo = null;
  }
});

const SPEED = 235; // design pixels per second, a keeper's unhurried stride
let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (walkTo) {
    const dx = walkTo.x - wren.x;
    const dy = walkTo.y - wren.y;
    const dist = Math.hypot(dx, dy);
    const step = SPEED * dt;
    if (dist <= step || dist < 3) {
      wren.x = walkTo.x;
      wren.y = walkTo.y;
      const id = walkTo.hotspotId;
      walkTo = null;
      if (id) {
        const before = story.scene;
        interact(story, id);
        // Stepping through the tower door (or down the stairs) changes the
        // room under her feet: set her down at the matching threshold.
        if (story.scene !== before) {
          if (story.scene === 'tower') wren = { x: 848, y: 450, face: -1 };
          else wren = { x: 606, y: 448, face: -1 };
        }
      }
    } else {
      wren.x += (dx / dist) * step;
      wren.y += (dy / dist) * step;
      wren.face = dx >= 0 ? 1 : -1;
    }
  }
  paintFrame(ctx, {
    story,
    wrenX: wren.x,
    wrenY: wren.y,
    face: wren.face,
    hoverId,
    hoverItem,
    t: now / 1000,
    seed,
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
