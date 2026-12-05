import {
  Trophy,
  Sparkles,
  Target,
  Compass,
  Shield,
  CheckCircle2,
  RotateCcw,
  Compass as SandboxIcon,
} from "lucide-react";

export interface HabitMasteryStats {
  clear_goal: number; // 0..100
  context_pointing: number; // 0..100
  constraints_guardrails: number; // 0..100
  verification: number; // 0..100
}

export interface VictoryModalProps {
  open: boolean;
  onPlayAgain: () => void;
  onContinueSandbox: () => void;
  level: number;
  totalXp: number;
  criticalCasts: number;
  totalCasts: number;
  habits: HabitMasteryStats;
}

function getRank(avg: number, criticalCasts: number): { title: string; blurb: string } {
  if (avg >= 85 || criticalCasts >= 6) {
    return {
      title: "Grand Archmage of Clarity",
      blurb:
        "You guided your Familiars with crisp goals, grounded clues, thoughtful guardrails, and sharp verification!",
    };
  }
  if (avg >= 65) {
    return {
      title: "Keeper of the Starlight Grimoire",
      blurb:
        "Your spells and Familiar team tamed the Hallucination Hydra and brought calm to the Observatory!",
    };
  }
  return {
    title: "Brave Apprentice Spellcrafter",
    blurb:
      "You tamed the Hydra through curiosity and teamwork! Keep practicing all four AI Habits to unlock Critical Clarity.",
  };
}

export function VictoryModal({
  open,
  onPlayAgain,
  onContinueSandbox,
  level,
  totalXp,
  criticalCasts,
  totalCasts,
  habits,
}: VictoryModalProps) {
  if (!open) return null;

  const avg = Math.round(
    (habits.clear_goal +
      habits.context_pointing +
      habits.constraints_guardrails +
      habits.verification) /
      4
  );
  const rank = getRank(avg, criticalCasts);

  const habitRows = [
    {
      key: "clear_goal",
      label: "◆ GOAL — Clear Action & Intent",
      pct: Math.round(habits.clear_goal),
      color: "#FBBF24",
      icon: <Target size={16} color="#FBBF24" />,
    },
    {
      key: "context_pointing",
      label: "● CONTEXT — Grounded Scene Clues",
      pct: Math.round(habits.context_pointing),
      color: "#38BDF8",
      icon: <Compass size={16} color="#38BDF8" />,
    },
    {
      key: "constraints_guardrails",
      label: "⬡ RULES — Constraints & Guardrails",
      pct: Math.round(habits.constraints_guardrails),
      color: "#F472B6",
      icon: <Shield size={16} color="#F472B6" />,
    },
    {
      key: "verification",
      label: "▲ CHECK — Verification & Fact-Checking",
      pct: Math.round(habits.verification),
      color: "#34D399",
      icon: <CheckCircle2 size={16} color="#34D399" />,
    },
  ];

  return (
    <div
      className="gg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gg-victory-title"
    >
      <div className="gg-modal">
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              margin: "0 auto",
              padding: "6px 14px",
              borderRadius: 9999,
              background: "rgba(251, 191, 36, 0.16)",
              border: "1.5px solid #FBBF24",
              color: "#FEF08A",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            <Trophy size={16} />
            Hydra Tamed &amp; Fact-Checked!
          </div>

          <h2 id="gg-victory-title" className="gg-modal-title" style={{ fontSize: 30 }}>
            {rank.title}
          </h2>
          <p className="gg-modal-subtitle" style={{ maxWidth: 560, margin: "0 auto" }}>
            {rank.blurb}
          </p>
        </div>

        {/* Summary Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 10,
          }}
        >
          <div className="gg-section-card" style={{ alignItems: "center", textAlign: "center" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700 }}>
              WIZARD RANK
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 22,
                fontWeight: 700,
                color: "var(--rune-goal-glow)",
              }}
            >
              Lv.{level}
            </span>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{totalXp} Mastery XP</span>
          </div>

          <div className="gg-section-card" style={{ alignItems: "center", textAlign: "center" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700 }}>
              CRITICAL CLARITY
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 22,
                fontWeight: 700,
                color: "var(--rune-verification)",
              }}
            >
              {criticalCasts}
            </span>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              of {Math.max(1, totalCasts)} spells cast
            </span>
          </div>

          <div className="gg-section-card" style={{ alignItems: "center", textAlign: "center" }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700 }}>
              HABIT MASTERY
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 22,
                fontWeight: 700,
                color: "var(--rune-context)",
              }}
            >
              {avg}%
            </span>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              4-Habit Average
            </span>
          </div>
        </div>

        {/* 4-Habit Mastery Breakdown */}
        <section className="gg-section-card" aria-label="4-Habit Mastery Breakdown">
          <h3 className="gg-section-title">
            <Sparkles size={17} color="#FBBF24" />
            Classroom 4-Habit Mastery Summary
          </h3>
          {habitRows.map((row) => (
            <div key={row.key} className="gg-habit-meter">
              <div className="gg-habit-meter-head">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  {row.icon}
                  <span>{row.label}</span>
                </span>
                <span style={{ fontFamily: "var(--font-mono)", color: row.color }}>
                  {row.pct}%
                </span>
              </div>
              <div className="gg-habit-bar-track">
                <div
                  className="gg-habit-bar-fill"
                  style={{ width: `${Math.min(100, Math.max(4, row.pct))}%`, background: row.color }}
                />
              </div>
            </div>
          ))}
        </section>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button type="button" className="gg-btn" onClick={onContinueSandbox}>
            <SandboxIcon size={16} />
            Explore Sandbox
          </button>
          <button type="button" className="gg-btn gg-btn-primary" onClick={onPlayAgain}>
            <RotateCcw size={16} />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
