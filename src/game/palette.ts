// V2.4 Sunlit Zelda-Style Outdoor Fantasy & Classic Wizardry Palette
// Pastel-green sunlit meadows, warm limestone/sandstone stonework, espresso-umber ink, storybook pigments.

export const PALETTE = {
  // Environment / Canvas Grounds (Sunlit Zelda Meadow & Forest Canopy)
  canopy: '#2C4A34', // Deep sunlit forest canopy outer border
  void: '#2B1E16', // Warm dark espresso-umber ink outline for crisp readability on sunlit grass
  shadow: 'rgba(34, 48, 28, 0.28)', // Soft warm ground shadow on sunlit grass
  zone1Floor: '#76B86F', // Zone 1: Observatory Meadow (pastel meadow grass)
  zone1Tile: '#82C47A',
  zone2Floor: '#6CAF76', // Zone 2: Woodland Familiar Glade (soft sage meadow)
  zone2Tile: '#79BC83',
  zone3Floor: '#6AA865', // Zone 3: Ancient Garden Ruins (sunlit olive-emerald field)
  zone3Ring: '#78B673',
  zone4Floor: '#639E68', // Zone 4: Highland Temple Plateau (golden-hour meadow)
  zone4Ring: '#72AE76',
  limestone: '#DFD5BC', // Warm sunlit limestone tiles & walkways
  flagstone: '#D6C8A9', // Weathered tan flagstones
  marble: '#E8DFC8', // Pale temple marble
  parchment: '#FAF3E0', // Illuminated parchment cream
  parchmentBorder: '#8C6A32', // Antique gold-brown parchment border
  lanternGlow: '#FFF2B8', // Warm dappled golden sunbeam pools
  hedgeLeaf: '#3E7A48',
  hedgeHighlight: '#5FA35E',
  stoneWall: '#C7B899', // Mossy sunlit sandstone wall
  stoneHighlight: '#E2D7BE', // Sunlit top bevel
  stoneDeep: '#8A7B61', // Weathered plinth shadow
  stoneRim: '#EFE6D2', // Pale stone rim
  leyLine: 'rgba(223, 213, 188, 0.65)', // Warm limestone paths
  leyLineGold: 'rgba(217, 155, 38, 0.36)', // Antique gold temple inlay
  bossCrimson: '#B83B4B', // Rich storybook crimson
  bossMagenta: '#8E4486', // Royal plum-violet
  obsidian: '#3D3127', // Warm dark bronze-umber
  holoScan: 'rgba(165, 216, 243, 0.38)',

  // HUD / Callout Foregrounds
  textPrimary: '#FAF3E0',
  textSecondary: '#E7DEC8',
  textMuted: '#B8AD95',

  // 4 Colorblind-Friendly AI Habit Runes (Storybook Fantasy Pigments)
  runeGoal: '#D99B26', // ◆ Antique Gold
  runeGoalGlow: '#F8DF9B',
  runeContext: '#2E8BC0', // ● Sky Azure (Scout)
  runeContextGlow: '#A5D8F3',
  runeConstraints: '#C85A7C', // ⬡ Rose-Berry (Ward)
  runeConstraintsGlow: '#F4C2D1',
  runeVerification: '#2E9E6B', // ▲ Woodland Emerald (Critic)
  runeVerificationGlow: '#A8E6C8',

  // RPG Meters & Non-Violent Feedback
  meterResolve: '#D95B66', // Warm Coral-Rose (Resolve)
  meterMana: '#2E8BC0', // Sky Azure Mana
  meterXp: '#8D6BB8', // Enchanted Lavender-Plum
  feedbackCrit: '#E6A82E', // Golden Sunlight Critical burst
  feedbackSolid: '#2E8BC0', // Crisp Azure Solid wave
  feedbackMiscast: '#C85A7C', // Playful Rose-Berry Miscast puff

  // Character & Entity accents (Classic Illustrated Wizardry)
  wizardRobe: '#244A82',
  wizardTrim: '#E6B94D',
  wizardHat: '#1C3661',
  wizardSkin: '#FDE6D2',
  wizardStaff: '#8C5A2B',
  archmageCloak: '#5B3A7D',
  archmageBeard: '#F5EFE0',
  dummyWood: '#8C5A2B',
  dummyBurlap: '#D4B892',
  impBodyA: '#5E4B9E',
  impBodyB: '#7A5BB5',
  impEar: '#D8CEF2',
  hydraBody: '#4E2A6E',
  hydraBelly: '#9E4B8A',
  hydraNeck: '#663B85',
  golemBody: '#5E6873',
  golemShoulder: '#8A949E',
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
  PALETTE.parchment,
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
