import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  Volume2,
  ArrowRight,
  X,
  CheckCircle2,
  TrendingUp,
  Loader2,
  ScrollText,
} from "lucide-react";
import type { HabitKey } from "../../shared/types";
import type { ZoneId } from "../game/types";

export interface ZoneReviewCastEntry {
  zoneId: ZoneId;
  transcript: string;
  outcome: string;
  spellSchool?: string;
  habits: Record<HabitKey, number>;
  timestamp?: number;
}

export interface ZoneCompletedPayload {
  zoneId: ZoneId;
  zoneName: string;
  casts: ZoneReviewCastEntry[];
}

export interface ZoneCoachResult {
  engine: string;
  praise: string;
  nextTip: string;
  strengthTag: string;
  growthTag: string;
  spokenSummary: string;
}

export interface ZoneReviewModalProps {
  payload: ZoneCompletedPayload | null;
  byokApiKey: string;
  voiceCoachEnabled: boolean;
  onSpeakSummary: (text: string) => void;
  onCancelVoice: () => void;
  onDismiss: () => void;
}

function buildLocalFallbackCoach(payload: ZoneCompletedPayload): ZoneCoachResult {
  const count = payload.casts.length;
  const crits = payload.casts.filter((c) => c.outcome === "critical").length;
  return {
    engine: "local-fallback",
    praise:
      crits > 0
        ? `You cleared ${payload.zoneName} with ${crits} Critical Clarity ${crits === 1 ? "spell" : "spells"} — your instructions were crisp and easy to follow!`
        : `You completed ${payload.zoneName} in ${Math.max(1, count)} ${count === 1 ? "cast" : "casts"} and kept experimenting until your spells landed!`,
    nextTip:
      "In the next zone, try naming your target, adding one safety rule (like what to avoid), and asking to double-check the result.",
    strengthTag: crits > 0 ? "Clear Spellcraft" : "Steady Explorer",
    growthTag: "Add Safety Rules & Checks",
    spokenSummary: `Well done completing ${payload.zoneName}! Next, combine a clear target with one safety rule and a quick check for Critical Clarity.`,
  };
}

export function ZoneReviewModal({
  payload,
  byokApiKey,
  voiceCoachEnabled,
  onSpeakSummary,
  onCancelVoice,
  onDismiss,
}: ZoneReviewModalProps) {
  const [optedIn, setOptedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ZoneCoachResult | null>(null);

  // Reset state whenever a new zone completion arrives
  useEffect(() => {
    setOptedIn(false);
    setLoading(false);
    setResult(null);
  }, [payload?.zoneId, payload?.zoneName]);

  const handleClose = useCallback(() => {
    onCancelVoice();
    onDismiss();
  }, [onCancelVoice, onDismiss]);

  useEffect(() => {
    if (!payload || !optedIn) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [payload, optedIn, handleClose]);

  const handleOptIn = useCallback(async () => {
    if (!payload) return;
    setOptedIn(true);
    setLoading(true);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (byokApiKey.trim()) {
        headers["x-gemini-api-key"] = byokApiKey.trim();
      }
      const res = await fetch("/api/zone-coach", {
        method: "POST",
        headers,
        body: JSON.stringify({
          zoneId: payload.zoneId,
          zoneName: payload.zoneName,
          castHistory: payload.casts,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Partial<ZoneCoachResult>;
      const fallback = buildLocalFallbackCoach(payload);
      const parsed: ZoneCoachResult = {
        engine: data.engine || fallback.engine,
        praise: data.praise || fallback.praise,
        nextTip: data.nextTip || fallback.nextTip,
        strengthTag: data.strengthTag || fallback.strengthTag,
        growthTag: data.growthTag || fallback.growthTag,
        spokenSummary: data.spokenSummary || fallback.spokenSummary,
      };
      setResult(parsed);
      if (voiceCoachEnabled && parsed.spokenSummary) {
        onSpeakSummary(parsed.spokenSummary);
      }
    } catch {
      const fallback = buildLocalFallbackCoach(payload);
      setResult(fallback);
      if (voiceCoachEnabled) {
        onSpeakSummary(fallback.spokenSummary);
      }
    } finally {
      setLoading(false);
    }
  }, [payload, byokApiKey, voiceCoachEnabled, onSpeakSummary]);

  if (!payload) return null;

  // Phase A: Non-blocking top-center opt-in prompt
  if (!optedIn) {
    return (
      <aside
        className="gg-zone-review-banner"
        role="region"
        aria-label="Zone Complete Coaching Offer"
      >
        <div className="gg-zone-review-banner-copy">
          <Sparkles size={16} color="#FBBF24" aria-hidden="true" />
          <span>
            <strong>{payload.zoneName} Complete!</strong> Want the Archmage&apos;s
            everyday-English tip on how to level up?
          </span>
        </div>
        <div className="gg-zone-review-banner-actions">
          <button
            type="button"
            className="gg-btn gg-btn-primary gg-btn-sm"
            onClick={() => void handleOptIn()}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Yes, Coach Me</span>
          </button>
          <button
            type="button"
            className="gg-btn gg-btn-sm"
            onClick={handleClose}
          >
            <span>Skip &rarr; Next Zone</span>
          </button>
        </div>
      </aside>
    );
  }

  // Phase B: Plain-English Archmage Review Scroll Modal
  return (
    <div
      className="gg-modal-backdrop gg-chronicle-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gg-zone-coach-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="gg-chronicle-scroll gg-zone-review-scroll">
        <div className="gg-chronicle-inner">
          <header className="gg-chronicle-header">
            <div className="gg-chronicle-heading-group">
              <span className="gg-chronicle-eyebrow">
                <ScrollText size={13} aria-hidden="true" />
                ARCHMAGE COACHING NOTE &middot; {payload.zoneName.toUpperCase()}
              </span>
              <h2 id="gg-zone-coach-title" className="gg-chronicle-title">
                Your Spellcraft Progress
              </h2>
            </div>

            <div className="gg-chronicle-header-actions">
              {result?.spokenSummary && (
                <button
                  type="button"
                  className="gg-parchment-btn"
                  onClick={() => onSpeakSummary(result.spokenSummary)}
                  title="Hear Archmage summary"
                >
                  <Volume2 size={14} aria-hidden="true" />
                  <span>Replay</span>
                </button>
              )}
              <button
                type="button"
                className="gg-parchment-btn gg-parchment-icon-btn"
                onClick={handleClose}
                aria-label="Close coaching note"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="gg-chronicle-rule" aria-hidden="true">
            <span className="gg-chronicle-rule-line" />
            <span className="gg-chronicle-rule-fleur">✦</span>
            <span className="gg-chronicle-rule-line" />
          </div>

          {loading || !result ? (
            <div className="gg-zone-coach-loading">
              <Loader2 size={22} className="gg-spin" aria-hidden="true" />
              <span>The Archmage is reviewing your spells...</span>
            </div>
          ) : (
            <>
              <div className="gg-zone-coach-tags">
                <span className="gg-coach-tag is-strength">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Strength: {result.strengthTag}</span>
                </span>
                <span className="gg-coach-tag is-growth">
                  <TrendingUp size={14} aria-hidden="true" />
                  <span>Next Level: {result.growthTag}</span>
                </span>
              </div>

              <div className="gg-zone-coach-cards">
                <section className="gg-coach-note-box is-praise">
                  <h3 className="gg-coach-note-heading">What You Did Well</h3>
                  <p className="gg-coach-note-body">{result.praise}</p>
                </section>

                <section className="gg-coach-note-box is-tip">
                  <h3 className="gg-coach-note-heading">How to Level Up</h3>
                  <p className="gg-coach-note-body">{result.nextTip}</p>
                </section>
              </div>
            </>
          )}

          <footer className="gg-chronicle-footer">
            <span className="gg-chronicle-controls">
              {payload.casts.length}{" "}
              {payload.casts.length === 1 ? "spell" : "spells"} reviewed
            </span>
            <button
              type="button"
              className="gg-wax-seal-cta"
              onClick={handleClose}
            >
              <span>Continue Adventure</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
