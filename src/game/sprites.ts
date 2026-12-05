// V2 Cel-Shaded Astral Indie-RPG Procedural 2D Canvas Sprites
// Crisp obsidian ink outlines, faceted cel shading, luminous eyes, holographic scanlines on Mirages.

import { PALETTE, RUNE_SPECS, drawRuneShape, type HabitRuneKey } from './palette.ts';
import type { ProtectionRing, SpiritAnimal } from './types.ts';

export interface WizardRenderState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingX: number;
  facingY: number;
  arcaneFocus: boolean;
  focusBudgetPct?: number;
  activeRune: HabitRuneKey;
  invulnTimer: number;
  wandWobbleTimer: number; // Comical wobble/boing on Miscast
  hopTimer: number;
  scarfTrail: Array<{ x: number; y: number }>;
  dizzyTimer: number;
}

export interface ImpRenderState {
  id: string;
  x: number;
  y: number;
  r: number;
  isMirage: boolean;
  verified: boolean;
  weakSpotMarked: boolean;
  hp: number;
  maxHp: number;
  hitFlash: number;
  poofTimer: number; // >0 when inflating before confetti poof
  phase: number;
  callout?: string;
}

export interface FamiliarRenderState {
  id: 'scout_sprite' | 'ward_golem' | 'critic_wisp';
  x: number;
  y: number;
  state: 'ORBIT' | 'SEEK_TARGET' | 'ACTING' | 'SYNERGY_LINK' | 'MISBEHAVING' | 'COOLDOWN';
  misbehavior?: string;
  shieldAngle?: number;
  callout?: string;
  phase: number;
}

export interface HydraHeadRenderState {
  id: 'tall_tale' | 'mirage' | 'ramble';
  x: number;
  y: number;
  isReal: boolean;
  miragePopped: boolean;
  verified: boolean;
  weaknessElement: 'Frost' | 'Spark' | 'Sun';
  telegraphProgress: number; // 0..1 when inhaling Glitter-Confetti Breath
  callout?: string;
}

export interface HydraRenderState {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  crownsRemaining: number;
  tamed: boolean;
  tameAnimProgress: number; // 0..1 shrink into sleek Spirit-Wyrm
  hitFlash: number;
  heads: HydraHeadRenderState[];
}

function drawGroundShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHoloScanlines(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();
  const scroll = reducedMotion ? 0 : (time * 28) % 6;
  ctx.fillStyle = PALETTE.holoScan;
  for (let sy = top + scroll; sy < top + height; sy += 6) {
    ctx.fillRect(left, sy, width, 1.6);
  }
  ctx.restore();
}

function wrapCalloutLines(text: string, maxCharsPerLine = 28): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [''];
  if (cleaned.length <= maxCharsPerLine) return [cleaned];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // Merge beyond 3 lines cleanly into line 3 if text is unusually long
  if (lines.length > 3) {
    const merged = [lines[0], lines[1], lines.slice(2).join(' ')];
    return merged;
  }
  return lines;
}

function drawMicroCallout(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color: string = PALETTE.parchmentBorder
): void {
  ctx.save();
  ctx.font = '700 12px Georgia, Inter, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapCalloutLines(text, 28);
  const lineHeight = 15;
  const padX = 11;
  const padY = 6;
  const maxLineWidth = Math.max(...lines.map((l) => ctx.measureText(l).width), 24);
  const w = maxLineWidth + padX * 2;
  const h = lines.length * lineHeight + padY * 2;
  // Grow upward for multi-line bubbles so they never overlap the sprite below
  const centerY = y - ((lines.length - 1) * lineHeight) / 2;

  // Warm illuminated parchment scroll pill
  ctx.fillStyle = 'rgba(250, 243, 224, 0.96)';
  ctx.strokeStyle = '#8C6A32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, centerY - h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle colored accent bar on top rim so speaker/role color still reads cleanly
  if (color && color !== PALETTE.parchmentBorder) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - w / 2 + 6, centerY - h / 2 + 1.5, w - 12, 2.5, 2);
    ctx.fill();
  }

  ctx.fillStyle = '#2B1E16';
  const firstLineY = centerY - ((lines.length - 1) * lineHeight) / 2 + 1;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, firstLineY + i * lineHeight);
  }
  ctx.restore();
}

/**
 * 1. Hooded Luminous-Eyed Astral Battlemage (Player)
 */
export function drawWizard(
  ctx: CanvasRenderingContext2D,
  w: WizardRenderState,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  // Invulnerability soft flash
  if (w.invulnTimer > 0 && Math.floor(time * 14) % 2 === 0) {
    ctx.globalAlpha = 0.65;
  }

  // Ground shadow
  drawGroundShadow(ctx, w.x, w.y + 19, 18, 8.5);

  // Bullet-Time Focus Arc ring when arcaneFocus is active
  if (w.arcaneFocus) {
    const pct = Math.max(0, Math.min(100, w.focusBudgetPct ?? 100)) / 100;
    const arcColor = pct < 0.25 ? PALETTE.meterResolve : PALETTE.runeContext;
    ctx.save();
    ctx.translate(w.x, w.y + 6);

    // Subtle dark backing track
    ctx.strokeStyle = 'rgba(13, 17, 36, 0.68)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();

    // Inner rotating astrolabe ticks
    ctx.save();
    if (!reducedMotion) ctx.rotate(time * 1.4);
    ctx.strokeStyle = 'rgba(255, 201, 60, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Depleting Focus Budget Arc (starts at top -PI/2, sweeps clockwise)
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + Math.PI * 2 * pct;
    ctx.strokeStyle = arcColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 42, startAngle, endAngle);
    ctx.stroke();

    // Luminous leading pip at end of focus arc
    if (pct > 0.02) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(Math.cos(endAngle) * 42, Math.sin(endAngle) * 42, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Flowing astral energy scarf ribbon
  if (w.scarfTrail.length > 0) {
    for (let i = w.scarfTrail.length - 1; i >= 0; i--) {
      const pt = w.scarfTrail[i];
      const r = i === 0 ? 6.5 : 4.2;
      ctx.fillStyle = i === 0 ? PALETTE.runeContext : PALETTE.runeGoal;
      ctx.strokeStyle = PALETTE.void;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - r);
      ctx.lineTo(pt.x + r * 1.2, pt.y);
      ctx.lineTo(pt.x, pt.y + r);
      ctx.lineTo(pt.x - r * 1.2, pt.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  const speed = Math.hypot(w.vx, w.vy);
  const idleSquash = reducedMotion ? 1 : 1 + 0.025 * Math.sin(time * 4.5 + speed * 0.02);
  const lean = Math.max(-0.14, Math.min(0.14, w.vx * 0.0006));

  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.scale(2 - idleSquash, idleSquash);
  ctx.rotate(lean);

  // Outer Battlemage Cloak Silhouette (sharp angular cel-shaded mantle)
  ctx.fillStyle = PALETTE.wizardHat;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, 17);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-9, -12);
  ctx.lineTo(9, -12);
  ctx.lineTo(14, -4);
  ctx.lineTo(16, 17);
  ctx.lineTo(6, 19);
  ctx.lineTo(0, 15);
  ctx.lineTo(-6, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cel-shaded inner robe panel
  ctx.fillStyle = PALETTE.wizardRobe;
  ctx.beginPath();
  ctx.moveTo(-9, 16);
  ctx.lineTo(-7, -7);
  ctx.lineTo(7, -7);
  ctx.lineTo(9, 16);
  ctx.closePath();
  ctx.fill();

  // Luminous cyan/gold stole & shoulder pauldrons
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.beginPath();
  ctx.moveTo(-3.2, -7);
  ctx.lineTo(3.2, -7);
  ctx.lineTo(4.5, 16);
  ctx.lineTo(-4.5, 16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.wizardTrim;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -4);
  ctx.lineTo(-7, -11);
  ctx.lineTo(-4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(15, -4);
  ctx.lineTo(7, -11);
  ctx.lineTo(4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pointed Arcane Hood (deep obsidian shadow inside + sharp peaked silhouette)
  ctx.fillStyle = PALETTE.wizardHat;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-13, -7);
  ctx.lineTo(-11, -18);
  ctx.lineTo(0, -30);
  ctx.lineTo(11, -18);
  ctx.lineTo(13, -7);
  ctx.quadraticCurveTo(0, -3, -13, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold-cyan hood rim trim
  ctx.strokeStyle = PALETTE.wizardTrim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -9);
  ctx.lineTo(0, -24);
  ctx.lineTo(10, -9);
  ctx.stroke();

  // Shadowed face cavity under hood
  ctx.fillStyle = PALETTE.void;
  ctx.beginPath();
  ctx.ellipse(0, -12.5, 8.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Luminous glowing astral eyes (shift smoothly toward facing direction)
  const eyeOffsetX = Math.max(-2.6, Math.min(2.6, w.facingX * 2.6));
  const eyeOffsetY = Math.max(-1.4, Math.min(1.4, w.facingY * 1.4));
  const eyeColor = w.arcaneFocus ? PALETTE.runeGoal : PALETTE.runeContextGlow;
  ctx.fillStyle = eyeColor;
  for (const ex of [-3.6, 3.6]) {
    ctx.beginPath();
    ctx.moveTo(ex + eyeOffsetX - 2.3, -12.8 + eyeOffsetY);
    ctx.lineTo(ex + eyeOffsetX, -14.2 + eyeOffsetY);
    ctx.lineTo(ex + eyeOffsetX + 2.3, -12.6 + eyeOffsetY);
    ctx.lineTo(ex + eyeOffsetX, -11.4 + eyeOffsetY);
    ctx.closePath();
    ctx.fill();
  }

  // Sleek Astral Battlemage Staff (raises overhead in Arcane Focus, wobbles on Miscast)
  ctx.save();
  const wobbleAngle =
    w.wandWobbleTimer > 0 && !reducedMotion
      ? Math.sin(w.wandWobbleTimer * 42) * 0.55 * Math.min(1, w.wandWobbleTimer * 2)
      : 0;
  const wandBaseX = w.arcaneFocus ? 12 : 16;
  const wandBaseY = w.arcaneFocus ? -9 : 3;
  ctx.translate(wandBaseX, wandBaseY);
  ctx.rotate((w.arcaneFocus ? -0.32 : 0.22) + wobbleAngle);

  // Dark shaft + gold ferrule
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -15);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.stoneRim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.lineTo(0, -14);
  ctx.stroke();

  // Crescent focus cradle around orb
  ctx.strokeStyle = PALETTE.runeGoal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -18, 7.5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Glowing faceted Rune Crystal tip
  const orbColor = RUNE_SPECS[w.activeRune].color;
  const orbSize = w.arcaneFocus ? 7.5 : 5.5;
  ctx.fillStyle = orbColor;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18 - orbSize);
  ctx.lineTo(orbSize * 0.78, -18);
  ctx.lineTo(0, -18 + orbSize);
  ctx.lineTo(-orbSize * 0.78, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-1, -19.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Dizzy stars if pushed back by Hydra breath without Ward
  if (w.dizzyTimer > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = PALETTE.runeGoal;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, -36 + Math.sin(a) * 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();
}

/**
 * 2. Regal Archmage Mentor with Rotating Astrolabe Halo (Zone 1 Guide NPC)
 */
export function drawArchmage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  speechBubble: string | null,
  reducedMotion: boolean
): void {
  ctx.save();

  // Astral safe-zone aura
  const auraR = reducedMotion ? 48 : 48 + Math.sin(time * 2.5) * 3;
  ctx.fillStyle = 'rgba(255, 201, 60, 0.12)';
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 6, auraR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawGroundShadow(ctx, x, y + 24, 22, 10);

  // Rotating Golden Astrolabe Halo behind head/shoulders
  ctx.save();
  ctx.translate(x, y - 16);
  if (!reducedMotion) ctx.rotate(time * 0.55);
  ctx.strokeStyle = PALETTE.runeGoal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.5)';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // 4 cardinal star nodes on astrolabe
  ctx.fillStyle = PALETTE.runeGoalGlow;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 26, Math.sin(a) * 26, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Regal Royal-Violet Cloak & Shoulder Mantle
  ctx.fillStyle = PALETTE.archmageCloak;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 23);
  ctx.lineTo(x - 16, y - 9);
  ctx.lineTo(x, y - 14);
  ctx.lineTo(x + 16, y - 9);
  ctx.lineTo(x + 20, y + 23);
  ctx.lineTo(x, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold embroidered mantle & trim
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 8);
  ctx.lineTo(x, y + 2);
  ctx.lineTo(x + 15, y - 8);
  ctx.lineTo(x + 12, y - 12);
  ctx.lineTo(x, y - 4);
  ctx.lineTo(x - 12, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sculpted angular silver beard & shadowed regal visage
  ctx.fillStyle = PALETTE.void;
  ctx.beginPath();
  ctx.arc(x, y - 15, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.archmageBeard;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 11);
  ctx.lineTo(x, y + 10);
  ctx.lineTo(x + 9, y - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous golden eyes
  ctx.fillStyle = PALETTE.runeGoalGlow;
  ctx.beginPath();
  ctx.ellipse(x - 4, y - 16, 2.4, 1.5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4, y - 16, 2.4, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tall Celestial Mitre / Crowned Hat
  ctx.fillStyle = '#3B0764';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 22);
  ctx.lineTo(x, y - 46);
  ctx.lineTo(x + 16, y - 22);
  ctx.quadraticCurveTo(x, y - 18, x - 16, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold forehead diamond on mitre
  drawRuneShape(ctx, 'goal', x, y - 29, 5, true, true);

  // Levitating Grimoire
  const bookBob = reducedMotion ? 0 : Math.sin(time * 3) * 4;
  const bx = x - 32;
  const by = y - 5 + bookBob;
  ctx.fillStyle = '#6D28D9';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx - 10, by - 7, 20, 15, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(bx - 7, by - 4, 5.5, 8.5);
  ctx.fillRect(bx + 1.5, by - 4, 5.5, 8.5);

  if (speechBubble) {
    drawMicroCallout(ctx, x, y - 62, speechBubble, PALETTE.runeGoalGlow);
  }
  ctx.restore();
}

/**
 * 3. Training Dummy (Real Armored Construct OR Shadowless Holographic Mirage)
 */
export function drawTrainingDummy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hitWobbleTime: number,
  reducedMotion: boolean,
  isHoloMirage = false
): void {
  ctx.save();

  // Real dummy casts a ground shadow; Holo Mirage casts ZERO shadow!
  if (!isHoloMirage) {
    drawGroundShadow(ctx, x, y + 20, 18, 8);
  }

  const glitchX = isHoloMirage && !reducedMotion && Math.sin(hitWobbleTime * 19 + x) > 0.85 ? 2 : 0;
  ctx.translate(x + glitchX, y + 16);

  const rot =
    hitWobbleTime > 0 && !reducedMotion
      ? Math.sin(hitWobbleTime * 24) * Math.exp(-(1 - hitWobbleTime) * 4) * 0.42
      : 0;
  ctx.rotate(rot);

  if (isHoloMirage) {
    ctx.globalAlpha = 0.72;
  }

  // Armored cross-post
  ctx.fillStyle = isHoloMirage ? '#1E3A8A' : PALETTE.stoneWall;
  ctx.strokeStyle = isHoloMirage ? PALETTE.runeContext : PALETTE.void;
  ctx.lineWidth = 2.5;
  if (isHoloMirage) ctx.setLineDash([5, 3]);
  ctx.fillRect(-4, -22, 8, 24);
  ctx.strokeRect(-4, -22, 8, 24);
  ctx.fillRect(-20, -25, 40, 6);
  ctx.strokeRect(-20, -25, 40, 6);

  // Faceted hexagonal armor torso
  ctx.fillStyle = isHoloMirage ? 'rgba(56, 189, 248, 0.32)' : PALETTE.golemBody;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(14, -34);
  ctx.lineTo(17, -19);
  ctx.lineTo(10, -6);
  ctx.lineTo(-10, -6);
  ctx.lineTo(-17, -19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Target bullseye emblem
  ctx.setLineDash([]);
  ctx.fillStyle = isHoloMirage ? PALETTE.runeContextGlow : PALETTE.textPrimary;
  ctx.beginPath();
  ctx.arc(0, -20, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isHoloMirage ? PALETTE.bossMagenta : PALETTE.meterResolve;
  ctx.beginPath();
  ctx.arc(0, -20, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.beginPath();
  ctx.arc(0, -20, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Helm head
  ctx.fillStyle = isHoloMirage ? 'rgba(56, 189, 248, 0.4)' : PALETTE.golemShoulder;
  ctx.strokeStyle = isHoloMirage ? PALETTE.runeContext : PALETTE.void;
  ctx.beginPath();
  ctx.moveTo(-9, -36);
  ctx.lineTo(-10, -48);
  ctx.lineTo(0, -53);
  ctx.lineTo(10, -48);
  ctx.lineTo(9, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing visor slit
  ctx.fillStyle = isHoloMirage ? PALETTE.runeContextGlow : PALETTE.runeGoal;
  ctx.fillRect(-6, -45, 12, 3);

  // Holographic scanlines overlay for Mirage Dummy
  if (isHoloMirage) {
    drawHoloScanlines(ctx, -20, -54, 40, 56, performance.now() * 0.001, reducedMotion);
  }

  ctx.restore();
}

/**
 * 3b. Fractured Spark (Zone 1 Opening Hook Crystal)
 */
export function drawFracturedSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  reducedMotion: boolean
): void {
  const bob = reducedMotion ? 0 : Math.sin(time * 3.8) * 5;
  const pulse = reducedMotion ? 1 : 0.92 + 0.12 * Math.sin(time * 5.2);

  ctx.save();
  drawGroundShadow(ctx, x, y + 26, 18, 7);

  // Luminous radial aura
  const grad = ctx.createRadialGradient(x, y + bob, 4, x, y + bob, 46 * pulse);
  grad.addColorStop(0, 'rgba(255, 201, 60, 0.45)');
  grad.addColorStop(0.55, 'rgba(34, 211, 238, 0.22)');
  grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y + bob, 46 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing outer target ring
  ctx.strokeStyle = PALETTE.runeGoal;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(x, y + bob, 32 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3 Orbiting Fractured Shards
  for (let i = 0; i < 3; i++) {
    const a = (reducedMotion ? 0 : time * 2.4) + (i * Math.PI * 2) / 3;
    const sx = x + Math.cos(a) * 24;
    const sy = y + bob + Math.sin(a) * 14;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.runeContext : PALETTE.runeGoal;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.lineTo(sx + 4.5, sy);
    ctx.lineTo(sx, sy + 6);
    ctx.lineTo(sx - 4.5, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Central Fractured Crystal Core
  ctx.translate(x, y + bob);
  ctx.fillStyle = PALETTE.runeGoal;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(13, -4);
  ctx.lineTo(7, 16);
  ctx.lineTo(0, 22);
  ctx.lineTo(-9, 14);
  ctx.lineTo(-14, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cel highlight facet + fracture seam
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(7, -4);
  ctx.lineTo(0, 4);
  ctx.lineTo(-6, -5);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7, -7);
  ctx.lineTo(1, 0);
  ctx.lineTo(-3, 9);
  ctx.stroke();

  ctx.restore();
}

/**
 * 3c. Dojo Hazard Launcher (Zone 2 Ward Training Turret)
 */
export function drawDojoLauncher(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  reducedMotion: boolean
): void {
  const charge = reducedMotion ? 0.6 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 4.5));

  ctx.save();
  drawGroundShadow(ctx, x, y + 18, 22, 9);

  // Hexagonal obsidian turret base
  ctx.fillStyle = PALETTE.obsidian;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const px = x + Math.cos(a) * 20;
    const py = y + Math.sin(a) * 18;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left-facing armored launcher barrel
  ctx.fillStyle = PALETTE.stoneWall;
  ctx.beginPath();
  ctx.roundRect(x - 28, y - 9, 26, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Muzzle energy ring
  ctx.fillStyle = PALETTE.runeConstraints;
  ctx.fillRect(x - 28, y - 7, 5, 14);

  // Armored turret housing + pulsing rose-berry core
  ctx.fillStyle = PALETTE.golemBody;
  ctx.beginPath();
  ctx.arc(x + 2, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.runeConstraints;
  ctx.globalAlpha = 0.5 + charge * 0.5;
  ctx.beginPath();
  ctx.arc(x + 2, y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.restore();
}

/**
 * 4. Orbiting Spirit-Animal AI Familiars (owl, fox, wolf, dragon, cat)
 *    Accented with each Familiar's role color & gear:
 *    - Scout ●: Cyan compass / targeting reticle
 *    - Ward ⬡: Berry hex-shield + active Guardrail Barrier Arc
 *    - Critic ▲: Emerald truth-prism + rotating gold scholar ring
 */
export function drawFamiliar(
  ctx: CanvasRenderingContext2D,
  f: FamiliarRenderState,
  time: number,
  reducedMotion: boolean,
  animal: SpiritAnimal = 'owl'
): void {
  const bob = reducedMotion ? 0 : Math.sin(time * 4.2 + f.phase) * 3.5;
  const fx = f.x;
  const fy = f.y + bob;

  const roleColor =
    f.id === 'scout_sprite'
      ? PALETTE.runeContext
      : f.id === 'ward_golem'
        ? PALETTE.runeConstraints
        : PALETTE.runeVerification;
  const roleGlow =
    f.id === 'scout_sprite'
      ? PALETTE.runeContextGlow
      : f.id === 'ward_golem'
        ? PALETTE.runeConstraintsGlow
        : PALETTE.runeVerificationGlow;
  const roleDark =
    f.id === 'scout_sprite'
      ? '#0E7490'
      : f.id === 'ward_golem'
        ? '#9D174D'
        : '#047857';

  const puffScale = f.id === 'critic_wisp' && f.state === 'MISBEHAVING' ? 1.26 : 1;

  ctx.save();
  drawGroundShadow(ctx, fx, f.y + 18, 12, 5);

  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(puffScale, puffScale);

  // Critic rotating gold scholar ring behind body
  if (f.id === 'critic_wisp') {
    ctx.save();
    if (!reducedMotion) ctx.rotate(time * 1.8);
    ctx.strokeStyle = PALETTE.runeGoal;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 7, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';

  if (animal === 'owl') {
    const wingFlap = reducedMotion ? 0.15 : Math.sin(time * 11 + f.phase) * 0.34;
    // Left & right feathered wings
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 9, 1);
      ctx.rotate(dir * (0.25 - wingFlap));
      ctx.fillStyle = roleColor;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(dir * 13, -7);
      ctx.lineTo(dir * 11, 5);
      ctx.lineTo(dir * 2, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Plump armored owl body
    ctx.fillStyle = roleDark;
    ctx.beginPath();
    ctx.ellipse(0, 1, 11, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear tufts
    ctx.fillStyle = roleColor;
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.lineTo(-12, -16);
    ctx.lineTo(-3, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(9, -8);
    ctx.lineTo(12, -16);
    ctx.lineTo(3, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pale chest plumage
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(0, 5, 6.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Large glowing owl eyes + amber beak
    for (const ex of [-4.5, 4.5]) {
      ctx.fillStyle = PALETTE.runeGoalGlow;
      ctx.beginPath();
      ctx.arc(ex, -3.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.void;
      ctx.beginPath();
      ctx.arc(ex, -3.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-2.5, -0.5);
    ctx.lineTo(2.5, -0.5);
    ctx.lineTo(0, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (animal === 'fox') {
    const wag = reducedMotion ? 0 : Math.sin(time * 8 + f.phase) * 0.25;
    // Fluffy curved tail with white tip
    ctx.save();
    ctx.translate(9, 6);
    ctx.rotate(wag);
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, -4, 12, -13);
    ctx.quadraticCurveTo(5, -12, 2, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(11, -11, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sleek sitting fox torso + role scarf
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.ellipse(0, 5, 9, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Role-colored collar/scarf
    ctx.fillStyle = roleColor;
    ctx.beginPath();
    ctx.roundRect(-8, -1, 16, 4.5, 2);
    ctx.fill();
    ctx.stroke();

    // Tall pointed fox ears
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(dir * 3, -9);
      ctx.lineTo(dir * 10, -20);
      ctx.lineTo(dir * 11, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = roleGlow;
      ctx.beginPath();
      ctx.moveTo(dir * 5, -10);
      ctx.lineTo(dir * 9, -16);
      ctx.lineTo(dir * 9.5, -9);
      ctx.closePath();
      ctx.fill();
    }

    // Triangular fox head & cream cheeks
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(11, -5);
    ctx.lineTo(0, 2);
    ctx.lineTo(-11, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(0, 1.5);
    ctx.lineTo(7, -4);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fill();

    // Eyes & tiny nose
    ctx.fillStyle = PALETTE.void;
    ctx.beginPath();
    ctx.arc(-4.2, -5.5, 1.7, 0, Math.PI * 2);
    ctx.arc(4.2, -5.5, 1.7, 0, Math.PI * 2);
    ctx.arc(0, -0.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (animal === 'wolf') {
    // Noble lupine spirit wolf with mane ruff & glowing eyes
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(-11, 11);
    ctx.lineTo(-10, -1);
    ctx.lineTo(10, -1);
    ctx.lineTo(11, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spiked silver-role mane ruff
    ctx.fillStyle = roleColor;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(-7, -4);
    ctx.lineTo(0, 5);
    ctx.lineTo(7, -4);
    ctx.lineTo(12, 1);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 9);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pointed wolf ears
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.moveTo(dir * 4, -10);
      ctx.lineTo(dir * 9, -20);
      ctx.lineTo(dir * 11, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Angular wolf head + snout
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(11, -7);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 3);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-11, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce glowing role-colored eyes
    ctx.fillStyle = roleGlow;
    ctx.beginPath();
    ctx.moveTo(-6.5, -7);
    ctx.lineTo(-2, -5.5);
    ctx.lineTo(-5.5, -4);
    ctx.closePath();
    ctx.moveTo(6.5, -7);
    ctx.lineTo(2, -5.5);
    ctx.lineTo(5.5, -4);
    ctx.closePath();
    ctx.fill();

    // Snout nose
    ctx.fillStyle = PALETTE.void;
    ctx.beginPath();
    ctx.arc(0, 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (animal === 'dragon') {
    const wingFlap = reducedMotion ? 0.15 : Math.sin(time * 10 + f.phase) * 0.35;
    // Bat-like crystalline dragon wings
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 7, -1);
      ctx.rotate(dir * (0.2 - wingFlap));
      ctx.fillStyle = roleColor;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(dir * 16, -12);
      ctx.lineTo(dir * 14, 1);
      ctx.lineTo(dir * 8, -2);
      ctx.lineTo(dir * 6, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Scaled dragon body + golden belly plates
    ctx.fillStyle = roleDark;
    ctx.beginPath();
    ctx.ellipse(0, 3, 9.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.runeGoal;
    ctx.beginPath();
    ctx.ellipse(0, 5, 5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swept draconic horns
    ctx.fillStyle = '#FDE047';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 4, -10);
      ctx.lineTo(dir * 10, -20);
      ctx.lineTo(dir * 8, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Angular dragon head
    ctx.fillStyle = roleDark;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, -7);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-9, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Luminous dragon eyes
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(-3.8, -6.5, 2, 0, Math.PI * 2);
    ctx.arc(3.8, -6.5, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // animal === 'cat': sleek astral spirit cat with curving tail, whiskers & collar gem
    const tailSway = reducedMotion ? 0 : Math.sin(time * 6 + f.phase) * 3;
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(7, 8);
    ctx.quadraticCurveTo(16, 4, 14 + tailSway, -6);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2.2;

    // Cat body
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.ellipse(0, 6, 8.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Role collar & gem
    ctx.fillStyle = roleColor;
    ctx.beginPath();
    ctx.roundRect(-7, -0.5, 14, 4, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.runeGoal;
    ctx.beginPath();
    ctx.arc(0, 2.2, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Sharp triangular cat ears
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#312E81';
      ctx.beginPath();
      ctx.moveTo(dir * 3, -9);
      ctx.lineTo(dir * 9.5, -18.5);
      ctx.lineTo(dir * 10, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = roleGlow;
      ctx.beginPath();
      ctx.moveTo(dir * 5, -10);
      ctx.lineTo(dir * 8.5, -15);
      ctx.lineTo(dir * 8.5, -9);
      ctx.closePath();
      ctx.fill();
    }

    // Round feline head
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.arc(0, -6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing slit eyes + pink nose + whiskers
    ctx.fillStyle = roleGlow;
    ctx.beginPath();
    ctx.ellipse(-3.8, -6.5, 2.2, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(3.8, -6.5, 2.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.void;
    ctx.fillRect(-4.3, -8.5, 1, 4);
    ctx.fillRect(3.3, -8.5, 1, 4);

    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(0, -3.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(-13, -5);
    ctx.moveTo(-7, -2.5);
    ctx.lineTo(-13, -1.5);
    ctx.moveTo(7, -4);
    ctx.lineTo(13, -5);
    ctx.moveTo(7, -2.5);
    ctx.lineTo(13, -1.5);
    ctx.stroke();
  }

  // Role-specific floating gear emblem
  if (f.id === 'scout_sprite') {
    // Cyan compass / targeting reticle orbiting top-right
    ctx.strokeStyle = PALETTE.runeContextGlow;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(14, -11, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -17.5);
    ctx.lineTo(14, -4.5);
    ctx.moveTo(7.5, -11);
    ctx.lineTo(20.5, -11);
    ctx.stroke();
  } else if (f.id === 'ward_golem') {
    // Berry hex-shield emblem on chest
    drawRuneShape(ctx, 'constraints', 0, 7, 5.2, true, true);
  } else {
    // Emerald floating truth-prism hovering top-right
    ctx.fillStyle = PALETTE.runeVerification;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -18);
    ctx.lineTo(19, -11);
    ctx.lineTo(14, -4);
    ctx.lineTo(9, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // Ward Active Guardrail Barrier Arc (drawn unscaled around familiar)
  if (
    f.id === 'ward_golem' &&
    (f.state === 'ACTING' || f.state === 'SYNERGY_LINK' || f.state === 'MISBEHAVING')
  ) {
    const baseAngle = f.shieldAngle ?? 0;
    const angle = f.state === 'MISBEHAVING' ? baseAngle + Math.PI : baseAngle;
    ctx.save();
    ctx.strokeStyle = f.state === 'MISBEHAVING' ? PALETTE.feedbackMiscast : PALETTE.runeConstraints;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(fx, fy, 25, angle - Math.PI / 3, angle + Math.PI / 3);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fx, fy, 25, angle - Math.PI / 4, angle + Math.PI / 4);
    ctx.stroke();
    ctx.restore();
  }

  // Callout tag
  if (f.callout) {
    const badgeColor = f.state === 'MISBEHAVING' ? PALETTE.feedbackMiscast : roleColor;
    drawMicroCallout(ctx, fx, fy - 31, f.callout, badgeColor);
  }

  ctx.restore();
}

/**
 * 5. Angular Horned Glitch-Wraiths & Shadowless Holographic Mirage Decoys
 */
export function drawImp(
  ctx: CanvasRenderingContext2D,
  imp: ImpRenderState,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  // Real Glitch-Wraiths cast a crisp ground shadow; Mirages cast ZERO shadow!
  if (!imp.isMirage) {
    drawGroundShadow(ctx, imp.x, imp.y + imp.r + 3, imp.r * 0.92, imp.r * 0.44);
  }

  const floatY = reducedMotion ? 0 : -Math.abs(Math.sin(time * 4.5 + imp.phase)) * 5.5;
  const poofScale = imp.poofTimer > 0 ? 1 + (1 - imp.poofTimer / 0.14) * 0.3 : 1;
  const glitchJitter =
    imp.isMirage && !reducedMotion && Math.sin(time * 18 + imp.phase) > 0.88 ? 2.2 : 0;

  ctx.translate(imp.x + glitchJitter, imp.y + floatY);
  ctx.scale(poofScale, poofScale);

  if (imp.isMirage) {
    ctx.globalAlpha = 0.68 + (reducedMotion ? 0 : 0.14 * Math.sin(time * 9 + imp.phase));
  }

  const r = imp.r;

  // Curved angular obsidian horns
  ctx.fillStyle = imp.isMirage ? PALETTE.runeContext : PALETTE.obsidian;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, -r * 0.65);
  ctx.lineTo(-17, -r * 1.25);
  ctx.lineTo(-3, -r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, -r * 0.65);
  ctx.lineTo(17, -r * 1.25);
  ctx.lineTo(3, -r * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Angular Glitch-Wraith Cloak / Armored Silhouette
  ctx.fillStyle = imp.hitFlash > 0 ? '#FFFFFF' : imp.isMirage ? '#38BDF8' : PALETTE.impBodyA;
  ctx.strokeStyle = imp.isMirage ? PALETTE.runeContextGlow : PALETTE.void;
  ctx.lineWidth = 2.5;
  if (imp.isMirage) ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.05);
  ctx.lineTo(r * 0.95, -r * 0.25);
  ctx.lineTo(r * 0.78, r * 0.95);
  ctx.lineTo(r * 0.28, r * 0.65);
  ctx.lineTo(0, r * 1.05);
  ctx.lineTo(-r * 0.28, r * 0.65);
  ctx.lineTo(-r * 0.78, r * 0.95);
  ctx.lineTo(-r * 0.95, -r * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Cel-shaded inner shadow mantle
  if (imp.hitFlash <= 0) {
    ctx.fillStyle = imp.isMirage ? 'rgba(13, 17, 36, 0.35)' : PALETTE.impBodyB;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.72, -r * 0.2);
    ctx.lineTo(r * 0.55, r * 0.72);
    ctx.lineTo(0, r * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  // Sharp glowing slit eyes
  ctx.fillStyle = imp.isMirage ? '#FFFFFF' : PALETTE.runeGoal;
  ctx.beginPath();
  ctx.moveTo(-9, -4);
  ctx.lineTo(-2.5, -1.5);
  ctx.lineTo(-8, 1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(9, -4);
  ctx.lineTo(2.5, -1.5);
  ctx.lineTo(8, 1);
  ctx.closePath();
  ctx.fill();

  // Holographic scanlines overlay for Mirage Decoys
  if (imp.isMirage) {
    drawHoloScanlines(ctx, -r, -r, r * 2, r * 2.1, time, reducedMotion);
  }

  // Glitch "?" sigil floating above
  ctx.font = '800 13px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  ctx.strokeText('?', 0, -r - 12);
  ctx.fillStyle = imp.isMirage ? PALETTE.runeContextGlow : PALETTE.runeGoal;
  ctx.fillText('?', 0, -r - 12);

  // Scout Weak-Spot spinning reticle
  if (imp.weakSpotMarked) {
    ctx.save();
    if (!reducedMotion) ctx.rotate(time * 3);
    ctx.strokeStyle = PALETTE.runeContext;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, imp.r + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Critic Verified badge
  if (imp.verified) {
    ctx.font = '800 13px Inter, system-ui, sans-serif';
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 3;
    const badge = imp.isMirage ? '✗ FAKE' : '✓';
    ctx.strokeText(badge, 20, -18);
    ctx.fillStyle = imp.isMirage ? PALETTE.feedbackMiscast : PALETTE.runeVerification;
    ctx.fillText(badge, 20, -18);
  }

  // Resolve bar (only for real wraiths if chipped)
  if (!imp.isMirage && imp.hp < imp.maxHp && imp.hp > 0) {
    const bw = 36;
    ctx.fillStyle = PALETTE.void;
    ctx.fillRect(-bw / 2, imp.r + 8, bw, 6);
    ctx.fillStyle = PALETTE.meterResolve;
    ctx.fillRect(-bw / 2 + 1, imp.r + 9, (bw - 2) * Math.max(0, imp.hp / imp.maxHp), 4);
  }

  if (imp.callout) {
    drawMicroCallout(ctx, 0, -r - 30, imp.callout, PALETTE.runeGoalGlow);
  }

  ctx.restore();
}

/**
 * 6. Armored 3-Headed Astral Serpent-Hydra (shrinks into sleek Spirit-Wyrm when tamed)
 */
export function drawHydra(
  ctx: CanvasRenderingContext2D,
  hydra: HydraRenderState,
  time: number,
  reducedMotion: boolean
): void {
  ctx.save();

  if (hydra.tamed) {
    // Sleek coiled Astral Spirit-Wyrm floating over a luminous star-ring
    const scale = 1 - Math.min(1, hydra.tameAnimProgress) * 0.45;
    const floatY = reducedMotion ? 0 : Math.sin(time * 2.8) * 5;
    ctx.translate(hydra.x, hydra.y + 8 + floatY);
    ctx.scale(scale, scale);

    // Luminous astral halo cushion
    ctx.fillStyle = 'rgba(16, 232, 160, 0.2)';
    ctx.strokeStyle = PALETTE.runeVerification;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 16, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleek coiled Spirit-Wyrm body
    ctx.fillStyle = PALETTE.hydraBelly;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-42, 4);
    ctx.quadraticCurveTo(-24, -22, 0, -16);
    ctx.quadraticCurveTo(28, -22, 40, 2);
    ctx.quadraticCurveTo(22, 18, 0, 14);
    ctx.quadraticCurveTo(-24, 18, -42, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Luminous dorsal spirit-fins
    ctx.fillStyle = PALETTE.runeContextGlow;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-6, -24);
    ctx.lineTo(2, -15);
    ctx.lineTo(10, -24);
    ctx.lineTo(18, -14);
    ctx.closePath();
    ctx.fill();

    // Calm glowing spirit eyes
    ctx.strokeStyle = PALETTE.runeGoalGlow;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-10, -2, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.arc(10, -2, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    const zFloat = reducedMotion ? 0 : Math.sin(time * 2.5) * 6;
    drawMicroCallout(ctx, 24, -38 + zFloat, 'SPIRIT WYRM TAMED!', PALETTE.runeVerificationGlow);
    ctx.restore();
    return;
  }

  // Active Armored Astral Serpent-Hydra Boss
  // Crimson-magenta astral energy vortex beneath body
  const auraPulse = reducedMotion ? 1 : 0.94 + 0.06 * Math.sin(time * 3.2);
  ctx.fillStyle = 'rgba(192, 38, 211, 0.22)';
  ctx.beginPath();
  ctx.ellipse(hydra.x, hydra.y + 34, 78 * auraPulse, 28 * auraPulse, 0, 0, Math.PI * 2);
  ctx.fill();

  drawGroundShadow(ctx, hydra.x, hydra.y + 44, 66, 22);

  // Armored Obsidian-Violet Carapace Body
  ctx.fillStyle = hydra.hitFlash > 0 ? '#FFFFFF' : PALETTE.hydraBody;
  ctx.strokeStyle = PALETTE.void;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hydra.x - 52, hydra.y + 18);
  ctx.lineTo(hydra.x - 40, hydra.y - 18);
  ctx.lineTo(hydra.x, hydra.y - 28);
  ctx.lineTo(hydra.x + 40, hydra.y - 18);
  ctx.lineTo(hydra.x + 52, hydra.y + 18);
  ctx.lineTo(hydra.x + 28, hydra.y + 42);
  ctx.lineTo(hydra.x - 28, hydra.y + 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered crimson-magenta chest armor plates
  if (hydra.hitFlash <= 0) {
    ctx.fillStyle = PALETTE.bossCrimson;
    ctx.beginPath();
    ctx.moveTo(hydra.x - 26, hydra.y + 2);
    ctx.lineTo(hydra.x, hydra.y - 12);
    ctx.lineTo(hydra.x + 26, hydra.y + 2);
    ctx.lineTo(hydra.x + 18, hydra.y + 30);
    ctx.lineTo(hydra.x, hydra.y + 36);
    ctx.lineTo(hydra.x - 18, hydra.y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing core diamond
    ctx.fillStyle = PALETTE.runeGoal;
    ctx.beginPath();
    ctx.moveTo(hydra.x, hydra.y - 2);
    ctx.lineTo(hydra.x + 9, hydra.y + 10);
    ctx.lineTo(hydra.x, hydra.y + 22);
    ctx.lineTo(hydra.x - 9, hydra.y + 10);
    ctx.closePath();
    ctx.fill();
  }

  // 3 Sinusoidal Armored Serpent Necks + Fierce Angular Heads
  for (let i = 0; i < hydra.heads.length; i++) {
    const head = hydra.heads[i];
    if (head.miragePopped) continue;

    ctx.save();
    if (!head.isReal) {
      ctx.globalAlpha = 0.68 + (reducedMotion ? 0 : 0.14 * Math.sin(time * 8 + i * 2));
    }

    // Real head casts a ground shadow; Mirage heads cast ZERO shadow!
    if (head.isReal) {
      drawGroundShadow(ctx, head.x, head.y + 56, 22, 9);
    }

    // Sinusoidal armored neck
    const ctrlX = (hydra.x + head.x) / 2 + Math.sin(time * 2.6 + i * 2) * 18;
    const ctrlY = (hydra.y + head.y) / 2 + 10;

    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(hydra.x + (i - 1) * 18, hydra.y - 10);
    ctx.quadraticCurveTo(ctrlX, ctrlY, head.x, head.y);
    ctx.stroke();

    ctx.strokeStyle = head.isReal ? PALETTE.hydraNeck : '#4F46E5';
    ctx.lineWidth = 13;
    ctx.stroke();

    // Crimson spine ridge along neck
    ctx.strokeStyle = head.isReal ? PALETTE.bossMagenta : PALETTE.runeContext;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([6, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Breath telegraph cone on Real Head
    if (head.telegraphProgress > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(225, 29, 72, ${0.14 + head.telegraphProgress * 0.26})`;
      ctx.strokeStyle = PALETTE.bossCrimson;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(head.x, head.y);
      ctx.arc(head.x, head.y, 260, Math.PI - 0.42, Math.PI + 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Fierce Angular Draconic Head Silhouette
    ctx.fillStyle = hydra.hitFlash > 0 ? '#FFFFFF' : head.isReal ? '#581C87' : '#312E81';
    ctx.strokeStyle = head.isReal ? PALETTE.void : PALETTE.runeContextGlow;
    ctx.lineWidth = 2.6;
    if (!head.isReal) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(head.x - 24, head.y + 4); // Snout pointing left toward player
    ctx.lineTo(head.x - 14, head.y - 18);
    ctx.lineTo(head.x + 12, head.y - 20);
    ctx.lineTo(head.x + 22, head.y - 4);
    ctx.lineTo(head.x + 14, head.y + 18);
    ctx.lineTo(head.x - 12, head.y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Swept obsidian back-horns
    ctx.fillStyle = PALETTE.obsidian;
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(head.x + 6, head.y - 16);
    ctx.lineTo(head.x + 24, head.y - 28);
    ctx.lineTo(head.x + 18, head.y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing draconic eyes
    ctx.fillStyle = head.isReal ? PALETTE.bossCrimson : PALETTE.runeContextGlow;
    ctx.beginPath();
    ctx.moveTo(head.x - 12, head.y - 6);
    ctx.lineTo(head.x - 3, head.y - 9);
    ctx.lineTo(head.x - 4, head.y - 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.runeGoalGlow;
    ctx.beginPath();
    ctx.arc(head.x - 6, head.y - 5.5, 2, 0, Math.PI * 2);
    ctx.fill();

    // Head-specific armored insignia
    if (head.id === 'tall_tale') {
      // Spiked astral gold crown
      ctx.fillStyle = PALETTE.runeGoal;
      ctx.strokeStyle = PALETTE.void;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(head.x - 10, head.y - 19);
      ctx.lineTo(head.x - 12, head.y - 33);
      ctx.lineTo(head.x - 3, head.y - 24);
      ctx.lineTo(head.x + 3, head.y - 35);
      ctx.lineTo(head.x + 9, head.y - 24);
      ctx.lineTo(head.x + 14, head.y - 30);
      ctx.lineTo(head.x + 10, head.y - 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (head.id === 'mirage') {
      // Glowing cyan cyber-visor optics
      ctx.strokeStyle = PALETTE.runeContext;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(head.x - 16, head.y - 11, 20, 10, 4);
      ctx.stroke();
    } else {
      // Crimson-rose rune collar
      ctx.fillStyle = PALETTE.runeConstraints;
      ctx.strokeStyle = PALETTE.void;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(head.x - 10, head.y + 15);
      ctx.lineTo(head.x + 12, head.y + 15);
      ctx.lineTo(head.x + 16, head.y + 22);
      ctx.lineTo(head.x - 14, head.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Holographic scanlines on Mirage heads
    if (!head.isReal) {
      drawHoloScanlines(ctx, head.x - 24, head.y - 24, 48, 46, time, reducedMotion);
    }

    // Real Core verified halo + weakness tag
    if (head.isReal && head.verified) {
      ctx.strokeStyle = PALETTE.runeVerification;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 31, 0, Math.PI * 2);
      ctx.stroke();
      drawMicroCallout(
        ctx,
        head.x,
        head.y - 46,
        `✓ REAL CORE (${head.weaknessElement})`,
        PALETTE.runeVerificationGlow
      );
    } else if (head.callout) {
      drawMicroCallout(ctx, head.x, head.y - 44, head.callout, PALETTE.textSecondary);
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * 7. Elemental Protection Ring (follows player smoothly with Guardrails; stays pinned stationary without!)
 */
export function drawProtectionRing(
  ctx: CanvasRenderingContext2D,
  ring: ProtectionRing,
  time: number,
  reducedMotion: boolean
): void {
  const fade = ring.life < 0.8 ? Math.max(0.15, ring.life / 0.8) : 1;
  const paletteMap = {
    fire: { primary: '#DC6B24', glow: '#F8DF9B', fill: 'rgba(220, 107, 36, 0.14)' },
    thunder: { primary: '#2E8BC0', glow: '#F6D365', fill: 'rgba(46, 139, 192, 0.14)' },
    water: { primary: '#2B8CC4', glow: '#D6EEFA', fill: 'rgba(43, 140, 196, 0.15)' },
    rock: { primary: '#A86E34', glow: '#E2D7BE', fill: 'rgba(168, 110, 52, 0.14)' },
  } as const;
  const colors = paletteMap[ring.element];
  const r = ring.radius;
  const spin = reducedMotion ? 0 : time * (ring.element === 'thunder' ? 2.4 : 1.3);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(ring.x, ring.y);

  // Soft interior fill
  ctx.fillStyle = colors.fill;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Outer elemental aura ring
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = ring.safeForPlayer ? 4.5 : 5.5;
  if (!ring.safeForPlayer) {
    ctx.setLineDash([10, 6]);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner luminous rim
  ctx.strokeStyle = ring.safeForPlayer ? colors.glow : PALETTE.feedbackMiscast;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.stroke();

  // Elemental ornaments orbiting the rim
  const nodeCount = ring.element === 'rock' ? 6 : 8;
  for (let i = 0; i < nodeCount; i++) {
    const a = spin + (Math.PI * 2 * i) / nodeCount;
    const nx = Math.cos(a) * r;
    const ny = Math.sin(a) * r;

    if (ring.element === 'fire') {
      const flicker = reducedMotion ? 0 : Math.sin(time * 14 + i * 1.9) * 2.5;
      ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#FDE047';
      ctx.beginPath();
      ctx.moveTo(nx, ny - 8 - flicker);
      ctx.lineTo(nx + 5, ny + 3);
      ctx.lineTo(nx - 5, ny + 3);
      ctx.closePath();
      ctx.fill();
    } else if (ring.element === 'thunder') {
      const nextA = a + 0.35;
      const midA = a + 0.175;
      const jag = reducedMotion ? 4 : Math.sin(time * 24 + i * 3) * 7;
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(Math.cos(midA) * (r + jag), Math.sin(midA) * (r + jag));
      ctx.lineTo(Math.cos(nextA) * r, Math.sin(nextA) * r);
      ctx.stroke();
    } else if (ring.element === 'water') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5 + (i % 2) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Rock faceted boulders orbiting rim
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = i % 2 === 0 ? '#78716C' : '#A8A29E';
      ctx.strokeStyle = PALETTE.void;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, -3);
      ctx.lineTo(0, -6);
      ctx.lineTo(6, -2);
      ctx.lineTo(4, 5);
      ctx.lineTo(-5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Status tag at bottom of ring
  const label = ring.safeForPlayer ? '🛡️ SAFE RING' : '⚠️ PINNED RING!';
  const labelColor = ring.safeForPlayer ? PALETTE.runeVerificationGlow : PALETTE.feedbackMiscast;
  drawMicroCallout(ctx, 0, r + 15, label, labelColor);

  ctx.restore();
}
