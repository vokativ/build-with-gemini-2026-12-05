import { Sparkles, BookOpen, Shield, Compass, CheckCircle2 } from "lucide-react";

export type CaptionTone = "neutral" | "crit" | "solid" | "miscast";

export interface CaptionToastProps {
  visible: boolean;
  speaker?: string;
  text: string;
  tone?: CaptionTone;
}

function getSpeakerIcon(speaker: string) {
  const lower = speaker.toLowerCase();
  if (lower.includes("scout")) return <Compass size={13} aria-hidden="true" />;
  if (lower.includes("ward")) return <Shield size={13} aria-hidden="true" />;
  if (lower.includes("critic")) return <CheckCircle2 size={13} aria-hidden="true" />;
  if (lower.includes("archmage") || lower.includes("mentor")) {
    return <BookOpen size={13} aria-hidden="true" />;
  }
  return <Sparkles size={13} aria-hidden="true" />;
}

export function CaptionToast({
  visible,
  speaker = "Archmage",
  text,
  tone = "neutral",
}: CaptionToastProps) {
  if (!visible || !text.trim()) return null;

  const toneClass =
    tone === "crit"
      ? "tone-crit"
      : tone === "solid"
        ? "tone-solid"
        : tone === "miscast"
          ? "tone-miscast"
          : "";

  return (
    <div
      className={`gg-caption-toast ${toneClass}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="gg-caption-speaker">
        {getSpeakerIcon(speaker)}
        <span>{speaker}</span>
      </span>
      <span className="gg-caption-text">{text}</span>
    </div>
  );
}
