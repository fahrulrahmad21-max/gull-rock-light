// The story rules of Gull Rock Light, kept apart from the painting so the
// whole game can be played through in plain Node (no browser) by a test.
//
// Wrenna keeps the light on Gull Rock. A storm is up, the mail packet Petrel
// is running for the channel, and the great lantern is dark. The chain a
// player walks: take the brass key from its hook, unlock the tower door,
// climb, take the oil flask from the store shelf, fill the reservoir, and
// strike a match. Two carried things, eight-plus hotspots, one held breath.

export const ITEM_KEY = 'key';
export const ITEM_FLASK = 'flask';

export const ITEMS = {
  [ITEM_KEY]: { name: 'Brass Key', note: 'Cold, heavy, older than the tower stairs.' },
  [ITEM_FLASK]: { name: 'Oil Flask', note: 'Lamp oil for the great lantern.' },
};

// Hotspot rectangles live in the game's 960x456 scene space; `stand` is where
// Wrenna's feet settle while she deals with the thing.
const COTTAGE_HOTSPOTS = [
  { id: 'keyhook', label: 'Brass key on its hook', rect: { x: 692, y: 148, w: 62, h: 74 }, stand: { x: 716, y: 446 } },
  { id: 'hearth', label: 'The hearth', rect: { x: 66, y: 246, w: 176, h: 178 }, stand: { x: 268, y: 444 } },
  { id: 'window', label: 'Storm window', rect: { x: 372, y: 84, w: 158, h: 172 }, stand: { x: 452, y: 442 } },
  { id: 'logbook', label: "The keeper's log", rect: { x: 292, y: 322, w: 116, h: 62 }, stand: { x: 350, y: 448 } },
  { id: 'door', label: 'Tower door', rect: { x: 556, y: 122, w: 102, h: 302 }, stand: { x: 606, y: 448 } },
  { id: 'bunk', label: "Wrenna's bunk", rect: { x: 776, y: 292, w: 158, h: 116 }, stand: { x: 838, y: 446 } },
];

const TOWER_HOTSPOTS = [
  { id: 'flask', label: 'Oil flask on the store shelf', rect: { x: 84, y: 198, w: 138, h: 84 }, stand: { x: 158, y: 444 } },
  { id: 'lantern', label: 'The great lantern', rect: { x: 372, y: 52, w: 216, h: 288 }, stand: { x: 480, y: 450 } },
  { id: 'gallery', label: 'The gallery glass', rect: { x: 636, y: 56, w: 252, h: 176 }, stand: { x: 742, y: 446 } },
  { id: 'stairs', label: 'Stairs down', rect: { x: 776, y: 268, w: 158, h: 188 }, stand: { x: 848, y: 450 } },
];

export function hotspotsFor(scene) {
  return scene === 'tower' ? TOWER_HOTSPOTS : COTTAGE_HOTSPOTS;
}

export function hotspotById(scene, id) {
  return hotspotsFor(scene).find((h) => h.id === id) ?? null;
}

/** A fresh game, at dusk, with the light out and the Petrel on her way. */
export function createStory() {
  return {
    scene: 'cottage',
    carried: [],
    selected: null,
    doorOpen: false,
    reservoirFull: false,
    lampLit: false,
    finished: false,
    line: {
      who: 'Wrenna',
      text: 'Dusk, and the storm sitting on Gull Rock like a cat on a fence. The Petrel is due within the hour — and the great light is dark.',
    },
  };
}

function say(state, text, who = 'Wrenna') {
  state.line = { who, text };
  return state;
}

function take(state, item) {
  if (!state.carried.includes(item)) state.carried.push(item);
}

/** Select (or deselect) a carried thing in the inventory strip. */
export function chooseItem(state, item) {
  if (!state.carried.includes(item)) return state;
  state.selected = state.selected === item ? null : item;
  if (state.selected) say(state, `${ITEMS[item].name}. ${ITEMS[item].note} Now — where does it belong?`);
  return state;
}

/**
 * The one verb of the game: Wrenna turns her attention to a hotspot. If a
 * carried thing is selected she tries it on the hotspot; otherwise she looks,
 * takes, opens or climbs, as the thing allows.
 */
export function interact(state, hotspotId) {
  if (state.finished) return state;
  const spot = hotspotById(state.scene, hotspotId);
  if (!spot) return state;
  const using = state.selected;

  switch (spot.id) {
    case 'keyhook': {
      if (using) return say(state, 'No. The hook wants nothing but the key back, and the key is not going back tonight.');
      if (!state.carried.includes(ITEM_KEY)) {
        take(state, ITEM_KEY);
        return say(state, 'The brass key, cold as a fish. It has opened the tower door every night for eleven years.');
      }
      return say(state, 'The hook stands empty. The key is in my pocket, where it belongs.');
    }
    case 'hearth': {
      if (using === ITEM_FLASK) return say(state, 'Oil by the fire? The whole rock would go up like a torch. No.');
      if (using === ITEM_KEY) return say(state, 'The key is brass. It will not melt, and it will not help.');
      return say(state, 'The hearth ticks and settles. My tinderbox rides in my coat pocket, dry as toast. It always does.');
    }
    case 'window': {
      if (using) return say(state, 'The window wants nothing from my pockets. It wants the light lit, same as me.');
      if (state.lampLit) return say(state, 'The Petrel has the light now. She will make the harbour by midnight, and grumble about the weather in the morning post.');
      return say(state, 'Rain like thrown gravel. And there — the Petrel, running for the channel with her sails in rags. She is steering for a light that is not there.');
    }
    case 'logbook': {
      if (using) return say(state, 'Ink and oil do not mix, and neither do ink and keys. The log can wait for a dry hand.');
      return say(state, "Eleven years of entries, all in one hand: 'Wind NE. Sea rough. Light lit at dusk.' Tonight's line is still blank.");
    }
    case 'bunk': {
      if (using) return say(state, 'Nothing in my pockets will make that bunk any softer.');
      return say(state, 'No sleep till the light is lit. Keepers\u2019 rules — and the sea enforces them.');
    }
    case 'door': {
      if (state.doorOpen) {
        state.scene = 'tower';
        state.selected = null;
        return say(state, 'Up the iron stairs, into the smell of oil and hot brass.');
      }
      if (using === ITEM_KEY) {
        state.doorOpen = true;
        state.selected = null;
        return say(state, 'The lock turns like it is glad to. The tower door swings wide on the storm.');
      }
      if (using === ITEM_FLASK) return say(state, 'Pouring oil on a locked door is a remedy for nothing.');
      if (state.carried.includes(ITEM_KEY)) return say(state, 'Locked. The brass key in my pocket will want selecting first, before I ask the door anything.');
      return say(state, 'Locked fast against the storm. The key hangs on its hook by the door, as it has every night since the tower was built.');
    }
    case 'flask': {
      if (using) return say(state, 'The shelf wants nothing selected. It is the flask I am after.');
      if (!state.carried.includes(ITEM_FLASK)) {
        take(state, ITEM_FLASK);
        return say(state, 'Lamp oil, heavy and sweet-smelling. Enough in this flask to fill the reservoir to the brim.');
      }
      return say(state, 'The store shelf holds only dregs and dust now. The flask is with me.');
    }
    case 'lantern': {
      if (state.lampLit) return say(state, 'The great light turns, patient as the moon. Below, the Petrel is already bearing away from the rocks.');
      if (using === ITEM_FLASK) {
        if (state.reservoirFull) return say(state, 'The reservoir is full to the brim already. Any more and it would weep oil down the glass.');
        state.reservoirFull = true;
        state.selected = null;
        return say(state, 'She pours slow and steady. The reservoir takes the oil without a bubble to spare.');
      }
      if (using === ITEM_KEY) return say(state, 'The key opens doors. It will not coax a flame, and it will not fill a reservoir.');
      if (state.reservoirFull) {
        state.lampLit = true;
        state.finished = true;
        return say(state, 'A match struck on the iron, one held breath — and the wick catches. Gull Rock wakes up.');
      }
      return say(state, 'The great lantern, dark as a cave. Its reservoir is dry as a sermon, and a dry lamp lights nothing.');
    }
    case 'gallery': {
      if (using) return say(state, 'The glass is for looking through, not for feeding my pockets to.');
      if (state.lampLit) return say(state, 'The beam sweeps past the glass, and for a moment the rocks go back to being only rocks.');
      return say(state, 'Through the gallery glass the rocks show their teeth every time the sea draws back. The Petrel is making straight for them.');
    }
    case 'stairs': {
      if (using) return say(state, 'Down is down. My pockets can come along unselected.');
      state.scene = 'cottage';
      state.selected = null;
      return say(state, 'Down again, to the kettle and the quiet of the cottage.');
    }
    default:
      return state;
  }
}
