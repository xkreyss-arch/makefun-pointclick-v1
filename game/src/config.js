// Mara and the Moth Lantern — shared constants for the attic scene.
// The playfield is a fixed 1280x800 logical canvas; the page scales it to
// the window, and screenshots are taken at exactly this size.
export const VIEW = { width: 1280, height: 800 };
export const STEP = 1 / 60;
export const SEED_DEFAULT = 1;

// Hotspot centres and hit radii in logical pixels. The three hotspots are
// the lantern, the moth at the round window, and the locked chest.
export const HOTSPOTS = {
  lantern: { id: 'lantern', label: 'Brass Lantern', x: 640, y: 215, r: 78 },
  moth: { id: 'moth', label: 'Window Moth', x: 300, y: 300, r: 118 },
  chest: { id: 'chest', label: 'Locked Chest', x: 1035, y: 495, r: 96 },
};

// The dusk palette: warm wood, amber lamplight, violet evening sky.
export const COLORS = {
  wallTop: '#7a5233',
  wallBottom: '#4c3018',
  floorTop: '#5d3f24',
  floorBottom: '#33200f',
  beam: '#3a2412',
  skyTop: '#ff9d5c',
  skyMid: '#e86a8a',
  skyBottom: '#5b3a7a',
  moon: '#ffe9b0',
  brass: '#c9973f',
  brassDark: '#8a6420',
  glassDark: '#2c2118',
  flame: '#ffd76a',
  goldGlow: '#ffcf5e',
  dialogueBg: 'rgba(28, 16, 8, 0.92)',
  dialogueBorder: '#c9973f',
  rugTeal: '#27655e',
  rugRust: '#b4552d',
  cream: '#f7e8c8',
  ink: '#1d1206',
};
