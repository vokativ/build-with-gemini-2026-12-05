import {
  Heart,
  Sparkles,
  Settings,
  Volume2,
  VolumeX,
  Music,
  HelpCircle,
  Crown,
} from "lucide-react";

import type { ZoneId } from "../game/types";
import type { SpiritAnimal } from "../hooks/useSettings";

const ANIMAL_EMOJI: Record<SpiritAnimal, string> = {
  owl: "🦉",
  fox: "🦊",
  wolf: "🐺",
  dragon: "🐉",
  cat: "🐱",
};

export interface BossHudInfo {
  name: string;
  resolve: number;
  maxResolve: number;
  crownsRemaining: number;
  maxCrowns: number;
  tamed?: boolean;
  activeWeakness?: "Frost" | "Spark" | "Sun" | null;
}

export interface HudTopBarProps {
  resolve: number;
  maxResolve: number;
  mana: number;
  maxMana: number;
  level: number;
  xp: number;
  xpToNext: number;
  zoneId: ZoneId;
  boss: BossHudInfo | null;
  engineMode: "live" | "simulator";
  muted: boolean;
  musicEnabled: boolean;
  avatarDataUrl?: string | null;
  spiritAnimal?: SpiritAnimal;
  onOpenAvatarCreator?: () => void;
  onJumpZone: (zoneId: ZoneId) => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onOpenStoryGuide: () => void;
  onOpenSettings: () => void;
}

const ZONES: Array<{
  id: ZoneId;
  short: string;
  title: string;
}> = [
  { id: 1, short: "Z1 Trial", title: "Zone 1: Apprentice Trial" },
  { id: 2, short: "Z2 Dojo", title: "Zone 2: Familiar Dojo" },
  { id: 3, short: "Z3 Arena", title: "Zone 3: Moonlit Arena" },
  { id: 4, short: "Z4 Boss", title: "Zone 4: Hydra Boss Arena" },
];

export function HudTopBar({
  resolve,
  maxResolve,
  mana,
  maxMana,
  level,
  xp,
  xpToNext,
  zoneId,
  boss,
  engineMode,
  muted,
  musicEnabled,
  avatarDataUrl,
  spiritAnimal = "owl",
  onOpenAvatarCreator,
  onJumpZone,
  onToggleMusic,
  onToggleMute,
  onOpenStoryGuide,
  onOpenSettings,
}: HudTopBarProps) {
  const manaPct = Math.max(0, Math.min(100, (mana / Math.max(1, maxMana)) * 100));
  const xpPct = Math.max(0, Math.min(100, (xp / Math.max(1, xpToNext)) * 100));

  return (
    <>
      <header className="gg-hud-top" aria-label="Game Status HUD">
        {/* Left: Optional Wizard Avatar Portrait + Consolidated Single Capsule (♥ 5 | MP 100 | Lv.1) */}
        <div className="gg-hud-left">
          {onOpenAvatarCreator && (
            <button
              type="button"
              className={`gg-hud-avatar-btn ${avatarDataUrl ? "has-avatar" : ""}`}
              onClick={onOpenAvatarCreator}
              title={
                avatarDataUrl
                  ? "Wizard Portrait — click to customize"
                  : "Create Optional Wizard Avatar"
              }
              aria-label="Open Wizard Avatar Creator"
            >
              {avatarDataUrl ? (
                <img
                  src={avatarDataUrl}
                  alt="Your Wizard Portrait"
                  className="gg-hud-avatar-img"
                />
              ) : (
                <span aria-hidden="true">{ANIMAL_EMOJI[spiritAnimal]}</span>
              )}
            </button>
          )}

          <div
            className="gg-panel gg-stat-capsule"
            aria-label={`Resolve ${resolve}/${maxResolve}, Mana ${Math.round(mana)}/${maxMana}, Level ${level}`}
          >
            <span className="gg-cap-seg gg-cap-hearts" title={`Resolve: ${resolve}/${maxResolve}`}>
              <Heart size={15} fill="currentColor" aria-hidden="true" />
              <span>{resolve}</span>
            </span>

            <span className="gg-cap-sep" aria-hidden="true" />

            <span className="gg-cap-seg gg-cap-mana" title={`Mana: ${Math.round(mana)}/${maxMana}`}>
              <span className="gg-cap-label">MP</span>
              <span className="gg-cap-bar">
                <span className="gg-meter-fill is-mana" style={{ width: `${manaPct}%` }} />
              </span>
              <span className="gg-cap-num">{Math.round(mana)}</span>
            </span>

            <span className="gg-cap-sep" aria-hidden="true" />

            <span
              className="gg-cap-seg gg-cap-lv"
              title={`Level ${level} (${Math.round(xpPct)}% XP)`}
            >
              <Sparkles size={13} color="#C084FC" aria-hidden="true" />
              <span>Lv.{level}</span>
              <span className="gg-cap-bar gg-cap-bar-xp">
                <span className="gg-meter-fill is-xp" style={{ width: `${xpPct}%` }} />
              </span>
            </span>
          </div>
        </div>

        {/* Center: 4 Compact Zone Tabs */}
        <div className="gg-hud-center">
          <nav className="gg-panel gg-zone-pill" aria-label="Jump to Zone">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                className={`gg-zone-tab ${zoneId === z.id ? "is-active" : ""}`}
                onClick={() => onJumpZone(z.id)}
                title={z.title}
                aria-current={zoneId === z.id ? "page" : undefined}
              >
                {z.short}
              </button>
            ))}
          </nav>
        </div>

        {/* Right: Live/Sim Pill, Music, Mute, ? Story Guide, Settings */}
        <div className="gg-hud-right">
          <button
            type="button"
            className="gg-mode-badge"
            onClick={onOpenSettings}
            title={
              engineMode === "live"
                ? "Live Gemini active — click for Settings"
                : "Simulator Mode — click to add API key"
            }
          >
            <span
              className={`gg-mode-dot ${engineMode === "live" ? "is-live" : "is-sim"}`}
              aria-hidden="true"
            />
            <span>{engineMode === "live" ? "Live" : "Sim"}</span>
          </button>

          <button
            type="button"
            className={`gg-icon-btn gg-top-btn ${musicEnabled && !muted ? "is-active" : ""}`}
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            title={musicEnabled ? "Music On" : "Music Off"}
            aria-label={musicEnabled ? "Turn music off" : "Turn music on"}
          >
            <Music size={16} />
          </button>

          <button
            type="button"
            className={`gg-icon-btn gg-top-btn ${!muted ? "is-active" : ""}`}
            onClick={onToggleMute}
            aria-pressed={!muted}
            title={muted ? "Unmute Audio" : "Mute Audio"}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            type="button"
            className="gg-icon-btn gg-top-btn"
            onClick={onOpenStoryGuide}
            title="Story & Mic Guide"
            aria-label="Open Story and Mic Guide"
          >
            <HelpCircle size={16} />
          </button>

          <button
            type="button"
            className="gg-icon-btn gg-top-btn"
            onClick={onOpenSettings}
            title="Settings"
            aria-label="Open Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Boss Resolve Bar docked cleanly below the 40px top bar */}
      {boss && (
        <div className="gg-panel gg-boss-bar" aria-label={`${boss.name} Resolve`}>
          <div className="gg-boss-header">
            <span className="gg-boss-name">
              {boss.name}
              {boss.activeWeakness && (
                <span className="gg-boss-weakness">{boss.activeWeakness}</span>
              )}
            </span>
            <span className="gg-boss-crowns" title="Crowns remaining">
              {Array.from({ length: boss.maxCrowns }).map((_, idx) => (
                <Crown
                  key={idx}
                  size={14}
                  fill={idx < boss.crownsRemaining ? "#FBBF24" : "none"}
                  color={idx < boss.crownsRemaining ? "#FBBF24" : "#64748B"}
                  aria-hidden="true"
                />
              ))}
              <span className="gg-boss-hp">
                {boss.tamed
                  ? "TAMED"
                  : `${Math.max(0, Math.round(boss.resolve))}/${boss.maxResolve}`}
              </span>
            </span>
          </div>
          <div className="gg-boss-track">
            <div
              className="gg-boss-fill"
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, (boss.resolve / Math.max(1, boss.maxResolve)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
