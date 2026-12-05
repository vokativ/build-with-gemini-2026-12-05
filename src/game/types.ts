// Internal Canvas entity/world types & React HUD Snapshot contract
// Shared between src/game/* and React UI (src/App.tsx, src/components/*).

import type {
  CastResponse,
  EncounterContext,
  FamiliarEvalResponse,
  FamiliarId,
  FamiliarMisbehavior,
  FamiliarSwarmConfig,
  HabitKey,
  SpellOutcome,
} from '../../shared/types.ts';

export type ZoneId = 1 | 2 | 3 | 4;

export type PlayerElement = 'fire' | 'thunder' | 'water' | 'rock';

export type SpiritAnimal = 'owl' | 'fox' | 'wolf' | 'dragon' | 'cat';

export type FamiliarEntityState =
  | 'ORBIT'
  | 'SEEK_TARGET'
  | 'ACTING'
  | 'SYNERGY_LINK'
  | 'MISBEHAVING'
  | 'COOLDOWN';

export interface ClassroomSettings {
  classroomSilentMode: boolean;
  reducedMotion: boolean;
  muted: boolean;
  musicEnabled: boolean;
  voiceCoachEnabled: boolean;
  captionsAlwaysOn: boolean;
  playerElement?: PlayerElement;
  spiritAnimal?: SpiritAnimal;
}

export interface FamiliarHudState {
  id: FamiliarId;
  name: string;
  unlocked: boolean;
  enabled: boolean;
  state: FamiliarEntityState;
  misbehavior: FamiliarMisbehavior;
  statusText: string;
}

export interface BossHudState {
  active: boolean;
  name: string;
  resolve: number;
  maxResolve: number;
  crownsRemaining: number;
  totalCrowns: number;
  phase: 1 | 2 | 3;
  tamed: boolean;
  swarmResonanceActive: boolean;
  activeWeakness: 'Frost' | 'Spark' | 'Sun' | null;
}

export interface TutorialHint {
  active: boolean;
  step: number; // 0: Hook Ring, 1: Strike Spark, 2: Goal+Context, 3: Vague Miscast, 4: Guardrail Fix, 5: Shadow Check, 6: Done
  title: string;
  instruction: string;
  suggestedPrompt?: string;
  highlightHabits: HabitKey[];
}

export interface DojoStatus {
  active: boolean;
  trained: Record<FamiliarId, boolean>;
  allTrained: boolean;
  activeStage: 0 | 1 | 2 | 3;
  activeFamiliarId: FamiliarId | null;
  stagePrompt: string;
}

export interface InteractPrompt {
  label: string;
  kind: 'shrine' | 'pedestal' | 'archway_next' | 'archway_prev' | 'archmage' | 'spark';
}

export interface HabitMasteryEntry {
  count: number;
  totalScore: number;
  avgScore: number;
}

export type HabitMasteryStats = Record<HabitKey, HabitMasteryEntry>;

export interface ProtectionRing {
  x: number;
  y: number;
  radius: number;
  element: PlayerElement;
  followsPlayer: boolean;
  safeForPlayer: boolean;
  life: number;
  maxLife: number;
  singeCooldown: number;
}

export interface CastHistoryEntry {
  zoneId: ZoneId;
  transcript: string;
  outcome: SpellOutcome;
  spellSchool: string;
  habits: Record<HabitKey, number>;
  timestamp: number;
}

export interface VictorySummary {
  rank: string;
  totalXp: number;
  totalCasts: number;
  criticalCasts: number;
  solidCasts: number;
  miscasts: number;
  tamedImps: number;
  hydraTamed: boolean;
  habitMastery: HabitMasteryStats;
  castHistory: CastHistoryEntry[];
}

export interface CaptionMessage {
  id: number;
  speaker: 'Archmage' | 'Scout' | 'Ward' | 'Critic' | 'Grimoire';
  text: string;
  tone: 'info' | 'crit' | 'solid' | 'miscast' | 'swarm';
}

export interface HudSnapshot {
  resolve: number;
  maxResolve: number;
  mana: number;
  maxMana: number;
  xp: number;
  level: number;
  levelTitle: string;
  xpToNextLevel: number;
  zoneId: ZoneId;
  zoneName: string;
  zoneSubtitle: string;
  waveIndex: number;
  waveTotal: number;
  arcaneFocusActive: boolean;
  focusBudgetPct: number;
  comboStreak: number;
  storyIntroSeen: boolean;
  dojoTrained: Record<FamiliarId, boolean>;
  dojo: DojoStatus;
  familiars: FamiliarHudState[];
  swarmResonanceReady: boolean;
  boss: BossHudState;
  caption: CaptionMessage | null;
  interactPrompt: InteractPrompt | null;
  tutorial: TutorialHint;
  encounter: EncounterContext;
  shrineOpen: boolean;
  victoryOpen: boolean;
  victorySummary: VictorySummary | null;
  sandboxMode: boolean;
  lastCastOutcome: SpellOutcome | null;
  lastMissingHabits: HabitKey[];
}

export interface GameEngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenShrine?: () => void;
  onVictory?: (summary: VictorySummary) => void;
  onTriggerStoryIntro?: () => void;
  onZoneCompleted?: (payload: {
    zoneId: ZoneId;
    zoneName: string;
    casts: CastHistoryEntry[];
  }) => void;
}

export interface EnemyEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  isMirage: boolean;
  verified: boolean;
  weakSpotMarked: boolean;
  weakSpotTimer: number;
  hitFlash: number;
  poofTimer: number;
  attackCooldown: number;
  phase: number;
  callout?: string;
  calloutTimer: number;
  fromMiscast?: boolean;
  isDojoProp?: boolean;
}

export interface HazardProjectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  kind: 'mud_bubble' | 'speech_ring' | 'confetti_puff' | 'dojo_bubble';
  life: number;
  bounced?: boolean;
  harmless?: boolean;
}

export interface SwarmBlackboard {
  markedEnemyId: string | null;
  verifiedEnemyIds: Set<string>;
  poppedMirageIds: Set<string>;
  hydraRealHeadId: 'tall_tale' | 'mirage' | 'ramble' | null;
  hydraWeakness: 'Frost' | 'Spark' | 'Sun' | null;
  hydraVerified: boolean;
  wardShieldingBreath: boolean;
  resonanceActive: boolean;
  resonanceTimer: number;
}

export interface IGameEngine {
  start(): void;
  destroy(): void;
  getSnapshot(): HudSnapshot;
  setArcaneFocus(active: boolean, activeHabits?: HabitKey[]): void;
  notifyFocusActivity(): void;
  completeStoryIntro(): void;
  triggerHookSparkStrike(): void;
  playMicReadyCue(): void;
  cancelVoiceCoach(): void;
  speakArchmageLine(text: string): void;
  applyCastResult(result: CastResponse, transcript: string): void;
  applyDojoRecommended(familiarId?: FamiliarId): void;
  updateFamiliarConfig(config: FamiliarSwarmConfig, evalResponse?: FamiliarEvalResponse | null): void;
  getFamiliarConfig(): FamiliarSwarmConfig;
  jumpToZone(zoneId: ZoneId): void;
  setClassroomSettings(settings: Partial<ClassroomSettings>): void;
  setShrineOpen(open: boolean): void;
  setPaused(paused: boolean): void;
  pingFamiliar(index: 1 | 2 | 3): void;
  resetGame(sandbox?: boolean): void;
  triggerInteract(): void;
}
