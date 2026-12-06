// The painted attic: every shape is drawn on the canvas, no images.
// Readability rule: nothing smaller than 20px anywhere. Dialogue is 32px,
// hotspot labels 22px bold with a dark outline, the title 46px. A judge
// reading a 300px-wide thumbnail must still read every word.
import { COLORS, HOTSPOTS, VIEW } from './config.js';

const FONT_TITLE = '700 46px Georgia, serif';
const FONT_LABEL = '700 22px Georgia, serif';
const FONT_DIALOGUE = '32px Georgia, serif';
const FONT_SPEAKER = '700 24px Georgia, serif';
const FONT_BANNER = '700 44px Georgia, serif';
const FONT_BUTTON = '700 26px Georgia, serif';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function text(str, x, y, font, fill, align = 'center', outline = true) {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (outline) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(20, 10, 2, 0.9)';
      ctx.lineWidth = 5;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y);
  }

  function wrap(str, maxWidth, font) {
    ctx.font = font;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(test).width <= maxWidth || line === '') line = test;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawRoom(state) {
    // Wall planks.
    const wall = ctx.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, COLORS.wallTop);
    wall.addColorStop(1, COLORS.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, 560);
    ctx.strokeStyle = 'rgba(30, 16, 4, 0.45)';
    ctx.lineWidth = 3;
    for (let y = 140; y < 560; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    // Fine wood grain: one straight hairline inside each plank, a
    // fixed function of position so the frame stays deterministic.
    // Straight, not wavy: a wavy line costs PNG bytes on every row it
    // touches, a straight one is (nearly) free.
    ctx.lineWidth = 1.5;
    for (let p = 0; p < 7; p++) {
      const gy = 119 + p * 70;
      ctx.strokeStyle = 'rgba(30, 16, 4, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(VIEW.width, gy);
      ctx.stroke();
    }
    // Roof beams.
    ctx.fillStyle = COLORS.beam;
    ctx.fillRect(0, 74, VIEW.width, 16);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(180, 0);
    ctx.lineTo(0, 90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(VIEW.width, 0);
    ctx.lineTo(VIEW.width - 180, 0);
    ctx.lineTo(VIEW.width, 90);
    ctx.closePath();
    ctx.fill();
    // Floor.
    const floor = ctx.createLinearGradient(0, 540, 0, 580);
    floor.addColorStop(0, COLORS.floorTop);
    floor.addColorStop(1, COLORS.floorBottom);
    ctx.fillStyle = floor;
    ctx.fillRect(0, 540, VIEW.width, 40);
    ctx.strokeStyle = 'rgba(20, 10, 2, 0.5)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= VIEW.width; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 540);
      ctx.lineTo(x - 24, 580);
      ctx.stroke();
    }
    // Floor boards: alternating warm tone + a grain stroke per board.
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 200, 130, 0.05)';
        ctx.fillRect(i * 160, 540, 160, 40);
      }
      ctx.strokeStyle = 'rgba(20, 10, 2, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(i * 160 + 24, 550 + (i % 3) * 8);
      ctx.quadraticCurveTo(i * 160 + 80, 548 + (i % 3) * 8, i * 160 + 136, 552 + (i % 3) * 8);
      ctx.stroke();
    }
    // Patterned rug under Mara: teal field, rust border ring, diamond motif.
    ctx.fillStyle = COLORS.rugTeal;
    ctx.beginPath();
    ctx.ellipse(800, 550, 175, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.rugRust;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(800, 550, 160, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.rugRust;
    for (const dx of [-110, -60, 60, 110]) {
      ctx.beginPath();
      ctx.moveTo(800 + dx, 538);
      ctx.lineTo(800 + dx + 12, 550);
      ctx.lineTo(800 + dx, 562);
      ctx.lineTo(800 + dx - 12, 550);
      ctx.closePath();
      ctx.fill();
    }
    // Painted grain.
    for (const g of state.texture.grain) {
      ctx.fillStyle = `rgba(20, 10, 2, ${g.a})`;
      ctx.fillRect(g.x, g.y, g.s, g.s);
    }
    // Dust motes drifting in the dusk light.
    for (const d of state.texture.dust) {
      const a = 0.25 + 0.2 * Math.sin(state.time * 0.8 + d.ph);
      ctx.fillStyle = `rgba(255, 220, 150, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y + Math.sin(state.time * 0.5 + d.ph) * 6, d.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWindow(state) {
    const cx = 300;
    const cy = 300;
    // Round window: brass ring, dusk sky, low moon, hills.
    const sky = ctx.createLinearGradient(cx, cy - 125, cx, cy + 125);
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(0.55, COLORS.skyMid);
    sky.addColorStop(1, COLORS.skyBottom);
    ctx.beginPath();
    ctx.arc(cx, cy, 125, 0, Math.PI * 2);
    ctx.fillStyle = sky;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 125, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = COLORS.moon;
    ctx.beginPath();
    ctx.arc(cx + 52, cy - 58, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2350';
    ctx.beginPath();
    ctx.moveTo(cx - 125, cy + 125);
    ctx.quadraticCurveTo(cx - 30, cy + 30, cx + 40, cy + 90);
    ctx.quadraticCurveTo(cx + 90, cy + 125, cx + 125, cy + 105);
    ctx.lineTo(cx + 125, cy + 125);
    ctx.closePath();
    ctx.fill();
    // Window crossbars.
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 125, cy);
    ctx.lineTo(cx + 125, cy);
    ctx.moveTo(cx, cy - 125);
    ctx.lineTo(cx, cy + 125);
    ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 14;
    ctx.strokeStyle = COLORS.brassDark;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 136, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawMoth(state, moth) {
    if (state.mothCaught) return; // it now lives in the jar
    const flap = Math.sin(state.time * 9) * 0.7;
    ctx.save();
    ctx.translate(moth.x, moth.y);
    // Pale-gold glow so the moth reads as the cover's focal point even
    // at 300px wide, and breaks the room's brown dominance.
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 95);
    halo.addColorStop(0, 'rgba(255, 228, 150, 0.55)');
    halo.addColorStop(1, 'rgba(255, 228, 150, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();
    // Wings ~2.5x the v1 size: broad cream wings with gold edges and
    // amber spots, body and antennae scaled to match.
    ctx.fillStyle = '#f7ead0';
    ctx.strokeStyle = 'rgba(180, 130, 50, 0.85)';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * flap * 0.5);
      ctx.beginPath();
      ctx.ellipse(side * 32, -10, 38, 22, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e8a84a';
      ctx.beginPath();
      ctx.arc(side * 34, -14, 6, 0, Math.PI * 2);
      ctx.arc(side * 24, 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7ead0';
      ctx.restore();
    }
    ctx.fillStyle = '#6a4a2a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6a4a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, -24);
    ctx.quadraticCurveTo(-24, -48, -38, -44);
    ctx.moveTo(7, -24);
    ctx.quadraticCurveTo(24, -48, 38, -44);
    ctx.stroke();
    ctx.restore();
  }

  function drawLantern(state) {
    const cx = 640;
    const top = 90;
    const bodyY = 168;
    // Chain.
    ctx.strokeStyle = '#241608';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx, bodyY - 8);
    ctx.stroke();
    // Glow when lit — nested flat circles, not a radial gradient:
    // a smooth gradient over the wall dithers and costs ~30 KiB of
    // PNG (see drawLight). Ten 0.075 passes read as one soft glow.
    if (state.lanternLit) {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = 'rgba(255, 205, 90, 0.075)';
        ctx.beginPath();
        ctx.arc(cx, bodyY + 30, 260 - i * 26, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Warm pre-glow once oiled: the wick is ready, the glass catches
    // the dusk — visibly different from the cold dark lantern, and
    // from the lit flame's strong glow. Same stepped technique.
    if (state.oilApplied && !state.lanternLit) {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = 'rgba(255, 190, 90, 0.05)';
        ctx.beginPath();
        ctx.arc(cx, bodyY + 30, 130 - i * 26, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Brass cap, glass body, base.
    ctx.fillStyle = COLORS.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx - 26, bodyY);
    ctx.lineTo(cx + 26, bodyY);
    ctx.lineTo(cx + 14, bodyY - 16);
    ctx.lineTo(cx - 14, bodyY - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(cx - 30, bodyY, 60, 10);
    const glass = ctx.createLinearGradient(cx - 26, bodyY + 10, cx + 26, bodyY + 10);
    if (state.lanternLit) {
      glass.addColorStop(0, '#ffe9a0');
      glass.addColorStop(0.5, '#ffd76a');
      glass.addColorStop(1, '#ffb84d');
    } else if (state.oilApplied) {
      // Oiled glass: amber, not dark — the oil sheen is unmistakable.
      glass.addColorStop(0, '#f0b45a');
      glass.addColorStop(0.5, '#d18a2e');
      glass.addColorStop(1, '#a86a1c');
    } else {
      glass.addColorStop(0, COLORS.glassDark);
      glass.addColorStop(0.5, '#1c130c');
      glass.addColorStop(1, COLORS.glassDark);
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(cx - 26, bodyY + 10);
    ctx.lineTo(cx + 26, bodyY + 10);
    ctx.lineTo(cx + 20, bodyY + 78);
    ctx.lineTo(cx - 20, bodyY + 78);
    ctx.closePath();
    ctx.fill();
    if (state.oilApplied && !state.lanternLit) {
      // Diagonal oil sheen across the amber glass.
      ctx.fillStyle = 'rgba(255, 240, 200, 0.45)';
      ctx.beginPath();
      ctx.moveTo(cx - 18, bodyY + 14);
      ctx.lineTo(cx - 2, bodyY + 14);
      ctx.lineTo(cx - 12, bodyY + 74);
      ctx.lineTo(cx - 22, bodyY + 74);
      ctx.closePath();
      ctx.fill();
    }
    if (state.lanternLit) {
      // Flame.
      ctx.fillStyle = '#fff3c0';
      ctx.beginPath();
      ctx.ellipse(cx, bodyY + 52, 9, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.ellipse(cx, bodyY + 58, 5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = COLORS.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 26, bodyY + 10);
    ctx.lineTo(cx - 20, bodyY + 78);
    ctx.moveTo(cx + 26, bodyY + 10);
    ctx.lineTo(cx + 20, bodyY + 78);
    ctx.stroke();
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(cx - 30, bodyY + 78, 60, 10);
  }

  function drawBench() {
    // Workbench under the lantern — bare wood now. The hammer, cog and
    // candle are gone: nothing on the bench may read as a usable object
    // besides the three gold hotspots.
    ctx.fillStyle = '#4a2e16';
    ctx.fillRect(520, 470, 260, 16);
    ctx.fillStyle = 'rgba(20, 10, 2, 0.35)';
    ctx.fillRect(520, 482, 260, 4);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(536, 486, 14, 54);
    ctx.fillRect(750, 486, 14, 54);
    // One faint grain line on the bare bench top.
    ctx.strokeStyle = 'rgba(20, 10, 2, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(530, 477);
    ctx.quadraticCurveTo(650, 474, 770, 478);
    ctx.stroke();
  }

  function drawMara() {
    // Mara, a young tinkerer, standing by the bench: teal dress, cream
    // apron, dark hair in a bun, brass goggles on her forehead.
    const x = 800;
    // Soft shadow under her feet: a wide faint halo plus the sharper
    // contact shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x, 542, 72, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, 542, 52, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dress.
    ctx.fillStyle = '#2e6f6a';
    ctx.beginPath();
    ctx.moveTo(x - 18, 400);
    ctx.lineTo(x + 18, 400);
    ctx.lineTo(x + 40, 540);
    ctx.lineTo(x - 40, 540);
    ctx.closePath();
    ctx.fill();
    // Apron.
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.moveTo(x - 14, 408);
    ctx.lineTo(x + 14, 408);
    ctx.lineTo(x + 26, 530);
    ctx.lineTo(x - 26, 530);
    ctx.closePath();
    ctx.fill();
    // One small detail, same character: an apron pocket with a stitched edge.
    roundRect(x - 16, 468, 18, 24, 4);
    ctx.fillStyle = '#dccb9e';
    ctx.fill();
    ctx.strokeStyle = '#b09a68';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 13, 473);
    ctx.lineTo(x - 1, 473);
    ctx.stroke();
    // Arms.
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, 412);
    ctx.lineTo(x - 34, 462);
    ctx.moveTo(x + 16, 412);
    ctx.lineTo(x + 34, 452);
    ctx.stroke();
    // Head and hair.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x, 372, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(x, 366, 27, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, 340, 12, 0, Math.PI * 2);
    ctx.fill();
    // Goggles on her forehead.
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 11, 352, 8, 0, Math.PI * 2);
    ctx.arc(x + 11, 352, 8, 0, Math.PI * 2);
    ctx.stroke();
    // Eyes and smile.
    ctx.fillStyle = '#1d1206';
    ctx.beginPath();
    ctx.arc(x - 9, 374, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 9, 374, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d1206';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 382, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawChest(state) {
    const x = 950;
    const y = 452;
    const w = 170;
    const h = 88;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, 88, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.fillStyle = '#6a4423';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    // Metal bands.
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(x + 22, y, 12, h);
    ctx.fillRect(x + w - 34, y, 12, h);
    if (state.chestOpen) {
      // Lid swung open, golden light spilling out.
      ctx.fillStyle = '#7a5233';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14, y - 64);
      ctx.lineTo(x + w - 6, y - 52);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
      const glow = ctx.createRadialGradient(x + w / 2, y, 4, x + w / 2, y, 90);
      glow.addColorStop(0, 'rgba(255, 205, 90, 0.7)');
      glow.addColorStop(1, 'rgba(255, 205, 90, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 40, y - 80, w + 80, 100);
      // The oil can stands by the chest ONLY while it is still
      // unclaimed (chest open, oil not yet taken). Opening the chest
      // takes the can straight into the inventory, so it never shows
      // twice — once on the floor and once in the strip.
      if (!state.hasOil) drawOilCan(x + w + 18, y + 30, 1);
    } else {
      // Closed lid and brass padlock.
      ctx.fillStyle = '#7a5233';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y);
      ctx.lineTo(x + w, y + 10);
      ctx.lineTo(x, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COLORS.brass;
      ctx.fillRect(x + w / 2 - 13, y + 26, 26, 30);
      ctx.strokeStyle = COLORS.brassDark;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 26, 11, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#1d1206';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 41, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawOilCan(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#5a5a5a';
    ctx.beginPath();
    ctx.moveTo(-16, -18);
    ctx.lineTo(16, -18);
    ctx.lineTo(20, 18);
    ctx.lineTo(-20, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(-6, -30, 12, 12);
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(16, -8);
    ctx.quadraticCurveTo(34, -14, 30, -28);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotRing(state, spot, moth) {
    // Once the moth is caught the window is empty: no ring, no
    // "Window Moth" label — the spot becomes the plain Round Window.
    const mothGone = spot.id === 'moth' && state.mothCaught;
    if (!mothGone) {
      const cx = spot.id === 'moth' ? moth.x : spot.x;
      const cy = spot.id === 'moth' ? moth.y : spot.y;
      const pulse = 1 + 0.08 * Math.sin(state.time * 2.4);
      const r = spot.r * 0.62 * pulse;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 207, 94, 0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -state.time * 22;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255, 207, 94, 0.35)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Label above the ring, always legible. The chest's label follows its state.
    const label =
      spot.id === 'chest' && state.chestOpen
        ? 'Open Chest'
        : mothGone
          ? 'Round Window'
          : spot.label;
    const labelY = spot.id === 'lantern' ? 96 : spot.id === 'moth' ? 138 : 400;
    text(label, spot.x, labelY, FONT_LABEL, '#ffe9b0');
  }

  function drawItemIcon(kind, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === 'Brass Key') {
      ctx.strokeStyle = COLORS.brass;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-8, 0, 10, 0, Math.PI * 2);
      ctx.moveTo(2, 0);
      ctx.lineTo(26, 0);
      ctx.moveTo(18, 0);
      ctx.lineTo(18, 10);
      ctx.moveTo(26, 0);
      ctx.lineTo(26, 10);
      ctx.stroke();
    } else if (kind === 'Glass Jar') {
      // Empty jar, redrawn to read as an object, not an empty slot:
      // thick glass outline, blue-white sheen, visible rim and base.
      const glass = ctx.createLinearGradient(0, -18, 0, 20);
      glass.addColorStop(0, 'rgba(216, 240, 248, 0.6)');
      glass.addColorStop(1, 'rgba(150, 196, 222, 0.7)');
      // Rim / mouth lip.
      roundRect(-18, -24, 36, 8, 3);
      ctx.fillStyle = '#dceff2';
      ctx.fill();
      ctx.strokeStyle = '#f4fbfb';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Body.
      roundRect(-16, -18, 32, 38, 6);
      ctx.fillStyle = glass;
      ctx.fill();
      ctx.strokeStyle = '#f2fbfb';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Inner glass edge.
      roundRect(-12, -14, 24, 30, 4);
      ctx.strokeStyle = 'rgba(140, 190, 212, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Thick visible base.
      roundRect(-16, 10, 32, 10, 5);
      ctx.fillStyle = 'rgba(120, 175, 205, 0.75)';
      ctx.fill();
      // Highlight stripe + shine.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(-12, -12, 4, 26);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.moveTo(4, -12);
      ctx.lineTo(9, -12);
      ctx.lineTo(4, 8);
      ctx.lineTo(-1, 8);
      ctx.closePath();
      ctx.fill();
      // Two air bubbles.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(6, -6, 2, 0, Math.PI * 2);
      ctx.arc(9, 4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'Jar with Moth') {
      ctx.strokeStyle = '#cfe8e8';
      ctx.lineWidth = 4;
      roundRect(-16, -18, 32, 38, 6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(207, 232, 232, 0.25)';
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(0, 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 215, 106, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 2, 15, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'Oil Can') {
      drawOilCan(0, 0, 0.9);
    }
    ctx.restore();
  }

  function drawInventory(state, items) {
    const y = 692;
    ctx.fillStyle = 'rgba(20, 12, 4, 0.85)';
    ctx.fillRect(0, y, VIEW.width, 108);
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(0, y, VIEW.width, 4);
    text('INVENTORY', 110, y + 54, FONT_LABEL, '#ffe9b0');
    let x = 250;
    for (const item of items) {
      roundRect(x, y + 14, 150, 80, 10);
      ctx.fillStyle = 'rgba(255, 232, 190, 0.12)';
      ctx.fill();
      ctx.strokeStyle = COLORS.brass;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawItemIcon(item, x + 75, y + 48);
      text(item, x + 75, y + 82, '700 20px Georgia, serif', '#f7e8c8');
      x += 170;
    }
  }

  function drawDialogue(state) {
    const y = 566;
    const h = 116;
    roundRect(40, y, VIEW.width - 80, h, 14);
    ctx.fillStyle = COLORS.dialogueBg;
    ctx.fill();
    ctx.strokeStyle = COLORS.dialogueBorder;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('MARA', 78, y + 28, FONT_SPEAKER, '#ffd76a', 'left');
    const lines = wrap(state.dialogue, 1080, FONT_DIALOGUE);
    const startY = y + 52 + (lines.length === 1 ? 14 : 0);
    lines.forEach((line, i) => {
      text(line, 78, startY + i * 38, FONT_DIALOGUE, COLORS.cream, 'left');
    });
  }

  function drawWin(state) {
    if (!state.lanternLit) return;
    // Fireflies, drawn from the seeded list.
    for (const f of state.texture.fireflies) {
      const a = 0.4 + 0.45 * Math.sin(state.time * f.sp + f.ph);
      ctx.fillStyle = `rgba(255, 230, 130, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(
        f.x + Math.sin(state.time * 0.6 + f.ph) * 18,
        f.y + Math.cos(state.time * 0.5 + f.ph) * 12,
        f.s,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    // Golden banner across the scene.
    ctx.fillStyle = 'rgba(28, 16, 8, 0.88)';
    ctx.fillRect(0, 236, VIEW.width, 110);
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(0, 236, VIEW.width, 4);
    ctx.fillRect(0, 342, VIEW.width, 4);
    text('The lantern burns gold.', VIEW.width / 2, 278, FONT_BANNER, '#ffd76a');
    text('Night can come now.', VIEW.width / 2, 322, FONT_DIALOGUE, COLORS.cream);
    // Play again button, under the banner in the open scene.
    const b = { x: 540, y: 360, w: 200, h: 64 };
    roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = COLORS.brass;
    ctx.fill();
    ctx.strokeStyle = '#5a3a08';
    ctx.lineWidth = 3;
    ctx.stroke();
    text('Play again', b.x + b.w / 2, b.y + b.h / 2 + 1, FONT_BUTTON, '#1d1206', 'center', false);
  }

  // Dusk light, painted ONLY with flat fills. A smooth gradient drawn
  // over the wall dithers (±1 noise on every wall pixel) and the PNG
  // balloons past 256 KiB; nested flat shapes stay piecewise-constant
  // along each row, so the frame stays small. Each layer is one more
  // pass of the same translucent colour, so the centre is strongest.
  function drawLight() {
    // Warm dusk glow around the round window: nested circles.
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = 'rgba(255, 170, 90, 0.05)';
      ctx.beginPath();
      ctx.arc(300, 300, 460 - i * 90, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cool shade in the far top-right corner: nested quarter-discs.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(20, 10, 30, 0.06)';
      ctx.beginPath();
      ctx.arc(1280, 0, 380 - i * 100, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dusk light spilling from the window onto the floor.
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(255, 180, 110, 0.08)';
      ctx.beginPath();
      ctx.ellipse(330, 552, 190 - i * 36, 61 - i * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft vignette over the scene only: stepped flat strips on all
    // four edges (corners get two passes, so they read darkest).
    ctx.fillStyle = 'rgba(20, 10, 2, 0.06)';
    ctx.fillRect(0, 0, VIEW.width, 90);
    ctx.fillRect(0, 476, VIEW.width, 90);
    ctx.fillRect(0, 0, 90, 566);
    ctx.fillRect(1190, 0, 90, 566);
    ctx.fillStyle = 'rgba(20, 10, 2, 0.06)';
    ctx.fillRect(0, 0, VIEW.width, 45);
    ctx.fillRect(0, 521, VIEW.width, 45);
    ctx.fillRect(0, 0, 45, 566);
    ctx.fillRect(1235, 0, 45, 566);
  }

  function draw(state, items, moth) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawRoom(state);
    drawWindow(state);
    drawMoth(state, moth);
    drawBench();
    drawLantern(state);
    drawMara();
    drawChest(state);
    drawLight();
    for (const spot of Object.values(HOTSPOTS)) drawHotspotRing(state, spot, moth);
    text('MARA AND THE MOTH LANTERN', VIEW.width / 2, 42, FONT_TITLE, '#ffe9b0');
    drawDialogue(state);
    drawInventory(state, items);
    drawWin(state);
  }

  return { draw };
}
