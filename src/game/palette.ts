// V2 Cel-Shaded Astral Indie-RPG Palette & Quadruple-Encoded Rune Tokens
// Rich obsidian-indigo grounds, luminous habit runes, beveled astral stonework, crimson-magenta boss accents.

export const PALETTE = {
  // Environment / Canvas Grounds (Obsidian-Indigo Astral Tone)
  void: '#0D1124', // Deep obsidian-indigo framing & crisp cel ink outline
  shadow: 'rgba(6, 9, 22, 0.48)', // Crisp oval ground shadow
  zone1Floor: '#171E38', // Zone 1: Astral Observatory
  zone1Tile: '#1F284A',
  zone2Floor: '#14243B', // Zone 2: Familiar Dojo
  zone2Tile: '#1C304E',
  zone3Floor: '#1B1A3B', // Zone 3: Twilight Courtyard
  zone3Ring: '#2F2C66',
  zone4Floor: '#1E122E', // Zone 4: Hydra Sanctum
  zone4Ring: '#4A184D',
  lanternGlow: '#FFE49E', // Warm astral lantern pools
  hedgeLeaf: '#1B5E58',
  hedgeHighlight: '#2DD4BF',
  stoneWall: '#2C365E',
  stoneHighlight: '#46558A',
  stoneDeep: '#1A213D',
  stoneRim: '#6477B8',
  leyLine: 'rgba(56, 189, 248, 0.22)',
  leyLineGold: 'rgba(255, 201, 60, 0.22)',
  bossCrimson: '#E11D48',
  bossMagenta: '#C026D3',
  obsidian: '#181C30',
  holoScan: 'rgba(125, 211, 252, 0.34)',

  // HUD / Callout Foregrounds
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',

  // 4 Colorblind-Friendly AI Habit Runes (Luminous Astral Accents)
  runeGoal: '#FFC93C', // ◆ Luminous Sunburst Gold
  runeGoalGlow: '#FEF08A',
  runeContext: '#22D3EE', // ● Luminous Astral Cyan (Scout)
  runeContextGlow: '#A5F3FC',
  runeConstraints: '#F43F8E', // ⬡ Luminous Rose-Berry (Ward)
  runeConstraintsGlow: '#FBCFE8',
  runeVerification: '#10E8A0', // ▲ Luminous Emerald Prism (Critic)
  runeVerificationGlow: '#A7F3D0',

  // RPG Meters & Non-Violent Feedback
  meterResolve: '#FB7185', // Coral-Rose (Resolve)
  meterMana: '#38BDF8', // Starlight Cyan
  meterXp: '#C084FC', // Enchanted Violet
  feedbackCrit: '#FFE14D', // Critical Clarity burst
  feedbackSolid: '#22D3EE', // Solid Spell wave
  feedbackMiscast: '#E879F9', // Playful Miscast puff

  // Character & Entity accents (Cel-shaded Battlemage / Astral RPG)
  wizardRobe: '#1E3A8A',
  wizardTrim: '#38BDF8',
  wizardHat: '#172554',
  wizardSkin: '#FDE6D2',
  wizardStaff: '#92400E',
  archmageCloak: '#4C1D95',
  archmageBeard: '#E2E8F0',
  dummyWood: '#78350F',
  dummyBurlap: '#C7A27C',
  impBodyA: '#4F46E5',
  impBodyB: '#7C3AED',
  impEar: '#C7D2FE',
  hydraBody: '#3B0764',
  hydraBelly: '#A21CAF',
  hydraNeck: '#581C87',
  golemBody: '#27304D',
  golemShoulder: '#475580',
} as const;

export type HabitRuneKey = 'goal' | 'context' | 'constraints' | 'verification';

export interface RuneVisualSpec {
  key: HabitRuneKey;
  color: string;
  glow: string;
  symbol: string;
  label: string;
}

export const RUNE_SPECS: Record<HabitRuneKey, RuneVisualSpec> = {
  goal: {
    key: 'goal',
    color: PALETTE.runeGoal,
    glow: PALETTE.runeGoalGlow,
    symbol: '◆',
    label: 'GOAL',
  },
  context: {
    key: 'context',
    color: PALETTE.runeContext,
    glow: PALETTE.runeContextGlow,
    symbol: '●',
    label: 'CONTEXT',
  },
  constraints: {
    key: 'constraints',
    color: PALETTE.runeConstraints,
    glow: PALETTE.runeConstraintsGlow,
    symbol: '⬡',
    label: 'RULES',
  },
  verification: {
    key: 'verification',
    color: PALETTE.runeVerification,
    glow: PALETTE.runeVerificationGlow,
    symbol: '▲',
    label: 'CHECK',
  },
};

export const CONFETTI_COLORS = [
  PALETTE.runeGoal,
  PALETTE.runeContext,
  PALETTE.runeConstraints,
  PALETTE.runeVerification,
  PALETTE.feedbackCrit,
  '#E0E7FF',
];

/**
 * Draw one of the 4 colorblind-safe geometric Rune shapes on Canvas.
 */
export function drawRuneShape(
  ctx: CanvasRenderingContext2D,
  rune: HabitRuneKey,
  x: number,
  y: number,
  radius: number,
  fill = true,
  stroke = true
): void {
  const spec = RUNE_SPECS[rune];
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();

  if (rune === 'goal') {
    // 4-point star / diamond
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.72, 0);
    ctx.lineTo(0, radius);
    ctx.lineTo(-radius * 0.72, 0);
    ctx.closePath();
  } else if (rune === 'context') {
    // Concentric compass circle
    ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
  } else if (rune === 'constraints') {
    // Shield hexagon
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * radius * 0.9;
      const py = Math.sin(a) * radius * 0.9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    // Upward verification triangle prism
    ctx.moveTo(0, -radius);
    ctx.lineTo(radius * 0.9, radius * 0.75);
    ctx.lineTo(-radius * 0.9, radius * 0.75);
    ctx.closePath();
  }

  if (fill) {
    ctx.fillStyle = spec.color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = PALETTE.void;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Inner dot for context compass ring
  if (rune === 'context' && fill) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.void;
    ctx.fill();
  }

  ctx.restore();
}
