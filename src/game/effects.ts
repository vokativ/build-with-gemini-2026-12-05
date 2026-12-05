// Particles, non-violent poofs, sound-off visual ripples, beams, callouts, arcade splashes & camera shake
// Respects reducedMotion setting everywhere.

import { CONFETTI_COLORS, PALETTE } from './palette.ts';
import type { PlayerElement } from './types.ts';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'star' | 'bubble' | 'page' | 'butterfly' | 'spark' | 'rock' | 'water_bubble' | 'droplet';
  rotation: number;
  vRot: number;
  gravity?: number;
}

export interface VisualRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface SpellBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  secondaryColor?: string;
  life: number;
  maxLife: number;
  width: number;
  kind: 'crit' | 'solid' | 'tether' | 'verify' | 'flame' | 'lightning' | 'water_jet';
}

export interface ArcadeSplash {
  text: string;
  subtext?: string;
  color: string;
  accentColor: string;
  elapsed: number;
  life: number;
  maxLife: number;
  yOffset: number;
  seed: number;
}

export class EffectsManager {
  particles: Particle[] = [];
  ripples: VisualRipple[] = [];
  callouts: FloatingCallout[] = [];
  beams: SpellBeam[] = [];
  splashes: ArcadeSplash[] = [];

  reducedMotion = false;

  // Damped camera punch/shake (4px / 140ms on Critical Clarity)
  private shakeTime = 0;
  private shakeDuration = 0.14;
  private shakeMagnitude = 0;
  private shakeSeed = 0;

  // Hit-stop freeze timer (60ms on Critical Clarity)
  hitStopTimer = 0;

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
  }

  triggerCameraShake(magnitude = 4, durationSec = 0.14): void {
    if (this.reducedMotion) return;
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeDuration = durationSec;
    this.shakeTime = durationSec;
    this.shakeSeed = Math.random() * 100;
  }

  triggerHitStop(durationSec = 0.06): void {
    if (this.reducedMotion) return;
    this.hitStopTimer = Math.max(this.hitStopTimer, durationSec);
  }

  getCameraOffset(): { x: number; y: number } {
    if (this.reducedMotion || this.shakeTime <= 0) {
      return { x: 0, y: 0 };
    }
    const ratio = this.shakeTime / Math.max(0.001, this.shakeDuration);
    const amp = this.shakeMagnitude * ratio;
    const t = this.shakeTime * 70 + this.shakeSeed;
    return {
      x: Math.cos(t) * amp,
      y: Math.sin(t * 1.3) * amp,
    };
  }

  spawnRipple(x: number, y: number, maxRadius: number, color: string, maxLife = 0.42, lineWidth = 2.5): void {
    this.ripples.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      life: maxLife,
      maxLife,
      lineWidth,
    });
  }

  spawnCallout(x: number, y: number, text: string, color: string = PALETTE.textPrimary, scale = 1): void {
    // Anti-overlap: if any active callout is within |dx|<85 and |dy|<26, nudge y upward by 26px (up to 4 times)
    let adjY = y;
    for (let attempt = 0; attempt < 4; attempt++) {
      const collides = this.callouts.some(
        (c) => Math.abs(c.x - x) < 85 && Math.abs(c.y - adjY) < 26
      );
      if (!collides) break;
      adjY -= 26;
    }

    this.callouts.push({
      x,
      y: adjY,
      vy: -36,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
      scale,
    });
  }

  /**
   * Japanese arcade-style kinetic combo/action splash banner.
   * Updates with realDt so it remains snappy during Bullet Time.
   */
  spawnArcadeSplash(
    text: string,
    subtext?: string,
    color: string = PALETTE.feedbackCrit,
    accentColor: string = PALETTE.runeContext
  ): void {
    // Keep at most 2 concurrent splashes so playfield stays clean
    if (this.splashes.length >= 2) {
      this.splashes.shift();
    }
    // Stagger vertically if another splash is still active
    const yOffset = this.splashes.length > 0 && this.splashes[0].yOffset === 0 ? 64 : 0;
    const maxLife = 1.15;
    this.splashes.push({
      text,
      subtext,
      color,
      accentColor,
      elapsed: 0,
      life: maxLife,
      maxLife,
      yOffset,
      seed: Math.random() * 100,
    });
  }

  spawnBeam(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    kind: SpellBeam['kind'],
    maxLife = 0.28,
    width = 6,
    secondaryColor?: string
  ): void {
    this.beams.push({
      x1,
      y1,
      x2,
      y2,
      color,
      secondaryColor,
      life: maxLife,
      maxLife,
      width,
      kind,
    });
  }

  /** Star-confetti poof when an Imp is Clarified / Tamed / Banished or Mirage popped */
  spawnConfettiPoof(x: number, y: number, count = 12): void {
    const actualCount = this.reducedMotion ? Math.max(4, Math.round(count * 0.3)) : count;
    this.spawnRipple(x, y, 52, PALETTE.feedbackCrit, 0.36, 2.5);
    for (let i = 0; i < actualCount; i++) {
      const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.4;
      const speed = 65 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 5 + Math.random() * 4,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        alpha: 1,
        life: 0.65 + Math.random() * 0.25,
        maxLife: 0.9,
        shape: 'star',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        gravity: 90,
      });
    }
  }

  /** Golden-rainbow starburst impact for Critical Clarity (>= 0.85) */
  spawnCritBurst(x: number, y: number, originX: number, originY: number): void {
    this.triggerCameraShake(4, 0.14);
    this.triggerHitStop(0.06);
    this.spawnBeam(originX, originY, x, y, PALETTE.feedbackCrit, 'crit', 0.34, 10, PALETTE.runeContext);
    this.spawnRipple(x, y, 76, PALETTE.feedbackCrit, 0.45, 3);
    this.spawnRipple(x, y, 48, PALETTE.runeContext, 0.32, 2);
    this.spawnConfettiPoof(x, y, 16);
  }

  /** Crisp cerulean impact for Solid Spell (0.55-0.84) */
  spawnSolidSplash(x: number, y: number, originX: number, originY: number): void {
    this.spawnBeam(originX, originY, x, y, PALETTE.feedbackSolid, 'solid', 0.24, 5, PALETTE.runeContextGlow);
    this.spawnRipple(x, y, 46, PALETTE.feedbackSolid, 0.34, 2.5);
    const count = this.reducedMotion ? 3 : 8;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 70;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3.5 + Math.random() * 2.5,
        color: i % 2 === 0 ? PALETTE.feedbackSolid : PALETTE.runeContextGlow,
        alpha: 1,
        life: 0.45,
        maxLife: 0.45,
        shape: 'spark',
        rotation: angle,
        vRot: 0,
      });
    }
  }

  /**
   * Preloaded elemental spell VFX:
   * - fire: blazing expanding fire ring + flame bolt + ember sparks
   * - thunder: crackling thunder ring + jagged zigzag lightning beam
   * - water: water splash arcs + translucent rising water bubbles
   * - rock: faceted tumbling boulders thrown from wizard to target + earthen rock ring shockwave
   */
  spawnElementalCast(
    element: PlayerElement,
    originX: number,
    originY: number,
    targetX: number,
    targetY: number,
    isCrit: boolean
  ): void {
    if (isCrit) {
      this.triggerCameraShake(element === 'rock' ? 5.5 : 4.2, 0.15);
      this.triggerHitStop(0.06);
      this.spawnConfettiPoof(targetX, targetY, 12);
    } else if (element === 'rock') {
      this.triggerCameraShake(2.5, 0.1);
    }

    const dx = targetX - originX;
    const dy = targetY - originY;

    if (element === 'fire') {
      // Blazing expanding fire rings + flame bolt + rising ember sparks
      this.spawnBeam(
        originX,
        originY,
        targetX,
        targetY,
        '#F97316',
        'flame',
        isCrit ? 0.38 : 0.28,
        isCrit ? 11 : 7,
        '#FDE047'
      );
      this.spawnRipple(targetX, targetY, isCrit ? 94 : 64, '#F97316', 0.48, isCrit ? 4.5 : 3.2);
      this.spawnRipple(targetX, targetY, isCrit ? 64 : 44, '#FACC15', 0.36, 2.5);
      this.spawnRipple(originX, originY, 34, '#FB923C', 0.24, 2);

      const emberCount = this.reducedMotion ? 6 : isCrit ? 22 : 14;
      const fireColors = ['#F97316', '#EF4444', '#FACC15', '#FDE047'];
      for (let i = 0; i < emberCount; i++) {
        const alongBeam = i < Math.floor(emberCount * 0.35);
        const t = alongBeam ? Math.random() : 1;
        const px = originX + dx * t + (Math.random() - 0.5) * 18;
        const py = originY + dy * t + (Math.random() - 0.5) * 18;
        const angle = Math.random() * Math.PI * 2;
        const speed = alongBeam ? 25 + Math.random() * 45 : 65 + Math.random() * 110;
        this.particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3.5 + Math.random() * 3.5,
          color: fireColors[i % fireColors.length],
          alpha: 1,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          shape: i % 3 === 0 ? 'circle' : 'spark',
          rotation: angle,
          vRot: (Math.random() - 0.5) * 6,
          gravity: -40,
        });
      }
      return;
    }

    if (element === 'thunder') {
      // Crackling thunder rings + jagged zigzag lightning beam(s)
      this.spawnBeam(
        originX,
        originY,
        targetX,
        targetY,
        '#38BDF8',
        'lightning',
        isCrit ? 0.38 : 0.28,
        isCrit ? 8.5 : 6,
        '#FDE047'
      );
      if (isCrit && !this.reducedMotion) {
        // Secondary forked lightning arc on Critical
        this.spawnBeam(
          originX,
          originY,
          targetX + (Math.random() - 0.5) * 28,
          targetY + (Math.random() - 0.5) * 28,
          '#FDE047',
          'lightning',
          0.3,
          4.5,
          '#FFFFFF'
        );
      }
      this.spawnRipple(targetX, targetY, isCrit ? 90 : 62, '#38BDF8', 0.42, isCrit ? 4 : 3);
      this.spawnRipple(targetX, targetY, isCrit ? 58 : 38, '#FDE047', 0.3, 2.2);

      const sparkCount = this.reducedMotion ? 5 : isCrit ? 20 : 12;
      const thunderColors = ['#FDE047', '#38BDF8', '#FFFFFF', '#7DD3FC'];
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        const speed = 80 + Math.random() * 115;
        this.particles.push({
          x: targetX,
          y: targetY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3.5 + Math.random() * 3,
          color: thunderColors[i % thunderColors.length],
          alpha: 1,
          life: 0.32 + Math.random() * 0.22,
          maxLife: 0.54,
          shape: 'spark',
          rotation: angle,
          vRot: 0,
        });
      }
      return;
    }

    if (element === 'water') {
      // Water splash arcs + translucent rising water bubbles
      this.spawnBeam(
        originX,
        originY,
        targetX,
        targetY,
        '#0EA5E9',
        'water_jet',
        isCrit ? 0.34 : 0.26,
        isCrit ? 9 : 6,
        '#BAE6FD'
      );
      this.spawnRipple(targetX, targetY, isCrit ? 88 : 60, '#38BDF8', 0.48, 3.2);
      this.spawnRipple(targetX, targetY, isCrit ? 56 : 38, '#BAE6FD', 0.36, 2.2);

      // Arcing splash droplets
      const splashCount = this.reducedMotion ? 5 : isCrit ? 16 : 10;
      for (let i = 0; i < splashCount; i++) {
        const angle = -Math.PI + (Math.PI * i) / Math.max(1, splashCount - 1) + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 95;
        this.particles.push({
          x: targetX + (Math.random() - 0.5) * 14,
          y: targetY + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 4 + Math.random() * 3,
          color: i % 2 === 0 ? '#0EA5E9' : '#7DD3FC',
          alpha: 0.95,
          life: 0.48 + Math.random() * 0.24,
          maxLife: 0.72,
          shape: 'droplet',
          rotation: angle,
          vRot: 0,
          gravity: 210,
        });
      }

      // Translucent rising water bubbles
      const bubbleCount = this.reducedMotion ? 4 : isCrit ? 14 : 9;
      for (let i = 0; i < bubbleCount; i++) {
        this.particles.push({
          x: targetX + (Math.random() - 0.5) * 56,
          y: targetY + (Math.random() - 0.5) * 32,
          vx: (Math.random() - 0.5) * 28,
          vy: -48 - Math.random() * 52,
          size: 5 + Math.random() * 6,
          color: i % 2 === 0 ? '#38BDF8' : '#BAE6FD',
          alpha: 0.85,
          life: 0.75 + Math.random() * 0.35,
          maxLife: 1.1,
          shape: 'water_bubble',
          rotation: 0,
          vRot: 0,
          gravity: -28,
        });
      }
      return;
    }

    // element === 'rock': Faceted tumbling boulders thrown from wizard to target + earthen rock ring shockwave
    this.spawnRipple(targetX, targetY, isCrit ? 96 : 68, '#D97706', 0.52, isCrit ? 5 : 3.5);
    this.spawnRipple(targetX, targetY, isCrit ? 62 : 42, '#A8A29E', 0.38, 2.5);

    const boulderCount = this.reducedMotion ? 3 : isCrit ? 7 : 5;
    const rockColors = ['#78716C', '#A8A29E', '#B45309', '#57534E'];
    for (let i = 0; i < boulderCount; i++) {
      const flightTime = 0.24 + i * 0.035;
      const spreadX = (Math.random() - 0.5) * 26;
      const spreadY = (Math.random() - 0.5) * 22;
      const gravity = 280;
      const vx = (dx + spreadX) / flightTime;
      const vy = (dy + spreadY - 0.5 * gravity * flightTime * flightTime) / flightTime;
      this.particles.push({
        x: originX + (Math.random() - 0.5) * 14,
        y: originY + (Math.random() - 0.5) * 14,
        vx,
        vy,
        size: (isCrit ? 8 : 6.5) + Math.random() * 4,
        color: rockColors[i % rockColors.length],
        alpha: 1,
        life: flightTime + 0.14,
        maxLife: flightTime + 0.14,
        shape: 'rock',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 6),
        gravity,
      });
    }

    // Stone impact rubble shards at target
    const shardCount = this.reducedMotion ? 4 : isCrit ? 14 : 9;
    for (let i = 0; i < shardCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 95;
      this.particles.push({
        x: targetX + (Math.random() - 0.5) * 12,
        y: targetY + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        size: 4 + Math.random() * 3.5,
        color: rockColors[i % rockColors.length],
        alpha: 1,
        life: 0.48 + Math.random() * 0.24,
        maxLife: 0.72,
        shape: 'rock',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        gravity: 240,
      });
    }
  }

  /** Whimsical lilac puff cloud for Miscast (< 0.55) */
  spawnMiscastPuff(x: number, y: number): void {
    this.spawnRipple(x, y, 44, PALETTE.feedbackMiscast, 0.38, 2);
    const count = this.reducedMotion ? 4 : 10;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 55;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: 6 + Math.random() * 6,
        color: i % 2 === 0 ? PALETTE.feedbackMiscast : '#F5D0FE',
        alpha: 0.9,
        life: 0.65,
        maxLife: 0.65,
        shape: 'bubble',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  /** Comic harmless singe-hop spark puff when walking onto an unguarded stationary Protection Ring */
  spawnRingSingeBounce(x: number, y: number, element: PlayerElement): void {
    const colorMap: Record<PlayerElement, string> = {
      fire: '#F97316',
      thunder: '#FDE047',
      water: '#38BDF8',
      rock: '#D97706',
    };
    const accent = colorMap[element];
    this.spawnRipple(x, y, 48, accent, 0.36, 3);
    const count = this.reducedMotion ? 4 : 10;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 55 + Math.random() * 75;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        size: 4 + Math.random() * 3,
        color: i % 2 === 0 ? accent : '#FFFFFF',
        alpha: 1,
        life: 0.48,
        maxLife: 0.48,
        shape: element === 'water' ? 'water_bubble' : element === 'rock' ? 'rock' : 'spark',
        rotation: angle,
        vRot: (Math.random() - 0.5) * 8,
        gravity: element === 'water' ? -20 : 120,
      });
    }
    this.spawnCallout(x, y - 42, "Oops! Didn't say 'move with me'!", PALETTE.feedbackMiscast, 0.96);
  }

  /** Sparkle dash trail for Arcane Hop */
  spawnHopSparkles(x: number, y: number): void {
    const count = this.reducedMotion ? 2 : 5;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28 - 10,
        size: 3 + Math.random() * 2.5,
        color: i % 2 === 0 ? PALETTE.runeGoal : PALETTE.runeContextGlow,
        alpha: 1,
        life: 0.35,
        maxLife: 0.35,
        shape: 'star',
        rotation: Math.random() * Math.PI,
        vRot: 4,
      });
    }
  }

  /** Gentle butterfly particles for Scout Sprite's Butterfly Distraction failure state */
  spawnButterfly(x: number, y: number): void {
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 40,
      vy: -18 - Math.random() * 22,
      size: 6,
      color: PALETTE.runeConstraints,
      alpha: 1,
      life: 1.1,
      maxLife: 1.1,
      shape: 'butterfly',
      rotation: 0,
      vRot: 6,
    });
  }

  /** Floating parchment pages for Over-Explaining failure state */
  spawnParchmentLeak(x: number, y: number): void {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 18,
      vx: (Math.random() - 0.5) * 32,
      vy: -24 - Math.random() * 20,
      size: 6,
      color: '#FEF3C7',
      alpha: 0.95,
      life: 0.9,
      maxLife: 0.9,
      shape: 'page',
      rotation: (Math.random() - 0.5) * 0.8,
      vRot: (Math.random() - 0.5) * 4,
    });
  }

  update(dt: number, realDt: number): void {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - realDt);
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.vx *= 0.97;
      p.rotation += p.vRot * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    // Ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      r.radius = 8 + (r.maxRadius - 8) * (1 - Math.pow(1 - progress, 2));
    }

    // Beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= realDt;
      if (b.life <= 0) {
        this.beams.splice(i, 1);
      }
    }

    // Floating callouts (use realDt so callouts stay legible even in slow-mo)
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= realDt;
      if (c.life <= 0) {
        this.callouts.splice(i, 1);
        continue;
      }
      c.y += c.vy * realDt;
      c.vy *= 0.94;
    }

    // Japanese arcade splashes (use realDt so they stay snappy during Bullet Time)
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.elapsed += realDt;
      s.life -= realDt;
      if (s.life <= 0) {
        this.splashes.splice(i, 1);
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // 1. Visual Ripples (sound-off impact rings)
    for (const r of this.ripples) {
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Spell Beams
    for (const b of this.beams) {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      if (b.kind === 'tether' || b.kind === 'verify') {
        ctx.setLineDash([6, 6]);
      }
      if (b.kind === 'crit' || b.kind === 'flame') {
        // Outer glow
        ctx.strokeStyle = b.secondaryColor || PALETTE.runeContext;
        ctx.lineWidth = b.width * 1.9;
        ctx.globalAlpha = alpha * 0.45;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Crisp white inner core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, b.width * 0.4);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      } else if (b.kind === 'lightning') {
        // Jagged zigzag lightning bolt
        const segments = 8;
        const dx = b.x2 - b.x1;
        const dy = b.y2 - b.y1;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        const jitterAmp = this.reducedMotion ? 6 : 15;
        const seedPhase = Math.floor(b.life * 32);

        const buildZigzag = () => {
          ctx.beginPath();
          ctx.moveTo(b.x1, b.y1);
          for (let i = 1; i < segments; i++) {
            const t = i / segments;
            const jag = Math.sin(i * 19.7 + seedPhase * 7.3) * jitterAmp;
            ctx.lineTo(b.x1 + dx * t + nx * jag, b.y1 + dy * t + ny * jag);
          }
          ctx.lineTo(b.x2, b.y2);
        };

        // Electric outer glow
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width * 2.1;
        ctx.globalAlpha = alpha * 0.4;
        buildZigzag();
        ctx.stroke();

        // Secondary gold-cyan arc
        ctx.strokeStyle = b.secondaryColor || '#FDE047';
        ctx.lineWidth = b.width;
        ctx.globalAlpha = alpha;
        buildZigzag();
        ctx.stroke();

        // White hot core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, b.width * 0.38);
        buildZigzag();
        ctx.stroke();
      } else if (b.kind === 'water_jet') {
        // Curved aqua splash stream arc
        const mx = (b.x1 + b.x2) / 2;
        const my = (b.y1 + b.y2) / 2 - 28;

        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width * 1.6;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.quadraticCurveTo(mx, my, b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = b.secondaryColor || '#BAE6FD';
        ctx.lineWidth = b.width * 0.65;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.quadraticCurveTo(mx, my, b.x2, b.y2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? p.size : p.size * 0.42;
          const a = (Math.PI / 4) * i;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = PALETTE.void;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (p.shape === 'bubble') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else if (p.shape === 'page') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.75, p.size * 2, p.size * 1.5);
        ctx.strokeStyle = PALETTE.void;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-p.size, -p.size * 0.75, p.size * 2, p.size * 1.5);
      } else if (p.shape === 'butterfly') {
        const flap = Math.abs(Math.sin(p.rotation * 2));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(-p.size * 0.55, 0, p.size * 0.65 * flap + 1.5, p.size * 0.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(p.size * 0.55, 0, p.size * 0.65 * flap + 1.5, p.size * 0.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rock') {
        // Faceted tumbling boulder with obsidian outline + highlight facet
        ctx.fillStyle = p.color;
        ctx.strokeStyle = PALETTE.void;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.9, -p.size * 0.35);
        ctx.lineTo(-p.size * 0.3, -p.size * 0.95);
        ctx.lineTo(p.size * 0.65, -p.size * 0.75);
        ctx.lineTo(p.size, p.size * 0.1);
        ctx.lineTo(p.size * 0.45, p.size * 0.85);
        ctx.lineTo(-p.size * 0.55, p.size * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Top-left stone highlight facet
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.6, -p.size * 0.25);
        ctx.lineTo(-p.size * 0.2, -p.size * 0.72);
        ctx.lineTo(p.size * 0.35, -p.size * 0.45);
        ctx.lineTo(-p.size * 0.05, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'water_bubble') {
        // Translucent rising water bubble with specular glint
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.38;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = p.alpha * 0.92;
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-p.size * 0.32, -p.size * 0.32, Math.max(1.2, p.size * 0.24), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'droplet') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 4. Floating Callouts (Inter 18px Bold with crisp obsidian stroke)
    for (const c of this.callouts) {
      const alpha = Math.min(1, (c.life / c.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(18 * c.scale)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = PALETTE.void;
      ctx.lineJoin = 'round';
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }

    // 5. Japanese Arcade-Style Kinetic Splashes
    this.renderArcadeSplashes(ctx);
  }

  private renderArcadeSplashes(ctx: CanvasRenderingContext2D): void {
    if (this.splashes.length === 0) return;

    const canvasW = 1280;
    const canvasH = 720;

    for (const s of this.splashes) {
      const slamDuration = 0.09; // 90ms slam-in
      const slamT = Math.min(1, s.elapsed / slamDuration);
      const easeOut = 1 - Math.pow(1 - slamT, 3);
      const scale = this.reducedMotion ? 1 : 1.7 - 0.7 * easeOut;

      const fadeOutT = s.life < 0.24 ? Math.max(0, s.life / 0.24) : 1;
      const alpha = fadeOutT;

      // Subtle screen-edge flash streaks during initial impact (0..0.28s)
      if (!this.reducedMotion && s.elapsed < 0.28) {
        const edgeAlpha = (1 - s.elapsed / 0.28) * 0.28;
        ctx.save();
        ctx.globalAlpha = edgeAlpha;

        // Left & right edge luminous gradient vignettes
        const leftGrad = ctx.createLinearGradient(0, 0, 110, 0);
        leftGrad.addColorStop(0, s.color);
        leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = leftGrad;
        ctx.fillRect(0, 0, 110, canvasH);

        const rightGrad = ctx.createLinearGradient(canvasW, 0, canvasW - 110, 0);
        rightGrad.addColorStop(0, s.accentColor);
        rightGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rightGrad;
        ctx.fillRect(canvasW - 110, 0, 110, canvasH);

        // Edge diagonal speed streaks
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const sy = 95 + i * 95 + ((s.seed * 17 + i * 29) % 30);
          const len = 65 + ((i * 23) % 55);
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(len, sy - 16);
          ctx.stroke();

          ctx.strokeStyle = i % 2 === 0 ? s.accentColor : s.color;
          ctx.beginPath();
          ctx.moveTo(canvasW, sy + 12);
          ctx.lineTo(canvasW - len, sy + 28);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Main skewed italic arcade banner
      const cx = canvasW / 2;
      const cy = 166 + s.yOffset;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.transform(1, 0, -0.16, 1, 0, 0);

      // Measure text to size the kinetic ribbon
      ctx.font = 'italic 900 32px Inter, system-ui, sans-serif';
      const mainWidth = ctx.measureText(s.text).width;
      const ribbonW = Math.max(250, mainWidth + 74);
      const ribbonH = s.subtext ? 54 : 44;

      // Diagonal speed lines radiating behind banner
      if (!this.reducedMotion) {
        const lineProgress = Math.min(1, s.elapsed / 0.35);
        const drift = lineProgress * 36;
        ctx.save();
        ctx.globalAlpha = alpha * (1 - lineProgress * 0.55) * 0.7;
        ctx.strokeStyle = s.accentColor;
        ctx.lineWidth = 2;
        for (let i = -3; i <= 3; i++) {
          if (i === 0) continue;
          const ly = i * 9;
          const startX = -ribbonW * 0.65 - drift * (i % 2 === 0 ? 1 : 0.7);
          const endX = ribbonW * 0.65 + drift * (i % 2 === 0 ? 0.7 : 1);
          ctx.beginPath();
          ctx.moveTo(startX, ly);
          ctx.lineTo(startX + 48, ly);
          ctx.moveTo(endX - 48, ly);
          ctx.lineTo(endX, ly);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Dark obsidian backing plate with angled rim
      ctx.fillStyle = 'rgba(13, 17, 36, 0.88)';
      ctx.strokeStyle = PALETTE.void;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-ribbonW / 2, -ribbonH / 2, ribbonW, ribbonH, 6);
      ctx.fill();
      ctx.stroke();

      // Bright top & bottom arcade rim bars
      ctx.fillStyle = s.color;
      ctx.fillRect(-ribbonW / 2 + 4, -ribbonH / 2, ribbonW - 8, 3.5);
      ctx.fillStyle = s.accentColor;
      ctx.fillRect(-ribbonW / 2 + 4, ribbonH / 2 - 3.5, ribbonW - 8, 3.5);

      // Left & right bright impact ticks
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-ribbonW / 2 - 8, -5, 12, 10);
      ctx.fillRect(ribbonW / 2 - 4, -5, 12, 10);

      // Main italic display text (heavy dark ink outline + bright fill + crisp top rim)
      const mainY = s.subtext ? -6 : 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = PALETTE.void;
      ctx.strokeText(s.text, 0, mainY);

      // Bright rim highlight offset slightly upward
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(s.text, 0, mainY - 1.5);

      ctx.fillStyle = s.color;
      ctx.fillText(s.text, 0, mainY + 0.5);

      // Optional subtext line
      if (s.subtext) {
        ctx.font = 'italic 800 13px Inter, system-ui, sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = PALETTE.void;
        ctx.strokeText(s.subtext.toUpperCase(), 0, 17);
        ctx.fillStyle = s.accentColor;
        ctx.fillText(s.subtext.toUpperCase(), 0, 17);
      }

      ctx.restore();
    }
  }
}
