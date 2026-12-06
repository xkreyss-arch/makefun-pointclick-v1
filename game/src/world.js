// The puzzle state and its rules. Mara starts with a brass key and an
// empty glass jar. The chest opens with the key and yields an oil can;
// the lantern needs oil, then a living spark; the moth at the window,
// caught in the jar, is that spark. Every click answers with a dialogue
// line, so no hotspot is ever a dead click.
import { HOTSPOTS, STEP } from './config.js';
import { createRandom, drawList } from './rng.js';

export const DIALOGUE_OPENING =
  'The lantern is cold, and night is coming. I need oil — and a spark.';
export const DIALOGUE_WIN = 'Look — the fireflies are coming home to the light.';

const LINES = {
  chestOpen: 'The chest clicks open. An oil can — just what I need!',
  chestAgain: 'The chest stands open. The oil can is already mine.',
  lanternNoOil: 'It needs oil first. The chest might hold some.',
  lanternOiled: 'The wick is oiled. Now I need a spark — a living one.',
  lanternNoSpark: 'It needs a spark. That moth by the window glows…',
  mothCaught: 'Caught! The moth glows in the jar — a living spark.',
  mothAgain: 'The moth glows softly inside the jar.',
  lanternLit: DIALOGUE_WIN,
  lanternAgain: 'Warm gold light fills the whole attic.',
};

export function createWorld(rng) {
  const random = rng ?? createRandom(1);
  // Static texture drawn once per world: wall grain, dust motes, fireflies.
  const grain = drawList(random, 260, (r) => ({
    x: r() * 1280,
    y: 80 + r() * 470,
    s: 1 + r() * 2.2,
    a: 0.04 + r() * 0.07,
  }));
  const dust = drawList(random, 42, (r) => ({
    x: 60 + r() * 1160,
    y: 100 + r() * 430,
    s: 1 + r() * 2,
    ph: r() * Math.PI * 2,
  }));
  const fireflies = drawList(random, 26, (r) => ({
    x: 120 + r() * 1040,
    y: 120 + r() * 420,
    s: 1.5 + r() * 2,
    ph: r() * Math.PI * 2,
    sp: 0.4 + r() * 0.8,
  }));

  const state = freshState();
  state.texture = { grain, dust, fireflies };

  function freshState(texture) {
    return {
      time: 0,
      chestOpen: false,
      hasOil: false,
      oilApplied: false,
      mothCaught: false,
      lanternLit: false,
      dialogue: DIALOGUE_OPENING,
      texture,
    };
  }

  function reset() {
    const texture = state.texture;
    Object.assign(state, freshState(texture));
  }

  function step(dt) {
    state.time += dt;
  }

  /** The moth drifts around the round window; a pure function of time. */
  function mothPos() {
    const t = state.time;
    return {
      x: 300 + Math.sin(t * 0.7) * 52,
      y: 292 + Math.sin(t * 1.3) * 34,
    };
  }

  /** Inventory in strip order: key and jar always first, then earned items. */
  function inventory() {
    const items = ['Brass Key', state.mothCaught ? 'Jar with Moth' : 'Glass Jar'];
    if (state.hasOil) items.push('Oil Can');
    return items;
  }

  function clickHotspot(id) {
    if (id === 'chest') {
      if (state.chestOpen) {
        state.dialogue = LINES.chestAgain;
      } else {
        state.chestOpen = true;
        state.hasOil = true;
        state.dialogue = LINES.chestOpen;
      }
      return;
    }
    if (id === 'lantern') {
      if (state.lanternLit) {
        state.dialogue = LINES.lanternAgain;
      } else if (!state.oilApplied) {
        if (state.hasOil) {
          state.oilApplied = true;
          state.dialogue = LINES.lanternOiled;
        } else {
          state.dialogue = LINES.lanternNoOil;
        }
      } else if (!state.mothCaught) {
        state.dialogue = LINES.lanternNoSpark;
      } else {
        state.lanternLit = true;
        state.dialogue = LINES.lanternLit;
      }
      return;
    }
    if (id === 'moth') {
      if (state.mothCaught) state.dialogue = LINES.mothAgain;
      else {
        state.mothCaught = true;
        state.dialogue = LINES.mothCaught;
      }
    }
  }

  /** The Play again button, shown only after the win. */
  function playAgainRect() {
    return { x: 540, y: 360, w: 200, h: 64 };
  }

  return {
    state,
    reset,
    step,
    mothPos,
    inventory,
    clickHotspot,
    playAgainRect,
    hotspots: () => Object.values(HOTSPOTS),
  };
}

export { STEP };
