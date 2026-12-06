// The staged scenes behind ?shot=cover|oil|spark|lit. Each one plays the
// real puzzle rules forward from a fresh world by clicking hotspots in
// order, so every frame is what a short game really looks like — and the
// same seed always gives the same frame. The world is stepped a fixed
// 2 seconds first so the moth, dust and hotspot pulse sit at one exact pose.
import { STEP } from './config.js';

const WARMUP_SECONDS = 2;
const CLICKS = {
  cover: [],
  oil: ['chest'],
  // The real puzzle order: oil the lantern before catching the spark,
  // so shot 3 shows the oiled amber lantern (fix 2) as well as the catch.
  spark: ['chest', 'lantern', 'moth'],
  lit: ['chest', 'lantern', 'moth', 'lantern'],
};

function warmup(world) {
  for (let t = 0; t < WARMUP_SECONDS; t += STEP) world.step(STEP);
}

/** Stage `name` on `world` and return the dialogue the scene should show. */
export function stageShot(name, world) {
  world.reset();
  warmup(world);
  const clicks = CLICKS[name] ?? CLICKS.cover;
  for (const id of clicks) {
    world.clickHotspot(id);
    // A short pause between clicks so each action settles at its own pose.
    for (let t = 0; t < 0.5; t += STEP) world.step(STEP);
  }
  return { dialogue: world.state.dialogue };
}
