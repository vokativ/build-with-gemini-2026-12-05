# Genie Grimoire — Market Benchmark, Gameplay Spec & Controls

> **Scope:** Build-ready gameplay design for a 1-day playable vertical slice of **Genie Grimoire**, a cozy Diablo-lite top-down 2D browser action-RPG teaching 4 real AI habits (**Clear Goal**, **Context Pointing**, **Constraints/Guardrails**, **Verification**) and **Agent-Swarm orchestration** via keyboard movement and Duolingo-style voice/text spellcasting.
> **Audience:** Broad all-ages — welcoming, non-scary, and classroom-ready for primary/upper-school teachers and students, while mechanically snappy and clever for adults.

---

## 1. Benchmark: Prompt/AI Games & 2D Action-RPGs

### Reference Breakdown

| Reference | Genre / Format | What Works Well (Steal This) | Pitfalls to Avoid |
| :--- | :--- | :--- | :--- |
| **Gandalf (Lakera)** | Prompt-injection puzzle | Progressive disclosure (1 new defense/concept per level); strong wizard persona turns prompt debugging into playful outsmarting; "breaking things to learn" lowers intimidation. | Pure text-box chat UI feels like a form, not a game; no spatial movement or kinetic reward. |
| **Coddy** | Gamified coding/AI app | Bite-sized 60-second loops; instant streak/XP feedback; zero-install browser onboarding. | Multiple-choice/fill-in-the-blank feel ("quiz fatigue"); disconnected from real-time action. |
| **Cotera Learn** | Interactive AI agent sandbox | Visualizes *how* an AI interprets ambiguous vs. clear instructions in real time; direct cause-and-effect between prompt wording and agent behavior. | Abstract/corporate aesthetic; lacks playful narrative hooks for younger learners. |
| **Google Say What You See** | Visual prompting game | Teaches **Context Pointing** naturally (describe what is actually on screen); instant visual similarity scoring; approachable for classrooms and mixed ages. | Static turn-based loop; no sense of agency, positioning, or progression. |
| **Duolingo Voice Lessons** | Speaking exercises / PTT | **Push-to-Talk (PTT)** gives beginners a "thinking pause" and prevents premature VAD cutoffs; live waveform + word-level highlight feedback; one-tap **"Can't speak right now" text fallback** solves classroom/public embarrassment. | Rigid pass/fail grading frustrates accents/noise; 1.5–2s dead silence after speaking breaks flow if unmasked. |
| **Diablo-lite ARPGs** | Top-down action-RPG | Snappy 8-way kiting, telegraphed enemy attacks, punchy hit-stop + projectiles, shrine power spikes. | Grimdark gore/horror themes alienate schools; complex stat spreadsheets slow down 5-minute sessions. |
| **Vampire Survivors** | Top-down auto-battler | Orbiting companions/weapons (direct blueprint for **AI Familiars**); readable screen states; effortless moment-to-moment flow without heavy menus. | Zero player agency over *how* companions behave; passive gameplay alone wouldn't teach prompting. |

### Concrete Design Rules: "Real Game First, Not a Quiz"

- **DO** make every prompt produce an **immediate spatial/physical consequence** on the 2D Canvas (projectiles, shields, beams, goofy imp spawns, enemy stuns) — never just a green checkmark or text grade.
- **DO** mask backend evaluation latency with **Tier 1 (0ms) client juice**: live transcript, real-time 4-Rune chip glow as keywords are spoken/typed, and a brief 200ms spell charge-up animation.
- **DO** use **Arcane Focus slow-mo** (0.2x game speed) during voice/text casting so action stays kinetic without punishing kids or thinkers who pause mid-sentence.
- **DO** make failure **funny and informative, never punishing**: a bad prompt spawns a goofy, harmless Ambiguity Imp or confetti backfire + a 1-line coach nudge, awarding +5 "Experiment XP."
- **DO** support **100% Silent Classroom Mode** (Enter to type + optional clickable starter rune chips for younger students) with zero loss of gameplay depth.
- **DON'T** show walls of text, modal tutorials, or dry AI jargon ("system prompt", "temperature", "hallucination rate") without immediately demonstrating it visually in-world.
- **DON'T** use grimdark visuals, blood, gore, or harsh Game Over screens. Enemies are **tamed / banished / poofed into sparkles**, and losing all hearts gently resets the current wave with a helpful Archmage tip.

---

## 2. Three-Zone Vertical Slice Specification

All three zones live in a connected top-down 2D Canvas map (Cozy Twilight Observatory → Enchanted Courtyard → Hydra Clearing), separated by glowing Rune Archways that unlock sequentially. A compact top-bar **Zone Jump** (for teachers/demos) allows skipping directly to any zone. Target playthrough: **5–8 minutes**.

### Zone 1: Apprentice's Trial (Playable Level 1 Tutorial)
**Goal:** Teach movement, voice/text casting, the difference between vague vs. constrained prompts, and Familiar summoning in under 90 seconds — all inside live gameplay.

- **Entities:**
  - **Archmage Mentor** (stationary friendly NPC with short 1-line speech bubbles, max 12 words per line).
  - **Training Dummy** (harmless straw-and-starlight target with a glowing weak-spot bullseye; wobbles and puffs stars when hit).
  - **Mini-Pedestal** (unlocks the first Familiar).
- **4-Step Playable Sequence:**
  1. **Step Into the Circle (5–10s):** Glowing floor ring prompts `WASD / Arrows` movement. Stepping inside triggers Archmage's first bubble.
  2. **First Guided Cast (Duolingo-style, 20s):** Prompt scaffold appears above the cast bar with two highlighted target chips: `[Goal]` + `[Context]`. Player holds `Space` (or presses `Enter` to type) and casts at the Dummy (e.g., *"Shoot a frost bolt at the dummy's glowing bullseye"*). Live runes light up as words match; releasing `Space` fires a crisp bolt for a guaranteed feel-good hit.
  3. **Safe A/B Miscast vs. Guardrail Demo (30s):**
     - *Beat A (Vague Prompt):* Archmage says *"Now try a lazy spell — just say 'Do something!'"* Casting it triggers a **Miscast** (`<0.55`): the spell poofs into bubbles and spawns 1 tiny, goofy **Ambiguity Imp** chasing an imaginary butterfly.
     - *Beat B (Guardrail Fix):* Archmage says *"Too vague! Add a **Constraint** — banish the imp gently, no fire, 1 sentence."* Player casts with a guardrail -> **Critical Hit** (`>=0.85`), imp poofs into sparkles! Player directly experiences *why* constraints prevent chaos.
  4. **Summon Your First Familiar (15s):** Mini-Pedestal lights up. Pressing `E` summons the **Scout Sprite** (orbits the player, pings the Zone 2 Rune Archway, and unlocks the gate).

### Zone 2: Summoning Shrine & Courtyard Combat
**Goal:** Deliver real Diablo-lite kiting + casting action while introducing the **Summoning Shrine** to configure orbiting AI Familiars.

- **Layout:** Open cobblestone courtyard with 4 low garden pillars (line-of-sight cover for kiting) and a glowing **Summoning Shrine** in the center (standing inside its blue ring grants a brief safe aura).
- **Core Loop:**
  - **Shrine Interaction (`E`):** Opens the lightweight **Familiar Config Drawer** (slows/pauses combat while open). Unlocks **Ward Golem** (Constraints/Shielding) and **Critic Wisp** (Verification/Decoy-busting) alongside **Scout Sprite** (Context Pointing).
  - *Dual-Audience Config:* Primary-school/beginner players can pick **1-click Preset Runes** (e.g., *"Mark Weak Spots"*, *"Block Mischief Bolts"*, *"Flag Fake Imps"*); upper-school/adult players can edit short freeform behavioral rules.
  - **Wave 1 — Ambiguity Imps (45s):** 4 goofy Ambiguity Imps hop around lobbing slow, telegraphed purple mud-bubbles. Player kites with `WASD`, uses `Space`/`Enter` Arcane Focus to cast targeted spells, while Scout Sprite paints target reticles and Ward Golem intercepts stray bubbles.
  - **Wave 2 — Mirage Mix-Up (45s):** 3 Imps + 2 shimmering **Mirage Decoys** (fake hallucinations that waste mana if attacked directly). **Critic Wisp** scans and tags decoys with a `?` bubble so the player only casts at real targets (or casts a **Verification** spell like *"Verify which imp casts a shadow before zapping it"*). Clearing Wave 2 unlocks the Boss Gate.

### Zone 3: Boss Arena — "The Hallucination Hydra"
**Goal:** Climax combining active movement/kiting, 4-Habit spellcasting, and full 3-Familiar **Swarm Coordination**.

- **Boss Tone & Silhouette:** A whimsical, cartoon-storybook 3-headed pastel dragon-hydra (never scary). Each head embodies a classic AI failure mode:
  1. **Vague Head** (wears a question-mark crown; puffs foggy confusion rings).
  2. **Tall-Tale Head** (wears tiny spectacles; spawns shimmering mirage clones).
  3. **Runaway Head** (wears a megaphone; charges a wide, over-explaining "Wall-of-Text Beam").
- **3-Phase Encounter (~2–3 minutes, 300 Boss HP):**
  - **Phase 1 — Spot the Truth (300 → 200 HP):** Tall-Tale Head spawns 2 goofy mirage heads. **Scout Sprite** + **Critic Wisp** orbit and highlight the real head. Player kites slow confetti-puddles and lands Goal + Context + Verification casts (`>=0.55` damages real head; hitting a mirage triggers a funny rubber-duck squeak).
  - **Phase 2 — Hold the Guardrails (200 → 100 HP):** Runaway Head telegraphs a 2-second sweeping "Over-Explain Beam." A properly configured **Ward Golem** auto-raises a glowing barrier to absorb it; casting a **Constraint** spell (e.g., *"Silence the megaphone head using only ice, max 5 words"*) interrupts and stuns the Hydra for bonus damage.
  - **Phase 3 — Swarm Synergy Finale (100 → 0 HP):** All 3 heads wobble in sync. When all 3 Familiars are active and un-glitched, a **Swarm Link** golden triangle lights up between them (`Scout marks → Ward shields → Critic verifies`), boosting player spell power by +50%. Landing one strong 4-Rune cast (or two Solid casts) **tames** the Hydra — it shrinks into a happy, cheering pocket-dragon!
- **Victory Summary:** Shows a 4-Habit Mastery radar/bars (Goal, Context, Constraints, Verification), Rank earned, total XP, and quick buttons: **Play Again**, **Free-Cast Sandbox**, or **Classroom Summary**.

---

## 3. Exact Controls, Casting Resolution & Progression Loop

### Keyboard, Voice & Accessibility Controls

| Input | Action | Behavior & Feel |
| :--- | :--- | :--- |
| `W A S D` or `Arrow Keys` | **Move / Kite** | Crisp 8-directional movement (220 px/s) with gentle acceleration and collision slide around pillars. |
| `Hold Space` | **Arcane Focus (Voice Cast)** | Time slows to **0.2x**; soft vignette + pulsing mic ring appear; Web Speech API streams live transcript while 4 Rune chips light up in real time. **Release `Space`** to cast immediately. |
| `Enter` (or click Cast Bar) | **Silent / Text Cast Fallback** | Time slows to **0.15x** (or full pause in **Classroom Silent Mode**); focuses inline spell input box. Press `Enter` to cast, `Esc` to cancel. Works with mic disabled or muted. |
| `E` | **Interact** | Talks to Archmage Mentor, opens **Summoning Shrine** Familiar config drawer, or steps through unlocked Zone Archways. |
| `Shift` | **Arcane Hop (Dash)** | Short 110px burst with sparkle trail + 0.3s invulnerability frames (1.8s cooldown) for snappy ARPG kiting. |
| `1` / `2` / `3` | **Familiar Ping / Starter Chips** | Highlights/recalls Scout (1), Ward (2), or Critic (3). Inside Arcane Focus, optionally inserts a beginner Rune Hint chip for younger students. |
| `Esc` / `P` | **Pause & Settings** | Pauses Canvas; toggles **Classroom Silent Mode**, **Large Text**, **Sound/Captions**, and **Advanced Settings (BYOK Gemini API Key)**. |

### Spell Outcome Mapping (Aligned with `/api/cast` Decisions Tiers)

| Score Band | RPG Outcome | Visual & Audio Feedback (Works Muted) | Gameplay & Learning Effect |
| :--- | :--- | :--- | :--- |
| **`>= 0.85`** | **Critical Cast** | 4-Rune burst, 80ms hit-stop, subtle camera nudge, golden `"CRITICAL!"` floating text, chime. | **2.0x damage**, refunds **25% Mana**, **+35 XP**, increments Combo Streak. |
| **`0.55 – 0.84`** | **Solid Cast** | Clean arcane projectile, blue/teal impact sparkles, `"SOLID!"` floating text. | **1.0x damage**, **+20 XP**, shows concise 1-line tip for the weakest rune (e.g., *"Tip: add a guardrail like 'no fire' for a Crit!"*). |
| **`< 0.55`** | **Goofy Miscast** | Confetti/bubble puff, harmless wobble, `"MISCAST!"` comic pop, spawns a tiny distraction Imp (capped at 2). | **0 damage**, **+5 Experiment XP** (never punitive), instant 1-line Archmage nudge showing which habit was missing. |

### XP, Mana, Health & Progression Loop

1. **Mana ("Focus Energy") — Teaches Conciseness:**
   - Max Mana: `100` | Passive regen: `+12/sec` (paused during Arcane Focus).
   - Base cast cost: `20 Mana`. Overly long/rambling prompts (>35 words) add a visible **"Wordy Drain" (+10 Mana)** badge, naturally encouraging crisp prompts. Critical Casts refund `+5 Mana`.
2. **Health ("Focus Hearts") — Classroom-Safe Stakes:**
   - Player starts with **5 Hearts**. Enemy hits deal 1 Heart, apply gentle knockback + `1.2s` invulnerability frames (flashing outline).
   - Reaching `0 Hearts` never wipes progress: Archmage casts a friendly **"Time Rewind"** bubble, restoring all 5 Hearts at the start of the current wave/phase with a tailored hint.
3. **4-Habit Mastery & Level Curve (Vertical Slice):**
   - Every cast awards XP both to **Overall Rank** and to the specific **AI Habit(s)** demonstrated (`Goal`, `Context`, `Constraints`, `Verification`), displayed as 4 subtle colored pips on the HUD.
   - **Level 1 (`0 XP`) — Apprentice:** Basic Voice/Text Casting (Zone 1 start).
   - **Level 2 (`100 XP`) — Rune Weaver:** Unlocks **Scout Sprite** + Zone 2 Courtyard Gate.
   - **Level 3 (`250 XP`) — Swarm Keeper:** Unlocks **Ward Golem**, **Critic Wisp** & **Swarm Synergy** triangle + Zone 3 Boss Gate.
   - **Level 4 (`450 XP`) — Grand Promptmancer:** Awarded upon taming the **Hallucination Hydra**, unlocking the Victory Mastery Card and Free-Cast Sandbox.
