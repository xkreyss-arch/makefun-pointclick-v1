// Boot and the one loop: the world advances in fixed 1/60 s steps and the
// renderer paints the attic. Clicks go through the hotspot hit-test, and
// the win state offers a Play again button.
//
// ?seed=N fixes the texture. ?shot=cover|oil|spark|lit (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { SEED_DEFAULT, STEP } from './config.js';
import { createRandom } from './rng.js';
import { createWorld } from './world.js';
import { createInput, hitHotspot, hitRect } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED_DEFAULT;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function paint() {
  renderer.draw(world.state, world.inventory(), world.mothPos());
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function frame() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(frame);
    else window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

function runGame() {
  const input = createInput(canvas, (point) => {
    if (world.state.lanternLit && hitRect(point, world.playAgainRect())) {
      world.reset();
      status.textContent = 'Mara and the Moth Lantern. The lantern is cold.';
      return;
    }
    const id = hitHotspot(point, world.hotspots(), world.mothPos());
    if (id !== null) {
      world.clickHotspot(id);
      status.textContent = world.state.dialogue;
    }
  });
  void input;

  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    paint();
  }

  status.textContent = 'Mara and the Moth Lantern. Click a glowing hotspot.';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
