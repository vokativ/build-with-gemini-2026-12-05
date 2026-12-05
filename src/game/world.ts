// V2.4 Sunlit Zelda-Style Outdoor Fantasy World Geometry
// Pastel-green meadows, wildflowers, mossy sandstone garden walls, sunlit limestone walkways,
// dappled golden sunbeams, ivy-wrapped ancient stone temple pillars, Dojo glade pads & archways.
// Logical coordinates: 1280 x 720 viewport.

import { PALETTE, drawRuneShape, type HabitRuneKey } from './palette.ts';
import type { ZoneId } from './types.ts';

export type { ZoneId };

export interface ObstacleCircle {
  x: number;
  y: number;
  r: number;
  label?: string;
}

export interface LanternPool {
  x: number;
  y: number;
  r: number;
}

export interface DojoStations {
  scoutDummy: { x: number; y: number };
  wardLauncher: { x: number; y: number };
  criticPedestal: { x: number; y: number };
}

export interface ZoneLayout {
  id: ZoneId;
  name: string;
  subtitle: string;
  bounds: { left: number; top: number; right: number; bottom: number };
  spawn: { x: number; y: number };
  pillars: ObstacleCircle[];
  lanterns: LanternPool[];
  archwayNext?: { x: number; y: number; r: number; targetZone: ZoneId; label: string };
  archwayPrev?: { x: number; y: number; r: number; targetZone: ZoneId; label: string };
  shrinePos?: { x: number; y: number; r: number };
  tutorialCircle?: { x: number; y: number; r: number };
  archmagePos?: { x: number; y: number };
  dummyPos?: { x: number; y: number };
  holoDummyPos?: { x: number; y: number };
  sparkPos?: { x: number; y: number };
  pedestalPos?: { x: number; y: number; r: number };
  dojoStations?: DojoStations;
}

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

// Deterministic sunlit pollen/leaf motes drifting gently across the meadow
const SUN_MOTES = Array.from({ length: 34 }, (_, i) => {
  const seed = (i + 1) * 137.508;
  return {
    x: ((seed * 19.3) % (WORLD_WIDTH - 120)) + 60,
    y: ((seed * 31.7) % (WORLD_HEIGHT - 120)) + 60,
    size: 1.8 + (i % 3) * 0.85,
    phase: (i * 1.17) % (Math.PI * 2),
    color: i % 3 === 0 ? '#FFF6CC' : i % 2 === 0 ? '#F8DF9B' : '#FAF3E0',
  };
});

// Deterministic meadow grass tufts & tiny pastel wildflowers (cream, buttercup, sky-blue)
const MEADOW_DETAILS = Array.from({ length: 68 }, (_, i) => {
  const seed = (i + 7) * 97.31;
  const x = 115 + ((seed * 41.7) % 1050);
  const y = 125 + ((seed * 23.9) % 455);
  const isFlower = i % 3 === 0;
  const flowerColors = ['#FAF3E0', '#F6D365', '#93C5FD', '#F7C6D9'];
  return {
    x,
    y,
    isFlower,
    color: flowerColors[i % flowerColors.length],
    scale: 0.8 + (i % 4) * 0.14,
  };
});

// Deterministic forest canopy treetop clusters framing the outer meadow perimeter
const CANOPY_TREES = (() => {
  const trees: Array<{ x: number; y: number; r: number; shade: string }> = [];
  const shades = ['#243E2B', '#2F5238', '#3B6644', '#4B7B50'];
  for (let x = 20; x <= WORLD_WIDTH - 20; x += 68) {
    trees.push({ x, y: 26 + ((x * 7) % 22), r: 34 + ((x * 3) % 14), shade: shades[x % shades.length] });
    trees.push({
      x: x + 20,
      y: WORLD_HEIGHT - 24 - ((x * 5) % 20),
      r: 36 + ((x * 7) % 14),
      shade: shades[(x + 1) % shades.length],
    });
  }
  for (let y = 90; y <= WORLD_HEIGHT - 90; y += 72) {
    trees.push({ x: 26 + ((y * 5) % 16), y, r: 34 + ((y * 3) % 12), shade: shades[y % shades.length] });
    trees.push({
      x: WORLD_WIDTH - 26 - ((y * 7) % 16),
      y: y + 14,
      r: 34 + ((y * 5) % 12),
      shade: shades[(y + 2) % shades.length],
    });
  }
  return trees;
})();

export const ZONE_LAYOUTS: Record<ZoneId, ZoneLayout> = {
  1: {
    id: 1,
    name: 'Zone 1: Observatory Meadow',
    subtitle: "Apprentice's Trial",
    bounds: { left: 90, top: 105, right: 1190, bottom: 600 },
    spawn: { x: 240, y: 380 },
    pillars: [],
    lanterns: [
      { x: 240, y: 215, r: 165 },
      { x: 610, y: 380, r: 195 },
      { x: 840, y: 365, r: 175 },
      { x: 410, y: 245, r: 155 },
    ],
    sparkPos: { x: 610, y: 380 },
    tutorialCircle: { x: 410, y: 380, r: 54 },
    archmagePos: { x: 410, y: 235 },
    dummyPos: { x: 820, y: 350 },
    holoDummyPos: { x: 820, y: 470 },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 2, label: 'Z2: Familiar Glade' },
  },
  2: {
    id: 2,
    name: 'Zone 2: Familiar Glade',
    subtitle: 'Train Your Helpers',
    bounds: { left: 90, top: 105, right: 1190, bottom: 600 },
    spawn: { x: 210, y: 360 },
    pillars: [],
    lanterns: [
      { x: 470, y: 355, r: 185 },
      { x: 880, y: 205, r: 135 },
      { x: 920, y: 355, r: 135 },
      { x: 880, y: 505, r: 135 },
    ],
    shrinePos: { x: 470, y: 355, r: 46 },
    dojoStations: {
      scoutDummy: { x: 880, y: 205 },
      wardLauncher: { x: 920, y: 355 },
      criticPedestal: { x: 880, y: 505 },
    },
    archwayPrev: { x: 135, y: 355, r: 40, targetZone: 1, label: 'Z1: Meadow' },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 3, label: 'Z3: Garden Ruins' },
  },
  3: {
    id: 3,
    name: 'Zone 3: Ancient Garden Ruins',
    subtitle: 'Swarm Combat Arena',
    bounds: { left: 90, top: 105, right: 1190, bottom: 600 },
    spawn: { x: 210, y: 360 },
    pillars: [
      { x: 390, y: 225, r: 28 },
      { x: 890, y: 225, r: 28 },
      { x: 390, y: 495, r: 28 },
      { x: 890, y: 495, r: 28 },
    ],
    lanterns: [
      { x: 640, y: 355, r: 195 },
      { x: 390, y: 225, r: 130 },
      { x: 890, y: 225, r: 130 },
      { x: 390, y: 495, r: 130 },
      { x: 890, y: 495, r: 130 },
    ],
    shrinePos: { x: 640, y: 355, r: 48 },
    archwayPrev: { x: 135, y: 355, r: 40, targetZone: 2, label: 'Z2: Familiar Glade' },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 4, label: 'Z4: Highland Temple' },
  },
  4: {
    id: 4,
    name: 'Zone 4: Highland Temple',
    subtitle: 'The Hydra Boss',
    bounds: { left: 95, top: 110, right: 1185, bottom: 605 },
    spawn: { x: 250, y: 430 },
    pillars: [
      { x: 330, y: 245, r: 26 },
      { x: 330, y: 505, r: 26 },
    ],
    lanterns: [
      { x: 860, y: 335, r: 240 },
      { x: 290, y: 380, r: 165 },
      { x: 640, y: 190, r: 150 },
    ],
    archwayPrev: { x: 140, y: 355, r: 40, targetZone: 3, label: 'Z3: Garden Ruins' },
  },
};

/**
 * Clamp entity inside zone bounds and gently slide around circular stone temple pillars.
 */
export function resolveWorldCollisions(
  x: number,
  y: number,
  radius: number,
  layout: ZoneLayout
): { x: number; y: number } {
  let nx = Math.max(layout.bounds.left + radius, Math.min(layout.bounds.right - radius, x));
  let ny = Math.max(layout.bounds.top + radius, Math.min(layout.bounds.bottom - radius, y));

  for (const pillar of layout.pillars) {
    const dx = nx - pillar.x;
    const dy = ny - pillar.y;
    const dist = Math.hypot(dx, dy);
    const minDist = radius + pillar.r;
    if (dist < minDist) {
      const safeDist = dist || 0.001;
      const push = minDist - dist;
      nx += (dx / safeDist) * push;
      ny += (dy / safeDist) * push;
    }
  }

  return { x: nx, y: ny };
}

/**
 * Render the V2.4 Sunlit Zelda-Style Outdoor Fantasy World.
 */
export function renderWorld(
  ctx: CanvasRenderingContext2D,
  layout: ZoneLayout,
  time: number,
  options: {
    nextArchUnlocked: boolean;
    tutorialStep: number;
    shrineHighlighted: boolean;
    reducedMotion: boolean;
    dojoTrained?: Record<'scout_sprite' | 'ward_golem' | 'critic_wisp', boolean>;
  }
): void {
  const floorColor =
    layout.id === 1
      ? PALETTE.zone1Floor
      : layout.id === 2
        ? PALETTE.zone2Floor
        : layout.id === 3
          ? PALETTE.zone3Floor
          : PALETTE.zone4Floor;
  const tileColor =
    layout.id === 1
      ? PALETTE.zone1Tile
      : layout.id === 2
        ? PALETTE.zone2Tile
        : layout.id === 3
          ? PALETTE.zone3Ring
          : PALETTE.zone4Ring;

  // 1. Deep sunlit forest canopy backdrop + scalloped treetop foliage framing the meadow
  ctx.fillStyle = PALETTE.canopy;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  for (const tree of CANOPY_TREES) {
    ctx.save();
    ctx.fillStyle = tree.shade;
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, tree.r, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit top-left leaf highlight crescent
    ctx.fillStyle = 'rgba(130, 196, 122, 0.22)';
    ctx.beginPath();
    ctx.arc(tree.x - tree.r * 0.25, tree.y - tree.r * 0.25, tree.r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Mossy Sandstone Low Garden Walls with 2.5D Depth
  const { left, top, right, bottom } = layout.bounds;
  const w = right - left;
  const h = bottom - top;

  ctx.save();
  // Outer drop-elevation wall shadow & plinth
  ctx.beginPath();
  ctx.roundRect(left - 24, top - 20, w + 48, h + 48, 28);
  ctx.fillStyle = PALETTE.stoneDeep;
  ctx.fill();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Main raised sunlit sandstone garden wall parapet
  ctx.beginPath();
  ctx.roundRect(left - 18, top - 20, w + 36, h + 38, 24);
  ctx.fillStyle = layout.id === 4 ? PALETTE.marble : PALETTE.stoneWall;
  ctx.fill();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Warm sunlit top-edge limestone bevel
  ctx.beginPath();
  ctx.roundRect(left - 15, top - 17, w + 30, h + 32, 21);
  ctx.strokeStyle = PALETTE.stoneRim;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner carved moss-stone medallions
  const corners = [
    [left - 8, top - 8],
    [right + 8, top - 8],
    [left - 8, bottom + 8],
    [right + 8, bottom + 8],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = PALETTE.runeGoal;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Soft mossy ivy patches clinging to garden walls
  const mossSpots = [
    [left + 140, top - 12],
    [left + 490, top - 12],
    [left + 840, top - 12],
    [left + 260, bottom + 10],
    [left + 720, bottom + 10],
  ];
  for (const [mx, my] of mossSpots) {
    ctx.fillStyle = PALETTE.hedgeLeaf;
    ctx.beginPath();
    ctx.ellipse(mx, my, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hedgeHighlight;
    ctx.beginPath();
    ctx.ellipse(mx - 4, my - 1.5, 9, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Recessed sunlit meadow clip region
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 18);
  ctx.fillStyle = floorColor;
  ctx.fill();
  ctx.clip();

  // 3. Soft sunlit pastel meadow grass tiles (gentle Minish Cap lawn patchwork)
  const tileSize = 48;
  ctx.fillStyle = tileColor;
  ctx.globalAlpha = 0.55;
  for (let gx = left; gx < right; gx += tileSize) {
    for (let gy = top; gy < bottom; gy += tileSize) {
      const ix = Math.floor((gx - left) / tileSize);
      const iy = Math.floor((gy - top) / tileSize);
      if ((ix + iy) % 2 === 0) {
        ctx.fillRect(gx + 1, gy + 1, tileSize - 2, tileSize - 2);
      }
    }
  }
  ctx.globalAlpha = 1;

  // Grass tufts & tiny pastel wildflowers scattered across the meadow
  for (const d of MEADOW_DETAILS) {
    if (d.x < left + 12 || d.x > right - 12 || d.y < top + 12 || d.y > bottom - 12) continue;
    if (d.isFlower) {
      // Tiny pastel 4-petal wildflower
      ctx.fillStyle = d.color;
      const r = 2.6 * d.scale;
      ctx.beginPath();
      ctx.arc(d.x - r * 0.7, d.y, r * 0.75, 0, Math.PI * 2);
      ctx.arc(d.x + r * 0.7, d.y, r * 0.75, 0, Math.PI * 2);
      ctx.arc(d.x, d.y - r * 0.7, r * 0.75, 0, Math.PI * 2);
      ctx.arc(d.x, d.y + r * 0.7, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D99B26';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.3 * d.scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft V-shaped grass tuft
      ctx.strokeStyle = 'rgba(46, 98, 52, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d.x - 4 * d.scale, d.y - 3 * d.scale);
      ctx.lineTo(d.x - 1 * d.scale, d.y + 2 * d.scale);
      ctx.lineTo(d.x + 2 * d.scale, d.y - 4 * d.scale);
      ctx.stroke();
    }
  }

  // Soft warm shadow cast by top garden wall onto grass
  const topShadow = ctx.createLinearGradient(0, top, 0, top + 24);
  topShadow.addColorStop(0, 'rgba(34, 48, 28, 0.28)');
  topShadow.addColorStop(1, 'rgba(34, 48, 28, 0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(left, top, w, 24);

  // 4. Warm Sunlit Limestone Walkways, Flagstones & Marble Temple Rings per Zone
  renderZoneFloorMarkings(ctx, layout, time, options.reducedMotion);

  // 5. Dappled Golden Sunbeam Pools (replaces dark dungeon lanterns)
  for (const pool of layout.lanterns) {
    const pulse = options.reducedMotion ? 1 : 0.96 + 0.04 * Math.sin(time * 1.8 + pool.x * 0.01);
    const grad = ctx.createRadialGradient(
      pool.x,
      pool.y,
      10,
      pool.x,
      pool.y,
      pool.r * pulse
    );
    if (layout.id === 4) {
      // Golden-hour warm temple sunbeams
      grad.addColorStop(0, 'rgba(255, 236, 173, 0.28)');
      grad.addColorStop(0.6, 'rgba(230, 168, 46, 0.10)');
      grad.addColorStop(1, 'rgba(230, 168, 46, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 248, 214, 0.24)');
      grad.addColorStop(0.55, 'rgba(248, 223, 155, 0.08)');
      grad.addColorStop(1, 'rgba(248, 223, 155, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pool.x, pool.y, pool.r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle floating golden pollen / sunlit leaf motes inside the meadow
  for (let i = 0; i < 16; i++) {
    const m = SUN_MOTES[i * 2];
    if (m.x > left + 16 && m.x < right - 16 && m.y > top + 16 && m.y < bottom - 16) {
      const a = options.reducedMotion ? 0.35 : 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.6 + m.phase));
      const driftX = options.reducedMotion ? 0 : Math.cos(time * 0.7 + m.phase) * 4;
      const driftY = options.reducedMotion ? 0 : Math.sin(time * 0.9 + m.phase) * 3;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x + driftX, m.y + driftY, m.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore(); // End floor clip

  // Crisp inner wall rim stroke
  ctx.save();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 18);
  ctx.stroke();
  ctx.restore();

  // 6. Zone 1 Tutorial Floor Circle (Step 0: "STEP HERE")
  if (layout.tutorialCircle && options.tutorialStep === 0) {
    const c = layout.tutorialCircle;
    const pulse = options.reducedMotion ? 1 : 1 + 0.06 * Math.sin(time * 4.5);
    ctx.save();
    ctx.fillStyle = 'rgba(250, 243, 224, 0.34)';
    ctx.strokeStyle = PALETTE.runeGoal;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '800 13px Georgia, Inter, serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 3.5;
    ctx.strokeText('STEP HERE (WASD)', c.x, c.y + c.r + 20);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillText('STEP HERE (WASD)', c.x, c.y + c.r + 20);
    ctx.restore();
  }

  // 7. Zone 2 Familiar Glade Labeled Sandstone Pads
  if (layout.dojoStations) {
    const trained = options.dojoTrained;
    drawDojoPad(
      ctx,
      layout.dojoStations.scoutDummy.x,
      layout.dojoStations.scoutDummy.y,
      'context',
      'SCOUT PAD',
      'MARK TARGET',
      Boolean(trained?.scout_sprite),
      time,
      options.reducedMotion
    );
    drawDojoPad(
      ctx,
      layout.dojoStations.wardLauncher.x,
      layout.dojoStations.wardLauncher.y,
      'constraints',
      'WARD PAD',
      'BLOCK HAZARD',
      Boolean(trained?.ward_golem),
      time,
      options.reducedMotion
    );
    drawDojoPad(
      ctx,
      layout.dojoStations.criticPedestal.x,
      layout.dojoStations.criticPedestal.y,
      'verification',
      'CRITIC PAD',
      'POP DECOY',
      Boolean(trained?.critic_wisp),
      time,
      options.reducedMotion
    );
  }

  // 8. Optional Mini-Pedestal (backward compatibility)
  if (layout.pedestalPos) {
    const p = layout.pedestalPos;
    const active = options.tutorialStep >= 4;
    ctx.save();
    if (active) {
      ctx.fillStyle = 'rgba(46, 139, 192, 0.2)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.stoneHighlight;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const bob = options.reducedMotion ? 0 : Math.sin(time * 3.5) * 3;
    ctx.fillStyle = active ? PALETTE.runeContext : PALETTE.textMuted;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 16 + bob);
    ctx.lineTo(p.x + 10, p.y - 4 + bob);
    ctx.lineTo(p.x, p.y + 8 + bob);
    ctx.lineTo(p.x - 10, p.y - 4 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 9. Summoning Shrine (Zones 2 & 3)
  if (layout.shrinePos) {
    drawSummoningShrine(ctx, layout.shrinePos, time, options.shrineHighlighted, options.reducedMotion);
  }

  // 10. Ivy-Wrapped Ancient Zelda-Style Stone Temple Pillars (Zones 3 & 4)
  for (const pillar of layout.pillars) {
    drawCrystalObelisk(ctx, pillar, layout.id === 4, time, options.reducedMotion);
  }

  // 11. Runic Stone Archways (Prev / Next)
  if (layout.archwayPrev) {
    drawArchway(
      ctx,
      layout.archwayPrev.x,
      layout.archwayPrev.y,
      true,
      layout.archwayPrev.label,
      time,
      options.reducedMotion
    );
  }
  if (layout.archwayNext) {
    drawArchway(
      ctx,
      layout.archwayNext.x,
      layout.archwayNext.y,
      options.nextArchUnlocked,
      options.nextArchUnlocked ? layout.archwayNext.label : 'LOCKED GATE',
      time,
      options.reducedMotion
    );
  }
}

function renderZoneFloorMarkings(
  ctx: CanvasRenderingContext2D,
  layout: ZoneLayout,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  if (layout.id === 1) {
    // Zone 1: Observatory Meadow warm limestone courtyard ring & stepping-stone paths
    const cx = 610;
    const cy = 380;

    // Warm limestone stepping-stone walkway linking spawn -> ring -> spark -> dummy -> east archway
    ctx.strokeStyle = PALETTE.limestone;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(220, 380);
    ctx.lineTo(610, 380);
    ctx.lineTo(820, 350);
    ctx.lineTo(1110, 355);
    ctx.moveTo(610, 380);
    ctx.lineTo(820, 470);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(138, 123, 97, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Limestone sunlit observatory plaza circle
    ctx.fillStyle = 'rgba(223, 213, 188, 0.72)';
    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 138, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Antique-gold etched astrolabe dial
    ctx.save();
    ctx.translate(cx, cy);
    if (!reducedMotion) ctx.rotate(time * 0.06);
    ctx.strokeStyle = 'rgba(140, 106, 50, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 108, Math.sin(a) * 108);
      ctx.lineTo(Math.cos(a) * 136, Math.sin(a) * 136);
      ctx.stroke();
    }
    ctx.restore();
  } else if (layout.id === 2 && layout.shrinePos && layout.dojoStations) {
    // Zone 2: Woodland Familiar Glade warm sandstone/timber paths linking Shrine -> 3 Pads
    const s = layout.shrinePos;
    const st = layout.dojoStations;
    const links: Array<{ to: { x: number; y: number }; accent: string }> = [
      { to: st.scoutDummy, accent: 'rgba(46, 139, 192, 0.45)' },
      { to: st.wardLauncher, accent: 'rgba(200, 90, 124, 0.45)' },
      { to: st.criticPedestal, accent: 'rgba(46, 158, 107, 0.45)' },
    ];

    for (const link of links) {
      // Wide sandstone footpath
      ctx.strokeStyle = PALETTE.flagstone;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + 150, s.y);
      ctx.lineTo(s.x + 210, link.to.y);
      ctx.lineTo(link.to.x, link.to.y);
      ctx.stroke();

      // Colored storybook inlay line
      ctx.strokeStyle = link.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Warm sandstone clearing circle around Shrine
    ctx.fillStyle = 'rgba(223, 213, 188, 0.65)';
    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (layout.id === 3) {
    // Zone 3: Ancient Garden Ruins weathered tan flagstones & central courtyard circle
    ctx.strokeStyle = PALETTE.flagstone;
    ctx.lineWidth = 26;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(390, 225);
    ctx.lineTo(890, 225);
    ctx.lineTo(890, 495);
    ctx.lineTo(390, 495);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = 'rgba(214, 200, 169, 0.68)';
    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(640, 355, 162, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(140, 106, 50, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(640, 355, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (layout.id === 4) {
    // Zone 4: Highland Temple Plateau pale marble temple rings & golden inlay seal
    const cx = 780;
    const cy = 355;

    ctx.fillStyle = 'rgba(232, 223, 200, 0.72)';
    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 218, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    if (!reducedMotion) ctx.rotate(-time * 0.08);
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ancient 6-point golden temple seal
    ctx.strokeStyle = 'rgba(184, 59, 75, 0.25)';
    ctx.lineWidth = 2;
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + t * Math.PI;
        const px = Math.cos(a) * 148;
        const py = Math.sin(a) * 148;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawDojoPad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rune: HabitRuneKey,
  title: string,
  subtitle: string,
  trained: boolean,
  time: number,
  reducedMotion: boolean
): void {
  const pulse = reducedMotion ? 1 : 0.96 + 0.04 * Math.sin(time * 3.5 + y * 0.02);
  const accent = trained
    ? PALETTE.runeVerification
    : rune === 'context'
      ? PALETTE.runeContext
      : rune === 'constraints'
        ? PALETTE.runeConstraints
        : PALETTE.runeVerification;

  ctx.save();

  // Warm sunlit emerald halo when trained
  if (trained) {
    const grad = ctx.createRadialGradient(x, y, 16, x, y, 64 * pulse);
    grad.addColorStop(0, 'rgba(46, 158, 107, 0.32)');
    grad.addColorStop(1, 'rgba(46, 158, 107, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 64 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved sunlit sandstone floor pad
  ctx.fillStyle = trained ? 'rgba(232, 245, 233, 0.88)' : 'rgba(223, 213, 188, 0.9)';
  ctx.strokeStyle = trained ? PALETTE.runeVerification : PALETTE.stoneDeep;
  ctx.lineWidth = trained ? 3.2 : 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 62, y - 42, 124, 84, 14);
  ctx.fill();
  ctx.stroke();

  // Inner carved rune border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.roundRect(x - 54, y - 34, 108, 68, 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Small rune emblem on left edge of pad
  drawRuneShape(ctx, rune, x - 44, y - 24, 7.5, true, true);

  // Crisp parchment-contrasted label below pad
  ctx.font = '800 11px Georgia, Inter, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3.2;
  const labelText = trained ? `✓ ${title} READY` : `${title} • ${subtitle}`;
  ctx.strokeText(labelText, x, y + 54);
  ctx.fillStyle = trained ? PALETTE.runeVerificationGlow : PALETTE.parchment;
  ctx.fillText(labelText, x, y + 54);

  // Green checkmark badge on top-right corner when trained
  if (trained) {
    ctx.fillStyle = PALETTE.runeVerification;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 48, y - 28, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = PALETTE.parchment;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 43, y - 28);
    ctx.lineTo(x + 46.5, y - 24.5);
    ctx.lineTo(x + 53.5, y - 31.5);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSummoningShrine(
  ctx: CanvasRenderingContext2D,
  s: { x: number; y: number; r: number },
  time: number,
  highlighted: boolean,
  reducedMotion: boolean
): void {
  const pulse = reducedMotion ? 1 : 1 + 0.04 * Math.sin(time * 3);
  ctx.save();

  // Outer golden-azure sanctuary ring
  ctx.fillStyle = highlighted ? 'rgba(217, 155, 38, 0.22)' : 'rgba(217, 155, 38, 0.1)';
  ctx.strokeStyle = highlighted ? PALETTE.runeGoal : PALETTE.runeContext;
  ctx.lineWidth = highlighted ? 3 : 2.2;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * pulse + 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rotating inner rune ring
  ctx.save();
  ctx.translate(s.x, s.y);
  if (!reducedMotion) ctx.rotate(time * 0.55);
  ctx.strokeStyle = 'rgba(140, 106, 50, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Octagonal carved sunlit marble pedestal
  ctx.fillStyle = PALETTE.stoneWall;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    const px = s.x + Math.cos(a) * 29;
    const py = s.y + Math.sin(a) * 29;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner raised limestone plate
  ctx.fillStyle = PALETTE.stoneHighlight;
  ctx.beginPath();
  ctx.arc(s.x, s.y - 2, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing antique-gold crystal core
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y - 12);
  ctx.lineTo(s.x + 9, s.y - 2);
  ctx.lineTo(s.x, s.y + 8);
  ctx.lineTo(s.x - 9, s.y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 12px Georgia, Inter, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3.5;
  ctx.strokeText('SUMMONING SHRINE [E]', s.x, s.y + 48);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('SUMMONING SHRINE [E]', s.x, s.y + 48);
  ctx.restore();
}

/**
 * Ivy-wrapped ancient Zelda-style carved stone temple pillar.
 */
function drawCrystalObelisk(
  ctx: CanvasRenderingContext2D,
  pillar: ObstacleCircle,
  isSanctum: boolean,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  // Soft sunlit ground shadow
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(pillar.x + 4, pillar.y + 12, pillar.r + 5, pillar.r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base carved sandstone plinth
  ctx.fillStyle = PALETTE.stoneDeep;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const px = pillar.x + Math.cos(a) * pillar.r;
    const py = pillar.y + Math.sin(a) * pillar.r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Raised 2.5D weathered temple stone column cap
  const rInner = pillar.r * 0.78;
  const topY = pillar.y - 8;
  ctx.fillStyle = isSanctum ? PALETTE.marble : PALETTE.stoneHighlight;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const px = pillar.x + Math.cos(a) * rInner;
    const py = topY + Math.sin(a) * rInner;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trailing green ivy vines wrapped around stone edge
  ctx.strokeStyle = PALETTE.hedgeLeaf;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pillar.x - rInner * 0.6, topY + rInner * 0.4);
  ctx.quadraticCurveTo(pillar.x - rInner * 0.2, topY + rInner * 0.9, pillar.x + rInner * 0.5, topY + rInner * 0.55);
  ctx.stroke();

  // Tiny ivy leaf buds
  ctx.fillStyle = PALETTE.hedgeHighlight;
  ctx.beginPath();
  ctx.arc(pillar.x - rInner * 0.5, topY + rInner * 0.5, 3.5, 0, Math.PI * 2);
  ctx.arc(pillar.x + rInner * 0.35, topY + rInner * 0.65, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Embedded sunlit temple gem
  const glowPulse = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(time * 3 + pillar.x * 0.02);
  ctx.fillStyle = isSanctum ? PALETTE.runeGoal : PALETTE.runeVerification;
  ctx.globalAlpha = glowPulse;
  ctx.beginPath();
  ctx.moveTo(pillar.x, topY - 7);
  ctx.lineTo(pillar.x + 6, topY);
  ctx.lineTo(pillar.x, topY + 7);
  ctx.lineTo(pillar.x - 6, topY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

function drawArchway(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  unlocked: boolean,
  label: string,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();
  const glow = unlocked ? PALETTE.parchment : PALETTE.textMuted;
  const pulse = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 4);

  if (unlocked) {
    const grad = ctx.createRadialGradient(x, y, 6, x, y, 54 * pulse);
    grad.addColorStop(0, 'rgba(217, 155, 38, 0.38)');
    grad.addColorStop(0.6, 'rgba(46, 158, 107, 0.18)');
    grad.addColorStop(1, 'rgba(46, 158, 107, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 54 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved sandstone stone gate frame
  ctx.fillStyle = PALETTE.stoneWall;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 18, y - 38, 36, 76, 12);
  ctx.fill();
  ctx.stroke();

  // Antique-gold keystone rune accent at top
  ctx.fillStyle = unlocked ? PALETTE.runeGoal : PALETTE.stoneDeep;
  ctx.beginPath();
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x + 8, y - 34);
  ctx.lineTo(x, y - 26);
  ctx.lineTo(x - 8, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm sunlit emerald/gold portal shimmer
  ctx.fillStyle = unlocked ? 'rgba(46, 158, 107, 0.65)' : 'rgba(138, 123, 97, 0.35)';
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 25, 20, 50, 8);
  ctx.fill();
  if (unlocked) {
    ctx.fillStyle = 'rgba(250, 243, 224, 0.55)';
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 18, 8, 36, 4);
    ctx.fill();
  }

  ctx.font = '800 12px Georgia, Inter, serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3.5;
  ctx.strokeText(label, x, y + 52);
  ctx.fillStyle = glow;
  ctx.fillText(label, x, y + 52);
  ctx.restore();
}
