# Genie Grimoire — Playtest #1 Feedback & V2 Iteration Notes

> Captured after playing the V1 desktop MVP (`http://localhost:8080`). Use this document as the starting brief for the V2 iteration session.

---

## 1. What Worked Well
- Core movement, 3-zone flow, and real-time reaction loop feel promising as a foundation.
- The Swarm Resonance concept (Scout, Ward, Critic cooperating on screen) and Hydra boss mechanic are fun and readable.

---

## 2. Priority Improvements for V2

### A. Voice Input Reliability (First-Word Clipping)
- **Issue:** When holding `Space` to cast, the **first word** is frequently clipped/dropped before Web Speech API finishes spinning up.
- **V2 Fix:**
  - Keep SpeechRecognition warm (or add a toggle-to-listen / continuous mic mode with instant visual "Listening" pulse) so the first syllable is never lost.
  - Provide a clear `0ms` audio/visual ready cue the instant the mic is hot.

### B. De-Clutter the HUD & Separate Learn vs. Combat Views
- **Issue:** The bottom casting bar, Quick-Cast chips, caption box, and top badges currently cover too much of the Canvas playfield.
- **V2 Fix:**
  - Shrink/collapse the HUD during active combat so the playable arena owns ~80%+ of the viewport.
  - Separate **Learn/Training** panels from **Combat** HUD (show chips/scaffolding in Training, hide or minimize them into a sleek compact bar in Combat).
  - Fix V1 visual bugs: `Lv.1` badge overlapping the Zone 1 Tutorial Hint box, and raw underscore (`mirage_heads`) in Quick-Cast chips.

### C. Single-Screen Summoning Shrine (Zero Scroll)
- **Issue:** The Summoning Shrine modal currently requires vertical scrolling to see both the Starter Squads and the 3 Familiar configs, breaking flow.
- **V2 Fix:** Redesign as a **single-viewport desktop console** (compact 1-row squad selector + side-by-side 3-Familiar cards that fit cleanly at `1280×720` with no scrollbar).

### D. Arcade-Style Feedback & Combo Splashes
- **Issue:** Lighting up the 4 Rune pills at the bottom feels too subtle/static compared to a real video game.
- **V2 Fix:** Add **Japanese arcade-style visual juice** directly on the playfield — bold kinetic combo splashes (`"GOAL LOCKED!"`, `"4/4 CLARITY CHAIN!"`, `"3x COMBO!"`), screen-edge flashes/streaks, and snappy hit feedback when habits trigger in real time.

### E. Richer Audio, Adaptive Soundtrack & Teacher Voice Hints
- **Issue:** Current synth SFX are very minimal and there is no background music.
- **V2 Fix:**
  - Add an **adaptive background soundtrack** (light, curious exploration theme in Tutorial/Courtyard; energetic, heroic theme in the Hydra Boss Arena — muteable in 1 click).
  - Upgrade combat & UI SFX for punchier, more satisfying game feel.
  - Add **Archmage teacher reminders** during boss fights / tricky moments — both concise on-screen cues and optional **spoken voice hints** (e.g., Web Speech `speechSynthesis` or Gemini TTS) so players get live coaching mid-battle.

### F. Less English Text, More Visual Clarity
- **Issue:** Too much dense English copy on cards, chips, and captions — hard for younger learners or non-native English speakers.
- **V2 Fix:** Cut text volume by ~50%. Lean on short 2–4 word action labels, bold icons, and visual cause-and-effect rather than paragraphs.

### G. Visual Art Direction Upgrade (Less Childish)
- **Issue:** Current geometric Canvas sprites feel overly childish.
- **V2 Fix:** Level up the art direction to a sharper, more stylish **teen-to-adult indie RPG aesthetic** (e.g., crisp stylized pixel art or layered illustrated vector/chibi-tactical sprites with richer lighting, floor tiles, and spell shaders) while staying welcoming and non-scary for broad audiences.

### H. Deeper Story & Structured Training Progression
- **Issue:** Needs a stronger narrative arc and clearer step-by-step skill training before throwing players into real encounters.
- **V2 Fix:** Build out a clearer story wrapper and structured training beats (Practice → Guided Encounter → Free Combat → Boss Test) so players genuinely internalize prompting, guardrails, and swarm orchestration.
