import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Compass,
  Shield,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Zap,
  Check,
  Sliders,
} from "lucide-react";
import { DEFAULT_ENCOUNTER, PRESET_FAMILIAR_CONFIGS } from "../shared/constants.js";
import type {
  CastEngine,
  CastResponse,
  EncounterContext,
  FamiliarEvalResponse,
  FamiliarId,
  FamiliarSwarmConfig,
  HabitKey,
  HealthResponse,
} from "../shared/types";
import { GameEngine } from "./game/engine";
import type { HudSnapshot, VictorySummary, ZoneId } from "./game/types";
import { useSettings } from "./hooks/useSettings";
import { useVoiceCaster } from "./hooks/useVoiceCaster";
import { HudTopBar } from "./components/HudTopBar";
import { SpellCastBar } from "./components/SpellCastBar";
import { CaptionToast, type CaptionTone } from "./components/CaptionToast";
import { ShrineModal } from "./components/ShrineModal";
import { SettingsModal } from "./components/SettingsModal";
import { VictoryModal } from "./components/VictoryModal";
import { StoryOnboardingModal } from "./components/StoryOnboardingModal";

const INITIAL_FAMILIAR_CONFIG =
  PRESET_FAMILIAR_CONFIGS.storybook_starter as FamiliarSwarmConfig;

const FAMILIAR_META_UI: Record<
  FamiliarId,
  { shape: string; color: string; short: string; icon: React.ReactNode }
> = {
  scout_sprite: {
    shape: "●",
    color: "#38BDF8",
    short: "Scout",
    icon: <Compass size={14} color="#38BDF8" aria-hidden="true" />,
  },
  ward_golem: {
    shape: "⬡",
    color: "#F472B6",
    short: "Ward",
    icon: <Shield size={14} color="#F472B6" aria-hidden="true" />,
  },
  critic_wisp: {
    shape: "▲",
    color: "#34D399",
    short: "Critic",
    icon: <CheckCircle2 size={14} color="#34D399" aria-hidden="true" />,
  },
};

const DOJO_HELPERS: FamiliarId[] = ["scout_sprite", "ward_golem", "critic_wisp"];

function mapCaptionTone(
  tone?: "info" | "crit" | "solid" | "miscast" | "swarm"
): CaptionTone {
  if (tone === "crit" || tone === "swarm") return "crit";
  if (tone === "solid") return "solid";
  if (tone === "miscast") return "miscast";
  return "neutral";
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const {
    settings,
    byokApiKey,
    updateSetting,
    toggleSetting,
    setByokApiKey,
    clearByokApiKey,
  } = useSettings();

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [storyIntroOpen, setStoryIntroOpen] = useState(true);
  const [storyChapter, setStoryChapter] = useState<1 | 2>(1);
  const [dojoIntroSeen, setDojoIntroSeen] = useState(false);
  const [shrineOpen, setShrineOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [victorySummary, setVictorySummary] = useState<VictorySummary | null>(null);
  const [familiarConfig, setFamiliarConfig] = useState<FamiliarSwarmConfig>(
    INITIAL_FAMILIAR_CONFIG
  );

  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [lastEngineUsed, setLastEngineUsed] = useState<CastEngine>("simulator");
  const [toastOverride, setToastOverride] = useState<{
    speaker: string;
    text: string;
    tone: CaptionTone;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showTransientToast = useCallback(
    (speaker: string, text: string, tone: CaptionTone = "neutral") => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToastOverride({ speaker, text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToastOverride(null);
      }, 4200);
    },
    []
  );

  // Discover backend health & server API key availability
  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: HealthResponse | null) => {
        if (!active || !data) return;
        setServerKeyConfigured(Boolean(data.serverKeyConfigured));
        setLastEngineUsed(
          data.defaultMode === "live" ? "gemini-decision-1" : "simulator"
        );
      })
      .catch(() => {
        // Offline / Vite-only fallback stays in Simulator Mode
      });
    return () => {
      active = false;
    };
  }, []);

  // Mount 60fps Canvas GameEngine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      onHudUpdate: (snapshot: HudSnapshot) => {
        setHud(snapshot);
      },
      onOpenShrine: () => {
        setFamiliarConfig(engine.getFamiliarConfig());
        setShrineOpen(true);
      },
      onVictory: (summary: VictorySummary) => {
        setVictorySummary(summary);
      },
      onTriggerStoryIntro: () => {
        setStoryChapter(1);
        setStoryIntroOpen(true);
      },
    });

    engineRef.current = engine;
    engine.setClassroomSettings({
      classroomSilentMode: settings.classroomSilentMode,
      reducedMotion: settings.reducedMotion,
      muted: settings.muteSfx,
      musicEnabled: settings.musicEnabled,
      voiceCoachEnabled: settings.voiceCoachEnabled,
      captionsAlwaysOn: settings.captionsAlwaysOn,
    });
    engine.start();
    const initialSnap = engine.getSnapshot();
    setHud(initialSnap);

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Mount once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push classroom/audio settings into engine whenever toggled
  useEffect(() => {
    engineRef.current?.setClassroomSettings({
      classroomSilentMode: settings.classroomSilentMode,
      reducedMotion: settings.reducedMotion,
      muted: settings.muteSfx,
      musicEnabled: settings.musicEnabled,
      voiceCoachEnabled: settings.voiceCoachEnabled,
      captionsAlwaysOn: settings.captionsAlwaysOn,
    });
  }, [
    settings.classroomSilentMode,
    settings.reducedMotion,
    settings.muteSfx,
    settings.musicEnabled,
    settings.voiceCoachEnabled,
    settings.captionsAlwaysOn,
  ]);

  // Pause/slow engine cleanly when modals open
  useEffect(() => {
    engineRef.current?.setShrineOpen(shrineOpen);
  }, [shrineOpen]);

  useEffect(() => {
    engineRef.current?.setPaused(settingsOpen || storyIntroOpen);
  }, [settingsOpen, storyIntroOpen]);

  const activeEncounter: EncounterContext =
    hud?.encounter ?? (DEFAULT_ENCOUNTER as EncounterContext);
  const anyModalOpen =
    storyIntroOpen || shrineOpen || settingsOpen || Boolean(victorySummary);

  const handleCastResult = useCallback(
    (response: CastResponse, transcript: string) => {
      setLastEngineUsed(response.engine);
      engineRef.current?.applyCastResult(response, transcript);
    },
    []
  );

  const handleFocusChange = useCallback((active: boolean) => {
    engineRef.current?.setArcaneFocus(active);
  }, []);

  const handleFocusActivity = useCallback(() => {
    engineRef.current?.notifyFocusActivity();
  }, []);

  const handleMicHot = useCallback(() => {
    engineRef.current?.playMicReadyCue();
  }, []);

  const handleFallbackNotice = useCallback(
    (message: string) => {
      showTransientToast("Grimoire", message, "miscast");
    },
    [showTransientToast]
  );

  const voice = useVoiceCaster({
    encounter: activeEncounter,
    byokApiKey,
    castMode: settings.castMode,
    enableAiTips: settings.enableAiTips,
    classroomSilentMode: settings.classroomSilentMode,
    disabled: anyModalOpen,
    onFocusChange: handleFocusChange,
    onFocusActivity: handleFocusActivity,
    onMicHot: handleMicHot,
    onCastResult: handleCastResult,
    onFallbackNotice: handleFallbackNotice,
  });

  // Cancel any Archmage TTS voice coach immediately when player opens mic
  useEffect(() => {
    if (voice.isListening) {
      engineRef.current?.cancelVoiceCoach();
    }
  }, [voice.isListening]);

  // Pass currently lit runes into engine wand-tip glow while focusing
  const litHabits = useMemo(() => {
    return (Object.keys(voice.localAnalysis.habits) as HabitKey[]).filter(
      (k) => voice.localAnalysis.habits[k]?.passed
    );
  }, [voice.localAnalysis.habits]);

  useEffect(() => {
    if (voice.isListening || voice.isTypingFocused) {
      engineRef.current?.setArcaneFocus(true, litHabits);
    }
  }, [voice.isListening, voice.isTypingFocused, litHabits]);

  const effectiveEngineMode: "live" | "simulator" = useMemo(() => {
    if (settings.castMode === "simulator") return "simulator";
    if (settings.castMode === "live") {
      return byokApiKey || serverKeyConfigured ? "live" : "simulator";
    }
    if (byokApiKey || serverKeyConfigured || lastEngineUsed === "gemini-decision-1") {
      return "live";
    }
    return "simulator";
  }, [settings.castMode, byokApiKey, serverKeyConfigured, lastEngineUsed]);

  const handleJumpZone = useCallback((zoneId: ZoneId) => {
    engineRef.current?.jumpToZone(zoneId);
  }, []);

  const handleOpenShrine = useCallback(() => {
    if (engineRef.current) {
      setFamiliarConfig(engineRef.current.getFamiliarConfig());
    }
    setShrineOpen(true);
  }, []);

  const handleApplyShrine = useCallback(
    (nextConfig: FamiliarSwarmConfig, evalResult: FamiliarEvalResponse) => {
      setFamiliarConfig(nextConfig);
      engineRef.current?.updateFamiliarConfig(nextConfig, evalResult);
      showTransientToast(
        "Shrine",
        evalResult.coachTip,
        evalResult.swarmResonanceReady ? "crit" : "solid"
      );
    },
    [showTransientToast]
  );

  const handleCompleteStoryIntro = useCallback(() => {
    voice.stopLevelMeter();
    engineRef.current?.cancelVoiceCoach();
    setStoryIntroOpen(false);
    if (storyChapter === 1) {
      engineRef.current?.completeStoryIntro();
    }
  }, [voice, storyChapter]);

  const handleEnableMicFromIntro = useCallback(() => {
    engineRef.current?.cancelVoiceCoach();
    void voice.requestAndWarmMic(true);
  }, [voice]);

  const handlePlaySilentFromIntro = useCallback(() => {
    toggleSetting("classroomSilentMode");
    voice.stopLevelMeter();
  }, [toggleSetting, voice]);

  const handleSpeakStoryNarration = useCallback((narrationText: string) => {
    (
      engineRef.current as unknown as {
        speakArchmageLine?: (text: string) => void;
      } | null
    )?.speakArchmageLine?.(narrationText);
  }, []);

  const handleToggleVoiceCoachFromScroll = useCallback(() => {
    if (settings.voiceCoachEnabled) {
      engineRef.current?.cancelVoiceCoach();
    }
    toggleSetting("voiceCoachEnabled");
  }, [settings.voiceCoachEnabled, toggleSetting]);

  const handlePlayAgain = useCallback(() => {
    setVictorySummary(null);
    setDojoIntroSeen(false);
    engineRef.current?.resetGame(false);
  }, []);

  const handleContinueSandbox = useCallback(() => {
    setVictorySummary(null);
    engineRef.current?.resetGame(true);
  }, []);

  const zoneId: ZoneId = hud?.zoneId ?? 1;

  // Open Chapter 2 Chronicle automatically the first time the player enters Zone 2 (Familiar Dojo)
  useEffect(() => {
    if (zoneId === 2 && !dojoIntroSeen) {
      setDojoIntroSeen(true);
      setStoryChapter(2);
      setStoryIntroOpen(true);
    }
  }, [zoneId, dojoIntroSeen]);

  const isCastExpanded =
    voice.isListening ||
    voice.isTypingFocused ||
    voice.transcript.trim().length > 0;

  const activeCaption = toastOverride
    ? toastOverride
    : hud?.caption
      ? {
          speaker: hud.caption.speaker,
          text: hud.caption.text,
          tone: mapCaptionTone(hud.caption.tone),
        }
      : {
          speaker: "Archmage",
          text: "Tap/Hold [SPACE] to speak or [ENTER] to type.",
          tone: "neutral" as CaptionTone,
        };

  const dojoTrained = hud?.dojo?.trained ?? hud?.dojoTrained;
  const showDojoCard =
    !anyModalOpen &&
    !hud?.tutorial?.active &&
    (Boolean(hud?.dojo?.active) || zoneId === 2);

  return (
    <div className="gg-app">
      {/* Full-bleed 60fps HTML5 2D Canvas */}
      <canvas
        ref={canvasRef}
        className="gg-canvas"
        aria-label="Genie Grimoire magical arena canvas"
      />

      {/* Arcane Focus Edge Vignette */}
      <div
        className={`gg-focus-vignette ${
          hud?.arcaneFocusActive || voice.isListening || voice.isTypingFocused
            ? "is-active"
            : ""
        }`}
        aria-hidden="true"
      />

      {/* Single-Row 40px Top HUD Bar */}
      <HudTopBar
        resolve={hud?.resolve ?? 5}
        maxResolve={hud?.maxResolve ?? 5}
        mana={hud?.mana ?? 100}
        maxMana={hud?.maxMana ?? 100}
        level={hud?.level ?? 1}
        xp={hud?.xp ?? 0}
        xpToNext={hud?.xpToNextLevel ?? 100}
        zoneId={zoneId}
        boss={
          hud?.boss?.active
            ? {
                name: hud.boss.name,
                resolve: hud.boss.resolve,
                maxResolve: hud.boss.maxResolve,
                crownsRemaining: hud.boss.crownsRemaining,
                maxCrowns: hud.boss.totalCrowns,
                tamed: hud.boss.tamed,
                activeWeakness: hud.boss.activeWeakness,
              }
            : null
        }
        engineMode={effectiveEngineMode}
        muted={settings.muteSfx}
        musicEnabled={settings.musicEnabled}
        onJumpZone={handleJumpZone}
        onToggleMusic={() => toggleSetting("musicEnabled")}
        onToggleMute={() => toggleSetting("muteSfx")}
        onOpenStoryGuide={() => {
          setStoryChapter(zoneId === 2 ? 2 : 1);
          setStoryIntroOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Compact Z1 Training Objective Card (top: 62px; left: 14px) */}
      {hud?.tutorial?.active && !anyModalOpen && (
        <aside className="gg-panel gg-objective-card" aria-label="Trial Objective">
          <div className="gg-objective-head">
            <BookOpen size={14} aria-hidden="true" />
            <span>{hud.tutorial.title}</span>
          </div>
          <p className="gg-objective-text">{hud.tutorial.instruction}</p>
          <div className="gg-objective-actions">
            {zoneId === 1 && hud.tutorial.step === 1 && (
              <button
                type="button"
                className="gg-quick-chip chip-goal"
                onClick={() => engineRef.current?.triggerHookSparkStrike()}
              >
                <Zap size={13} aria-hidden="true" />
                <span>Strike Spark</span>
              </button>
            )}
            {hud.tutorial.suggestedPrompt && (
              <button
                type="button"
                className="gg-quick-chip chip-context"
                onClick={() => {
                  voice.setTranscript(hud.tutorial.suggestedPrompt || "");
                  voice.focusTextInput();
                }}
              >
                <Sparkles size={12} aria-hidden="true" />
                <span>&ldquo;{hud.tutorial.suggestedPrompt}&rdquo;</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Compact Z2 Dojo Objective Card (top: 62px; left: 14px) */}
      {showDojoCard && (
        <aside className="gg-panel gg-objective-card is-dojo" aria-label="Dojo Training">
          <div className="gg-objective-head">
            <Sparkles size={14} aria-hidden="true" />
            <span>Dojo: Coach 3 Helpers</span>
          </div>
          <div className="gg-dojo-checks">
            {DOJO_HELPERS.map((fid) => {
              const meta = FAMILIAR_META_UI[fid];
              const trained = Boolean(dojoTrained?.[fid]);
              return (
                <span
                  key={fid}
                  className={`gg-dojo-check ${trained ? "is-done" : ""}`}
                  style={{ borderColor: trained ? "#34D399" : `${meta.color}66` }}
                >
                  <span style={{ color: meta.color }}>{meta.shape}</span>
                  <span>{meta.short}</span>
                  {trained && <Check size={12} color="#34D399" aria-hidden="true" />}
                </span>
              );
            })}
          </div>
          <div className="gg-objective-actions">
            <button
              type="button"
              className="gg-quick-chip chip-verification"
              onClick={handleOpenShrine}
            >
              <Sliders size={12} aria-hidden="true" />
              <span>Open Shrine</span>
            </button>
          </div>
        </aside>
      )}

      {/* Interact Prompt Pill — dynamically offset below Boss bar */}
      {hud?.interactPrompt && !anyModalOpen && (
        <button
          type="button"
          className="gg-interact-prompt"
          style={{ top: hud?.boss?.active ? 116 : 62 }}
          onClick={() => engineRef.current?.triggerInteract()}
        >
          <kbd className="gg-kbd">E</kbd>
          <span>{hud.interactPrompt.label}</span>
        </button>
      )}

      {/* Bottom-Left Familiar Dock: hidden when compact so the arena stays wide open */}
      {hud && hud.familiars.length > 0 && isCastExpanded && zoneId <= 2 && (
        <div className="gg-familiar-dock" aria-label="Familiar Squad Status">
          {hud.familiars.map((fam) => {
            const meta = FAMILIAR_META_UI[fam.id];
            const isMisbehaving = fam.state === "MISBEHAVING";
            return (
              <button
                key={fam.id}
                type="button"
                className={`gg-familiar-chip ${!fam.unlocked ? "is-locked" : ""} ${
                  isMisbehaving ? "is-misbehaving" : ""
                }`}
                onClick={handleOpenShrine}
                title={`${fam.name}: ${fam.statusText} (Click for Shrine)`}
              >
                <span style={{ color: meta.color }}>{meta.shape}</span>
                {meta.icon}
                <span>{meta.short}</span>
                <span className="gg-familiar-state">
                  {fam.unlocked ? fam.statusText : "Locked"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Stack: Caption Toast + Adaptive Spell Cast Bar */}
      <div className={`gg-bottom-stack ${isCastExpanded ? "" : "is-compact"}`}>
        <CaptionToast
          visible={settings.captionsAlwaysOn}
          speaker={activeCaption.speaker}
          text={activeCaption.text}
          tone={activeCaption.tone}
        />

        <SpellCastBar
          inputRef={voice.inputRef}
          transcript={voice.transcript}
          onTranscriptChange={voice.setTranscript}
          zoneId={zoneId}
          isListening={voice.isListening}
          isMicHot={voice.isMicHot}
          listeningMode={voice.listeningMode}
          focusBudgetPct={hud?.focusBudgetPct ?? 100}
          isTypingFocused={voice.isTypingFocused}
          onTypingFocusChange={voice.setIsTypingFocused}
          isSubmitting={voice.isSubmitting}
          speechSupported={voice.speechSupported}
          micStatusMessage={voice.micStatusMessage}
          localAnalysis={voice.localAnalysis}
          shakingHabits={voice.shakingHabits}
          encounter={activeEncounter}
          familiars={hud?.familiars ?? []}
          showQuickCastChips={settings.showQuickCastChips}
          classroomSilentMode={settings.classroomSilentMode}
          onToggleMic={voice.toggleMicButton}
          onFocusType={voice.focusTextInput}
          onOpenShrine={handleOpenShrine}
          onAppendChip={voice.appendChip}
          onSubmit={() => {
            void voice.submitCast(voice.transcript, "text");
            voice.blurTextInput();
          }}
        />
      </div>

      {/* Medieval Illuminated-Manuscript Chronicle Scroll (Chapter 1 & Chapter 2) */}
      <StoryOnboardingModal
        open={storyIntroOpen}
        chapter={storyChapter}
        micPermission={voice.micPermission}
        micLevel={voice.micLevel}
        speechSupported={voice.speechSupported}
        classroomSilentMode={settings.classroomSilentMode}
        voiceCoachEnabled={settings.voiceCoachEnabled}
        onEnableMic={handleEnableMicFromIntro}
        onPlaySilent={handlePlaySilentFromIntro}
        onSpeakNarration={handleSpeakStoryNarration}
        onToggleVoiceCoach={handleToggleVoiceCoachFromScroll}
        onComplete={handleCompleteStoryIntro}
      />

      {/* Single-Screen Summoning Shrine Console */}
      <ShrineModal
        open={shrineOpen}
        onClose={() => setShrineOpen(false)}
        config={familiarConfig}
        byokApiKey={byokApiKey}
        castMode={settings.castMode}
        onApplyConfig={handleApplyShrine}
      />

      {/* Settings & BYOK Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        byokApiKey={byokApiKey}
        serverKeyConfigured={serverKeyConfigured}
        onToggleSetting={toggleSetting}
        onUpdateCastMode={(mode) => updateSetting("castMode", mode)}
        onSaveByokKey={setByokApiKey}
        onClearByokKey={clearByokApiKey}
      />

      {/* Victory & 4-Habit Mastery Modal */}
      <VictoryModal
        open={Boolean(victorySummary)}
        onPlayAgain={handlePlayAgain}
        onContinueSandbox={handleContinueSandbox}
        level={hud?.level ?? 3}
        totalXp={victorySummary?.totalXp ?? hud?.xp ?? 0}
        criticalCasts={victorySummary?.criticalCasts ?? 0}
        totalCasts={victorySummary?.totalCasts ?? 0}
        habits={{
          clear_goal: Math.round(
            (victorySummary?.habitMastery.clear_goal.avgScore ?? 0.85) * 100
          ),
          context_pointing: Math.round(
            (victorySummary?.habitMastery.context_pointing.avgScore ?? 0.85) * 100
          ),
          constraints_guardrails: Math.round(
            (victorySummary?.habitMastery.constraints_guardrails.avgScore ?? 0.85) * 100
          ),
          verification: Math.round(
            (victorySummary?.habitMastery.verification.avgScore ?? 0.85) * 100
          ),
        }}
      />
    </div>
  );
}
