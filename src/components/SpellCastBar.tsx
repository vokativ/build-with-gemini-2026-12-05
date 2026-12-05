import type { RefObject } from "react";
import {
  Mic,
  MicOff,
  Send,
  Target,
  Compass,
  Shield,
  CheckCircle2,
  Sparkles,
  Loader2,
  Keyboard,
} from "lucide-react";
import { humanizeLabel } from "../../shared/promptEvaluator.js";
import type {
  EncounterContext,
  FamiliarId,
  HabitKey,
  HighlightSpan,
} from "../../shared/types";
import type { FamiliarHudState, ZoneId } from "../game/types";
import type { ListeningMode, LocalAnalysis } from "../hooks/useVoiceCaster";

export interface SpellCastBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  transcript: string;
  onTranscriptChange: (val: string) => void;
  zoneId: ZoneId;
  isListening: boolean;
  isMicHot: boolean;
  listeningMode: ListeningMode;
  focusBudgetPct: number;
  isTypingFocused: boolean;
  onTypingFocusChange: (focused: boolean) => void;
  isSubmitting: boolean;
  speechSupported: boolean;
  micStatusMessage: string | null;
  localAnalysis: LocalAnalysis;
  shakingHabits: HabitKey[];
  encounter: EncounterContext;
  familiars: FamiliarHudState[];
  showQuickCastChips: boolean;
  classroomSilentMode: boolean;
  onToggleMic: () => void;
  onFocusType: () => void;
  onOpenShrine: () => void;
  onAppendChip: (fragment: string) => void;
  onSubmit: () => void;
}

const RUNE_SPEC: Array<{
  key: HabitKey;
  shape: string;
  label: string;
  className: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    key: "clear_goal",
    shape: "◆",
    label: "GOAL",
    className: "rune-goal",
    renderIcon: () => <Target size={13} aria-hidden="true" />,
  },
  {
    key: "context_pointing",
    shape: "●",
    label: "CONTEXT",
    className: "rune-context",
    renderIcon: () => <Compass size={13} aria-hidden="true" />,
  },
  {
    key: "constraints_guardrails",
    shape: "⬡",
    label: "RULES",
    className: "rune-constraints",
    renderIcon: () => <Shield size={13} aria-hidden="true" />,
  },
  {
    key: "verification",
    shape: "▲",
    label: "CHECK",
    className: "rune-verification",
    renderIcon: () => <CheckCircle2 size={13} aria-hidden="true" />,
  },
];

const FAMILIAR_BADGE_META: Record<
  FamiliarId,
  { shape: string; color: string; short: string }
> = {
  scout_sprite: { shape: "●", color: "#38BDF8", short: "Scout" },
  ward_golem: { shape: "⬡", color: "#F472B6", short: "Ward" },
  critic_wisp: { shape: "▲", color: "#34D399", short: "Critic" },
};

function habitToHighlightClass(habit: HabitKey): string {
  switch (habit) {
    case "clear_goal":
      return "gg-hl gg-hl-goal";
    case "context_pointing":
      return "gg-hl gg-hl-context";
    case "constraints_guardrails":
      return "gg-hl gg-hl-constraints";
    case "verification":
      return "gg-hl gg-hl-verification";
  }
}

function renderHighlightedTranscript(text: string, spans: HighlightSpan[]) {
  if (!text) return null;
  if (!spans.length) return <span>{text}</span>;

  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i];
    if (s.start < cursor || s.start >= text.length) continue;
    if (s.start > cursor) {
      parts.push(<span key={`t-${i}`}>{text.slice(cursor, s.start)}</span>);
    }
    const end = Math.min(text.length, s.end);
    parts.push(
      <mark key={`h-${i}`} className={habitToHighlightClass(s.habit)}>
        {text.slice(s.start, end)}
      </mark>
    );
    cursor = end;
  }

  if (cursor < text.length) {
    parts.push(<span key="tail">{text.slice(cursor)}</span>);
  }

  return parts;
}

function trimWords(text: string, maxWords: number): string {
  const words = humanizeLabel(text).split(/\s+/).filter(Boolean);
  return words.slice(0, maxWords).join(" ");
}

function getShortEnemyName(encounter: EncounterContext): string {
  const raw = (encounter.targetName || "").toLowerCase();
  if (raw.includes("hydra")) return "Hydra";
  if (raw.includes("decoy") || raw.includes("illusion") || raw.includes("mirage")) {
    return "Decoy";
  }
  if (raw.includes("dummy") || raw.includes("target") || raw.includes("spark")) {
    return "Dummy";
  }
  if (raw.includes("imp") || raw.includes("wraith") || raw.includes("glitch")) {
    return "Imp";
  }
  return "Imp";
}

function getQuickChipsForEncounter(encounter: EncounterContext) {
  const enemy = getShortEnemyName(encounter);
  const weakSpot = trimWords(encounter.targetWeakSpot || "glowing core", 3);
  const hazard = trimWords(encounter.hazards?.[0] || "lanterns", 2);

  return [
    {
      habit: "clear_goal" as HabitKey,
      chipClass: "chip-goal",
      shape: "◆",
      text: humanizeLabel(`Cast bolt at ${enemy}`),
    },
    {
      habit: "context_pointing" as HabitKey,
      chipClass: "chip-context",
      shape: "●",
      text: humanizeLabel(`at ${weakSpot}`),
    },
    {
      habit: "constraints_guardrails" as HabitKey,
      chipClass: "chip-constraints",
      shape: "⬡",
      text: humanizeLabel(`avoid ${hazard}`),
    },
    {
      habit: "verification" as HabitKey,
      chipClass: "chip-verification",
      shape: "▲",
      text: humanizeLabel(
        enemy === "Decoy" ? "verify Decoy" : enemy === "Hydra" ? "verify Hydra" : "verify shadow"
      ),
    },
  ];
}

export function SpellCastBar({
  inputRef,
  transcript,
  onTranscriptChange,
  zoneId: _zoneId,
  isListening,
  isMicHot,
  listeningMode,
  focusBudgetPct,
  isTypingFocused,
  onTypingFocusChange,
  isSubmitting,
  speechSupported,
  micStatusMessage,
  localAnalysis,
  shakingHabits,
  encounter,
  familiars,
  showQuickCastChips,
  classroomSilentMode,
  onToggleMic,
  onFocusType,
  onOpenShrine,
  onAppendChip,
  onSubmit,
}: SpellCastBarProps) {
  const isExpanded =
    isListening ||
    isTypingFocused ||
    transcript.trim().length > 0;

  const quickChips = getQuickChipsForEncounter(encounter);
  const litCount = RUNE_SPEC.filter(
    (r) => localAnalysis.habits[r.key]?.passed
  ).length;

  const normalizedFocusPct = Math.max(
    0,
    Math.min(
      100,
      focusBudgetPct <= 1 ? Math.round(focusBudgetPct * 100) : Math.round(focusBudgetPct)
    )
  );

  // Compact Idle Mode (default across all 4 zones when not actively casting)
  if (!isExpanded) {
    return (
      <section
        className="gg-cast-compact"
        aria-label="Compact Spell Bar"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onFocusType();
          }
        }}
      >
        <button
          type="button"
          className="gg-compact-mic-btn"
          onClick={onToggleMic}
          title={
            speechSupported
              ? "Tap or Hold SPACE to speak a spell"
              : "Press ENTER to type a spell"
          }
        >
          {speechSupported ? <Mic size={16} aria-hidden="true" /> : <MicOff size={16} aria-hidden="true" />}
          <span>Tap/Hold</span>
          <kbd className="gg-kbd">SPACE</kbd>
        </button>

        {/* 4 Mini Rune Gems */}
        <div
          className="gg-mini-runes"
          aria-label="4 Habit Runes"
          onClick={onFocusType}
          style={{ cursor: "pointer" }}
        >
          {RUNE_SPEC.map((rune) => {
            const passed = Boolean(localAnalysis.habits[rune.key]?.passed);
            const required = encounter.requiredHabits.includes(rune.key);
            return (
              <span
                key={rune.key}
                className={`gg-mini-rune ${rune.className} ${passed ? "is-lit" : ""} ${
                  required ? "is-required" : ""
                }`}
                title={rune.label}
              >
                {rune.shape}
              </span>
            );
          })}
        </div>

        {/* Inline Clickable Familiar Mini-Badges */}
        {familiars.length > 0 && (
          <div className="gg-mini-familiars" aria-label="Helper Squad">
            {familiars.map((fam) => {
              const meta = FAMILIAR_BADGE_META[fam.id];
              const isMisbehaving = fam.state === "MISBEHAVING";
              return (
                <button
                  key={fam.id}
                  type="button"
                  className={`gg-mini-fam-btn ${!fam.unlocked ? "is-locked" : ""} ${
                    isMisbehaving ? "is-misbehaving" : ""
                  }`}
                  onClick={onOpenShrine}
                  title={`${fam.name}: ${fam.unlocked ? fam.statusText : "Locked"} (Click for Shrine)`}
                  style={{ borderColor: isMisbehaving ? "#E879F9" : `${meta.color}66` }}
                >
                  <span style={{ color: meta.color }}>{meta.shape}</span>
                  <span>{meta.short}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className="gg-compact-type-btn"
          onClick={onFocusType}
          title="Press ENTER to type a spell"
        >
          <Keyboard size={15} aria-hidden="true" />
          <kbd className="gg-kbd">ENTER</kbd>
        </button>

        {/* Keep hidden focusable input mounted so Enter/focusTextInput works seamlessly */}
        <input
          ref={inputRef}
          type="text"
          className="gg-sr-input"
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          onFocus={() => onTypingFocusChange(true)}
          onBlur={() => onTypingFocusChange(false)}
          aria-label="Spell incantation input"
          tabIndex={-1}
        />
      </section>
    );
  }

  // Expanded Learn / Active-Cast Mode
  const modeHint = isListening
    ? listeningMode === "toggle"
      ? "Tap SPACE to Cast"
      : "Release SPACE to Cast"
    : null;

  return (
    <section
      className={`gg-cast-bar ${isListening ? "is-listening" : ""} ${
        isTypingFocused ? "is-typing" : ""
      }`}
      aria-label="Spell Cast Bar"
    >
      {/* Thin Arcane Focus Time Bar */}
      <div
        className="gg-focus-budget-track"
        title={`Focus Time: ${normalizedFocusPct}%`}
        aria-hidden="true"
      >
        <div
          className={`gg-focus-budget-fill ${normalizedFocusPct < 25 ? "is-low" : ""}`}
          style={{ width: `${normalizedFocusPct}%` }}
        />
      </div>

      {/* Row 1: 4-Rune Pills + Live Hot-Mic Pulse & Word Count */}
      <div className="gg-rune-row">
        <div className="gg-rune-pills" role="list" aria-label="4 AI Habit Runes">
          {RUNE_SPEC.map((rune) => {
            const passed = Boolean(localAnalysis.habits[rune.key]?.passed);
            const required = encounter.requiredHabits.includes(rune.key);
            const shaking = shakingHabits.includes(rune.key);
            return (
              <div
                key={rune.key}
                role="listitem"
                className={`gg-rune-pill ${rune.className} ${
                  passed ? "is-lit" : ""
                } ${required ? "is-required" : ""} ${
                  shaking ? "is-shaking" : ""
                }`}
                title={`${rune.label}${required ? " (Required)" : ""}`}
              >
                <span className="gg-rune-shape" aria-hidden="true">
                  {rune.shape}
                </span>
                {rune.renderIcon()}
                <span>{rune.label}</span>
              </div>
            );
          })}
        </div>

        <div className="gg-rune-meta">
          {isListening && (
            <span className={`gg-hot-mic-pill ${isMicHot ? "is-hot" : ""}`}>
              <span className="gg-hot-dot" aria-hidden="true" />
              <span>{isMicHot ? "SPEAK NOW" : "Warming..."}</span>
              {modeHint && <span className="gg-mode-hint">· {modeHint}</span>}
            </span>
          )}
          {!isListening && litCount >= 3 && (
            <span className="gg-surge-pill">
              <Sparkles size={13} aria-hidden="true" />
              <span>Crit Ready</span>
            </span>
          )}
          <span
            className={`gg-word-count ${localAnalysis.wordyDrain ? "is-wordy" : ""}`}
            title="Over 35 words costs +8 MP"
          >
            {localAnalysis.wordCount}w{localAnalysis.wordyDrain ? " +8MP" : ""}
          </span>
        </div>
      </div>

      {/* Row 2: Mic Button + Live Highlight Preview & Input + Cast Button */}
      <div className="gg-cast-input-row">
        <button
          type="button"
          className={`gg-mic-btn ${isListening ? "is-listening" : ""} ${
            isMicHot ? "is-hot" : ""
          }`}
          onClick={onToggleMic}
          aria-pressed={isListening}
          aria-label={isListening ? "Stop and cast spell" : "Speak spell"}
          title={
            speechSupported
              ? "Tap or Hold SPACE to speak"
              : "Voice unavailable — press ENTER to type"
          }
        >
          {speechSupported ? <Mic size={20} /> : <MicOff size={18} />}
        </button>

        <div className="gg-cast-field-wrap">
          {transcript.trim().length > 0 && (
            <div className="gg-live-highlights" aria-hidden="true">
              {renderHighlightedTranscript(transcript, localAnalysis.highlights)}
            </div>
          )}
          <input
            ref={inputRef}
            type="text"
            className="gg-cast-input"
            value={transcript}
            onChange={(e) => onTranscriptChange(e.target.value)}
            onFocus={() => onTypingFocusChange(true)}
            onBlur={() => onTypingFocusChange(false)}
            placeholder={
              isListening
                ? isMicHot
                  ? "Speak Goal, Context, Rules & Check..."
                  : "Warming mic..."
                : classroomSilentMode
                  ? "Silent Mode: press ENTER to type..."
                  : "Tap/Hold [SPACE] to speak, or [ENTER] to type..."
            }
            aria-label="Spell incantation input"
            autoComplete="off"
          />
        </div>

        <button
          type="button"
          className="gg-cast-submit-btn"
          onClick={onSubmit}
          disabled={isSubmitting || !transcript.trim()}
        >
          {isSubmitting ? <Loader2 size={16} className="gg-spin" /> : <Send size={16} />}
          <span>Cast</span>
        </button>
      </div>

      {/* Row 3: Concise Quick-Cast Chips (zero underscores) */}
      {showQuickCastChips && (
        <div className="gg-quick-chips" aria-label="Quick-Cast chips">
          {quickChips.map((chip) => (
            <button
              key={chip.habit}
              type="button"
              className={`gg-quick-chip ${chip.chipClass}`}
              onClick={() => onAppendChip(chip.text)}
            >
              <span aria-hidden="true">{chip.shape}</span>
              <span>{chip.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Row 4: Concise Controls & Mic Status */}
      <div className="gg-cast-footer">
        <span>
          <kbd className="gg-kbd">WASD</kbd> Move &bull;{" "}
          <kbd className="gg-kbd">E</kbd> Interact &bull;{" "}
          <kbd className="gg-kbd">SPACE</kbd> Speak &bull;{" "}
          <kbd className="gg-kbd">ENTER</kbd> Type
        </span>
        {micStatusMessage && (
          <span className="gg-mic-notice">{micStatusMessage}</span>
        )}
      </div>
    </section>
  );
}
