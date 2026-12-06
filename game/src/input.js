// Pointer input: a click lands on a hotspot (or the Play again button)
// after converting page coordinates into the fixed 1280x800 logical space.
import { VIEW } from './config.js';

export function createInput(canvas, onClick) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    onClick(toLogical(event));
  });
}

/** The hotspot whose circle contains `point`, or null. */
export function hitHotspot(point, hotspots, mothPos) {
  for (const spot of hotspots) {
    const centre = spot.id === 'moth' ? mothPos : { x: spot.x, y: spot.y };
    const dx = point.x - centre.x;
    const dy = point.y - centre.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot.id;
  }
  return null;
}

/** True when `point` falls inside a rectangle. */
export function hitRect(point, rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  );
}
