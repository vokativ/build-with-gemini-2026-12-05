// 4-Zone Astral World Geometry, Beveled Stonework, Ley-Lines, Dojo Stations, Crystal Pillars & Archways
// Logical coordinates: 1280 x 720 viewport, 48px stone tiles.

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

// Deterministic ambient star-motes in the obsidian astral void & arena edges
const STAR_MOTES = Array.from({ length: 42 }, (_, i) => {
  const seed = (i + 1) * 137.508;
  return {
    x: ((seed * 19.3) % (WORLD_WIDTH - 40)) + 20,
    y: ((seed * 31.7) % (WORLD_HEIGHT - 40)) + 20,
    size: 1.1 + (i % 3) * 0.7,
    phase: (i * 1.17) % (Math.PI * 2),
    color:
      i % 5 === 0
        ? PALETTE.runeGoalGlow
        : i % 3 === 0
          ? PALETTE.runeContextGlow
          : '#E0E7FF',
  };
});

export const ZONE_LAYOUTS: Record<ZoneId, ZoneLayout> = {
  1: {
    id: 1,
    name: 'Zone 1: Astral Observatory',
    subtitle: "Apprentice's Trial",
    bounds: { left: 90, top: 105, right: 1190, bottom: 600 },
    spawn: { x: 240, y: 380 },
    pillars: [],
    lanterns: [
      { x: 230, y: 195, r: 155 },
      { x: 610, y: 380, r: 185 },
      { x: 840, y: 385, r: 165 },
      { x: 410, y: 245, r: 145 },
    ],
    sparkPos: { x: 610, y: 380 },
    tutorialCircle: { x: 410, y: 380, r: 54 },
    archmagePos: { x: 410, y: 235 },
    dummyPos: { x: 820, y: 350 },
    holoDummyPos: { x: 820, y: 470 },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 2, label: 'Z2: Familiar Dojo' },
  },
  2: {
    id: 2,
    name: 'Zone 2: Familiar Dojo',
    subtitle: 'Train Your Helpers',
    bounds: { left: 90, top: 105, right: 1190, bottom: 600 },
    spawn: { x: 210, y: 360 },
    pillars: [],
    lanterns: [
      { x: 470, y: 355, r: 175 },
      { x: 880, y: 205, r: 130 },
      { x: 920, y: 355, r: 130 },
      { x: 880, y: 505, r: 130 },
    ],
    shrinePos: { x: 470, y: 355, r: 46 },
    dojoStations: {
      scoutDummy: { x: 880, y: 205 },
      wardLauncher: { x: 920, y: 355 },
      criticPedestal: { x: 880, y: 505 },
    },
    archwayPrev: { x: 135, y: 355, r: 40, targetZone: 1, label: 'Z1: Observatory' },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 3, label: 'Z3: Courtyard Arena' },
  },
  3: {
    id: 3,
    name: 'Zone 3: Twilight Courtyard',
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
      { x: 640, y: 355, r: 185 },
      { x: 390, y: 225, r: 120 },
      { x: 890, y: 225, r: 120 },
      { x: 390, y: 495, r: 120 },
      { x: 890, y: 495, r: 120 },
    ],
    shrinePos: { x: 640, y: 355, r: 48 },
    archwayPrev: { x: 135, y: 355, r: 40, targetZone: 2, label: 'Z2: Familiar Dojo' },
    archwayNext: { x: 1135, y: 355, r: 44, targetZone: 4, label: 'Z4: Hydra Sanctum' },
  },
  4: {
    id: 4,
    name: 'Zone 4: Hydra Sanctum',
    subtitle: 'The Hallucination Hydra',
    bounds: { left: 95, top: 110, right: 1185, bottom: 605 },
    spawn: { x: 250, y: 430 },
    pillars: [
      { x: 330, y: 245, r: 26 },
      { x: 330, y: 505, r: 26 },
    ],
    lanterns: [
      { x: 860, y: 335, r: 230 },
      { x: 290, y: 380, r: 155 },
      { x: 640, y: 190, r: 135 },
    ],
    archwayPrev: { x: 140, y: 355, r: 40, targetZone: 3, label: 'Z3: Courtyard' },
  },
};

/**
 * Clamp entity inside zone bounds and gently slide around circular crystal pillars.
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
 * Render the V2 Cel-Shaded Astral Observatory / Dojo / Courtyard / Hydra Sanctum world.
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

  // 1. Deep obsidian astral outer void
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Subtle ambient star-motes in the outer void
  for (const star of STAR_MOTES) {
    const twinkle = options.reducedMotion ? 0.55 : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.1 + star.phase));
    const driftY = options.reducedMotion ? 0 : Math.sin(time * 0.6 + star.phase) * 3;
    ctx.save();
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(star.x, star.y + driftY, star.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Beveled 2.5D Stone Walls & Arena Floor
  const { left, top, right, bottom } = layout.bounds;
  const w = right - left;
  const h = bottom - top;

  ctx.save();
  // Outer drop-elevation plinth
  ctx.beginPath();
  ctx.roundRect(left - 24, top - 22, w + 48, h + 52, 30);
  ctx.fillStyle = PALETTE.stoneDeep;
  ctx.fill();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Main raised beveled stone wall parapet
  ctx.beginPath();
  ctx.roundRect(left - 18, top - 20, w + 36, h + 38, 26);
  ctx.fillStyle = layout.id === 4 ? '#2E1B3E' : PALETTE.stoneWall;
  ctx.fill();
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top-edge luminous stone bevel highlight
  ctx.beginPath();
  ctx.roundRect(left - 15, top - 17, w + 30, h + 32, 23);
  ctx.strokeStyle = layout.id === 4 ? 'rgba(225, 29, 72, 0.35)' : 'rgba(100, 119, 184, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner brass/obsidian wall rivets
  const corners = [
    [left - 8, top - 8],
    [right + 8, top - 8],
    [left - 8, bottom + 8],
    [right + 8, bottom + 8],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = layout.id === 4 ? PALETTE.bossCrimson : PALETTE.runeGoal;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Recessed floor clip region
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 18);
  ctx.fillStyle = floorColor;
  ctx.fill();
  ctx.clip();

  // 3. Low-contrast beveled stone tiles with subtle grout lines
  const tileSize = 48;
  ctx.fillStyle = tileColor;
  ctx.globalAlpha = layout.id === 4 ? 0.32 : 0.42;
  for (let gx = left; gx < right; gx += tileSize) {
    for (let gy = top; gy < bottom; gy += tileSize) {
      const ix = Math.floor((gx - left) / tileSize);
      const iy = Math.floor((gy - top) / tileSize);
      if ((ix + iy) % 2 === 0) {
        ctx.fillRect(gx + 2, gy + 2, tileSize - 4, tileSize - 4);
      }
    }
  }
  ctx.globalAlpha = 1;

  // Inner top wall cast shadow onto floor (2.5D depth)
  const topShadow = ctx.createLinearGradient(0, top, 0, top + 28);
  topShadow.addColorStop(0, 'rgba(6, 9, 22, 0.55)');
  topShadow.addColorStop(1, 'rgba(6, 9, 22, 0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(left, top, w, 28);

  // 4. Etched Glowing Ley-Lines & Astrolabe Floor Markings per Zone
  renderZoneFloorMarkings(ctx, layout, time, options.reducedMotion);

  // 5. Warm Astral Lantern Pools
  for (const lantern of layout.lanterns) {
    const pulse = options.reducedMotion ? 1 : 0.95 + 0.05 * Math.sin(time * 2.2 + lantern.x * 0.01);
    const grad = ctx.createRadialGradient(
      lantern.x,
      lantern.y,
      8,
      lantern.x,
      lantern.y,
      lantern.r * pulse
    );
    if (layout.id === 4) {
      grad.addColorStop(0, 'rgba(225, 29, 72, 0.16)');
      grad.addColorStop(0.55, 'rgba(192, 38, 211, 0.07)');
      grad.addColorStop(1, 'rgba(192, 38, 211, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 228, 158, 0.14)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, lantern.r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle floating dust / star-motes inside arena
  for (let i = 0; i < 14; i++) {
    const m = STAR_MOTES[i * 2];
    if (m.x > left + 16 && m.x < right - 16 && m.y > top + 16 && m.y < bottom - 16) {
      const a = options.reducedMotion ? 0.28 : 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(time * 1.8 + m.phase));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = layout.id === 4 ? PALETTE.bossMagenta : m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size * 1.1, 0, Math.PI * 2);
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
    ctx.fillStyle = 'rgba(255, 201, 60, 0.14)';
    ctx.strokeStyle = PALETTE.runeGoal;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '800 13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 3.5;
    ctx.strokeText('STEP HERE (WASD)', c.x, c.y + c.r + 20);
    ctx.fillStyle = PALETTE.runeGoalGlow;
    ctx.fillText('STEP HERE (WASD)', c.x, c.y + c.r + 20);
    ctx.restore();
  }

  // 7. Zone 2 Familiar Dojo Labeled Floor Pads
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
      'POP MIRAGE',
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
      ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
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

  // 10. Faceted Crystal Obelisk Pillars (Zones 3 & 4)
  for (const pillar of layout.pillars) {
    drawCrystalObelisk(ctx, pillar, layout.id === 4, time, options.reducedMotion);
  }

  // 11. Runic Archways (Prev / Next)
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
    // Zone 1: Astral Observatory astrolabe rings & etched ley-lines
    const cx = 610;
    const cy = 380;
    ctx.strokeStyle = PALETTE.leyLineGold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    if (!reducedMotion) ctx.rotate(time * 0.08);
    ctx.strokeStyle = 'rgba(255, 201, 60, 0.16)';
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 125, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Cardinal astrolabe spokes
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 125, Math.sin(a) * 125);
      ctx.lineTo(Math.cos(a) * 175, Math.sin(a) * 175);
      ctx.stroke();
    }
    ctx.restore();

    // Etched ley-lines linking tutorial circle -> spark -> dummies -> archway
    ctx.strokeStyle = PALETTE.leyLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(410, 380);
    ctx.lineTo(610, 380);
    ctx.lineTo(820, 350);
    ctx.moveTo(610, 380);
    ctx.lineTo(820, 470);
    ctx.moveTo(820, 350);
    ctx.lineTo(1110, 355);
    ctx.stroke();
  } else if (layout.id === 2 && layout.shrinePos && layout.dojoStations) {
    // Zone 2: Familiar Dojo precision ley-circuits linking Shrine -> 3 Stations
    const s = layout.shrinePos;
    const st = layout.dojoStations;
    const links: Array<{ to: { x: number; y: number }; color: string }> = [
      { to: st.scoutDummy, color: 'rgba(34, 211, 238, 0.25)' },
      { to: st.wardLauncher, color: 'rgba(244, 63, 142, 0.25)' },
      { to: st.criticPedestal, color: 'rgba(16, 232, 160, 0.25)' },
    ];
    for (const link of links) {
      ctx.strokeStyle = link.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + 150, s.y);
      ctx.lineTo(s.x + 210, link.to.y);
      ctx.lineTo(link.to.x, link.to.y);
      ctx.stroke();
    }
    // Outer Dojo training circle around Shrine
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 130, 0, Math.PI * 2);
    ctx.stroke();
  } else if (layout.id === 3) {
    // Zone 3: Twilight Courtyard 4-pillar resonance diamond & starlight rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(390, 225);
    ctx.lineTo(890, 225);
    ctx.lineTo(890, 495);
    ctx.lineTo(390, 495);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(192, 132, 252, 0.18)';
    ctx.beginPath();
    ctx.arc(640, 355, 190, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(640, 355, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (layout.id === 4) {
    // Zone 4: Hydra Sanctum crimson-magenta ritual sigil
    const cx = 780;
    const cy = 355;
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 225, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    if (!reducedMotion) ctx.rotate(-time * 0.1);
    ctx.strokeStyle = 'rgba(192, 38, 211, 0.24)';
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 152, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 6-point astral containment hexagram
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.15)';
    ctx.lineWidth = 1.8;
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + t * Math.PI;
        const px = Math.cos(a) * 150;
        const py = Math.sin(a) * 150;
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

  // Outer glow ring when trained
  if (trained) {
    const grad = ctx.createRadialGradient(x, y, 16, x, y, 64 * pulse);
    grad.addColorStop(0, 'rgba(16, 232, 160, 0.3)');
    grad.addColorStop(1, 'rgba(16, 232, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 64 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Octagonal beveled floor pad
  ctx.fillStyle = trained ? 'rgba(16, 232, 160, 0.14)' : 'rgba(20, 28, 52, 0.72)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = trained ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x - 62, y - 42, 124, 84, 14);
  ctx.fill();
  ctx.stroke();

  // Inner dashed frame
  ctx.strokeStyle = trained ? 'rgba(167, 243, 208, 0.5)' : 'rgba(203, 213, 225, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.roundRect(x - 54, y - 34, 108, 68, 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Small rune emblem on left edge of pad
  drawRuneShape(ctx, rune, x - 44, y - 24, 7.5, true, true);

  // Crisp pad title & status label below pad
  ctx.font = '800 11px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  const labelText = trained ? `✓ ${title} READY` : `${title} • ${subtitle}`;
  ctx.strokeText(labelText, x, y + 54);
  ctx.fillStyle = trained ? PALETTE.runeVerificationGlow : accent;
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

    ctx.strokeStyle = PALETTE.void;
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

  // Outer astral safe ring
  ctx.fillStyle = highlighted ? 'rgba(34, 211, 238, 0.22)' : 'rgba(34, 211, 238, 0.1)';
  ctx.strokeStyle = PALETTE.runeContext;
  ctx.lineWidth = highlighted ? 3 : 2;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * pulse + 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rotating inner rune ring
  ctx.save();
  ctx.translate(s.x, s.y);
  if (!reducedMotion) ctx.rotate(time * 0.55);
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Octagonal beveled obsidian pedestal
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

  // Inner raised plate
  ctx.fillStyle = PALETTE.stoneHighlight;
  ctx.beginPath();
  ctx.arc(s.x, s.y - 2, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing golden crystal core
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.beginPath();
  ctx.moveTo(s.x, s.y - 12);
  ctx.lineTo(s.x + 9, s.y - 2);
  ctx.lineTo(s.x, s.y + 8);
  ctx.lineTo(s.x - 9, s.y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 12px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3.5;
  ctx.strokeText('SUMMONING SHRINE [E]', s.x, s.y + 48);
  ctx.fillStyle = PALETTE.runeContextGlow;
  ctx.fillText('SUMMONING SHRINE [E]', s.x, s.y + 48);
  ctx.restore();
}

function drawCrystalObelisk(
  ctx: CanvasRenderingContext2D,
  pillar: ObstacleCircle,
  isSanctum: boolean,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  // Ground shadow
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(pillar.x, pillar.y + 12, pillar.r + 5, pillar.r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base hexagonal obsidian plinth
  ctx.fillStyle = isSanctum ? '#291538' : PALETTE.stoneDeep;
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

  // Raised 2.5D crystal obelisk facets
  const rInner = pillar.r * 0.72;
  const topY = pillar.y - 8;
  ctx.fillStyle = isSanctum ? '#4A184D' : PALETTE.stoneWall;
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

  // Bright top-left cel facet highlight
  ctx.fillStyle = isSanctum ? 'rgba(225, 29, 72, 0.35)' : 'rgba(100, 119, 184, 0.45)';
  ctx.beginPath();
  ctx.moveTo(pillar.x, topY);
  ctx.lineTo(pillar.x - rInner * 0.86, topY - rInner * 0.5);
  ctx.lineTo(pillar.x, topY - rInner);
  ctx.lineTo(pillar.x + rInner * 0.86, topY - rInner * 0.5);
  ctx.closePath();
  ctx.fill();

  // Glowing crystal core shard
  const glowPulse = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(time * 3 + pillar.x * 0.02);
  ctx.fillStyle = isSanctum ? PALETTE.bossCrimson : PALETTE.runeContext;
  ctx.globalAlpha = glowPulse;
  ctx.beginPath();
  ctx.moveTo(pillar.x, topY - 8);
  ctx.lineTo(pillar.x + 6, topY);
  ctx.lineTo(pillar.x, topY + 8);
  ctx.lineTo(pillar.x - 6, topY);
  ctx.closePath();
  ctx.fill();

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
  const glow = unlocked ? PALETTE.runeVerification : PALETTE.textMuted;
  const pulse = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 4);

  if (unlocked) {
    const grad = ctx.createRadialGradient(x, y, 6, x, y, 52 * pulse);
    grad.addColorStop(0, 'rgba(16, 232, 160, 0.36)');
    grad.addColorStop(1, 'rgba(16, 232, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 52 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beveled obsidian stone gate frame
  ctx.fillStyle = PALETTE.stoneWall;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 18, y - 38, 36, 76, 12);
  ctx.fill();
  ctx.stroke();

  // Keystone rune accent at top
  ctx.fillStyle = unlocked ? PALETTE.runeVerification : PALETTE.stoneHighlight;
  ctx.beginPath();
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x + 8, y - 34);
  ctx.lineTo(x, y - 26);
  ctx.lineTo(x - 8, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Portal energy veil
  ctx.fillStyle = unlocked ? 'rgba(16, 232, 160, 0.58)' : 'rgba(148, 163, 184, 0.2)';
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 25, 20, 50, 8);
  ctx.fill();
  if (unlocked) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 18, 8, 36, 4);
    ctx.fill();
  }

  ctx.font = '800 12px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3.5;
  ctx.strokeText(label, x, y + 52);
  ctx.fillStyle = glow;
  ctx.fillText(label, x, y + 52);
  ctx.restore();
}
