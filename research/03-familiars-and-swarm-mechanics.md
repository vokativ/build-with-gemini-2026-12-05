# Familiars & Swarm Mechanics Specification — *Genie Grimoire*

> **Scope:** Build-ready design for the 3 orbiting AI Familiars, habit-to-behavior combat mapping, playful failure/hallucination states, Shrine configuration data model, and Zone 3 *Hallucination Hydra* Swarm synergy. Designed for HTML5 2D Canvas + React UI, welcoming for primary/upper-school classrooms and clever for adults.

---

## 1. The 3 Orbiting AI Familiars (2D Canvas Entities)

All Familiars physically orbit the Apprentice Wizard on the 2D Canvas using spring-damped following so they feel alive, readable from a classroom projector, and never clutter the player's hitbox.

### 1.1 Shared Canvas Movement & State Machine
- **Orbit Formation:** Spaced 120° apart at base radius `56px` around player center (`x, y`), gently bobbing (`±4px` sine wave, `2.2s` period).
- **Spring-Damped Follow:** `vel += (targetPos - pos) * 0.14; vel *= 0.78;` — smoothly trails WASD movement and snaps to action targets up to `leashRadius` (`180px` default) before zipping back.
- **Entity States:** `ORBIT` → `SEEK_TARGET` → `ACTING` → `SYNERGY_LINK` → `MISBEHAVING` (when a habit is missing) → `COOLDOWN`.
- **Accessibility / Sound-Off Cues:** Every action emits a 2–4 word floating badge (`"Weak spot!"`, `"Shield up!"`, `"Fake head!"`), a distinct geometric beam/aura, and a colorblind-safe icon shape (Diamond = Scout, Shield/Hex = Ward, Magnifier/Star = Critic).

### 1.2 Familiar Roster

| Familiar | Core AI Role | Primary Habit Focus | Visual Silhouette (Canvas) | Base Combat Action | Base Mana / Cooldown |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Scout Sprite** | Context Pointing & Weak-Spot Discovery | **Context Pointing** + **Clear Goal** | Nimble winged lantern-firefly with a glowing compass halo (Teal/Cyan `#2DD4BF`) | Darts toward nearest real threat, projects a dotted **Context Tether** beam, and stamps a spinning **Weak-Spot Reticle** (`+35%` spell damage, reveals hidden/real traits). | `4 MP` / `3.0s` |
| **Ward Golem** | Constraints, Safety Guardrails & Shielding | **Constraints / Guardrails** + **Clear Goal** | Plump floating pebble-construct with a warm rune-etched kite shield (Amber/Gold `#F59E0B`) | Interposes between player and incoming hazard, projecting a **120° Guardrail Arc** that absorbs/bounces projectiles into harmless sparkles and caps stray spell splash. | `5 MP` / `3.5s` |
| **Critic Wisp** | Verification Checks & Hallucination Busting | **Verification** + **Context Pointing** | Floating glowing quill-owl / monocle flame (Violet/Magenta `#C084FC`) | Fires a **Fact-Check Pulse** ring (`110px` radius) that tags real enemies with a green checkmark (`✓ Verified`) and pops decoys/hallucinations into harmless confetti (`✗ Hallucination!`). | `4 MP` / `3.2s` |

---

## 2. Habit-to-Behavior Combat Mapping

Each Familiar's live effectiveness is driven by how well its Shrine configuration (and the player's active cast) satisfies the **4 AI Habits** + **Swarm Coordination**. Scores (`0.0–1.0`) come from either the Gemini Decisions API or the deterministic local Simulator.

### 2.1 Strong Configuration Behaviors (`score >= 0.75`)

| Habit / System | On-Screen Combat Behavior | Visuals (Particles, Beams, Callouts) | Mana & Combat Efficiency |
| :--- | :--- | :--- | :--- |
| **1. Clear Goal** | Familiar locks onto the exact requested enemy class or objective (e.g., *"mark the shielded Imp"* instead of random targets). | Crisp solid lock-on reticle; crisp 1-word callout (`"Locked!"`, `"Guarding!"`). | **0% wasted casts**; cooldown reduced by `15%`. |
| **2. Context Pointing** | **Scout Sprite** reads live arena state (enemy element, terrain, distance) and paints a glowing **Context Tether** between the clue and the target. | Dotted cyan laser + floating clue tag (`"Weak to Frost"`, `"Real Head"`). | Boosts player spell hit probability (`+0.15` bonus) and damage (`+35%`). |
| **3. Constraints / Guardrails** | **Ward Golem** respects mana budget, range limits, and *"do not harm props/allies"* rules; blocks only real threats and stops firing below `20% MP`. | Warm hexagonal shield arc; deflected blobs turn into harmless bubbles (`"Blocked!"`). | **-30% Mana drain**; prevents accidental self-slow or mana burnout. |
| **4. Verification** | **Critic Wisp** runs a quick check *before* the player's big spell lands or before Scout locks on, popping fake illusions and confirming weak spots. | Expanding violet radar ring; `✓` stamps on real targets, `✗ POOF!` on decoys. | Converts potential miscasts into **Verified Crits (`1.5x`)**; refunds `3 MP` per popped decoy. |
| **5. Swarm Coordination** | Familiars pass **Swarm Pings** in strict order: `Scout (Context)` → `Critic (Verify)` → `Ward (Guard)` → `Player (Cast)`. No two Familiars duplicate work. | Glowing golden **Synapse Arcs** linking all 3 Familiars into a triangle around the player (`"SWARM SYNC!"`). | Unlocks **Triad Resonance** (`2.0x` boss stagger, `50%` mana refund on finisher). |

---

### 2.2 Playful Failure / Hallucination States (`score < 0.55`)

Failures are **funny, cartoon-safe, and immediately legible**—never punishingly dark or confusing. Whenever a Familiar enters `MISBEHAVING` (for `2.5s`), a gentle **1-line Coach Toast** appears at the bottom HUD explaining *why* and *how to fix it*.

| Missing Habit | Affected Familiar(s) | Funny On-Screen Failure State | Visual & Callout | 1-Line Coach Feedback |
| :--- | :--- | :--- | :--- | :--- |
| **Missing Clear Goal** | **Scout Sprite** (or all) | **Butterfly Distraction:** Scout forgets what to look for and happily chases imaginary glowing butterflies / arena teacups in circles. | Pink doodle-butterflies spawn; Scout loops with `"Ooh, shiny! 🦋"` | *"Scout had no clear goal—tell it exactly what target to mark!"* |
| **Missing Context Pointing** | **Scout Sprite** | **Wild Guessing:** Scout points its beam at empty floor tiles or random pebbles and stamps `"Weak spot?"` with a crooked question mark. | Flickering `?` reticle on empty grass; `"Maybe here?"` | *"Scout is guessing! Point it to a real clue (like color, shield, or aura)."* |
| **Missing Constraints / Guardrails** | **Ward Golem** | **Wrong-Way Shield & Over-Explaining:** Ward plants its shield facing *away* from the enemy—or puffs up a giant, slow speech bubble of lore that drains `8 MP` while projectiles bounce past. | Shield spins backwards (`"Wait—from behind?!"`) or massive `"Actually, in 1492..."` scroll drains blue MP sparks. | *"Add a guardrail: set a mana cap and tell Ward what direction or attack to block!"* |
| **Missing Verification** | **Critic Wisp** | **Gullible Stamp:** Critic rubber-stamps a goofy **Hallucination Decoy** with a huge fake `"100% REAL!"` badge, causing spells to boop harmlessly off cardboard cutouts with a squeaky-toy poof. | Green-turned-wobbly `✓?` stamp; decoy giggles and turns into confetti (`"Totally real! 🤡"`). | *"Turn on Verification so Critic double-checks illusions before you cast!"* |
| **Missing Swarm Coordination** | **All 3 Familiars** | **Too Many Cooks:** All 3 Familiars clump together in the middle, bonk heads with tiny stars, and talk over each other in overlapping bubbles (`"My turn!" "No, mine!"`), stalling for `2s`. | Three colliding rings + comic dust puff + `"Who goes first?!"` | *"Give each Familiar one distinct job and set a handoff order so they don't collide!"* |

---

## 3. Familiar Configuration Data Model (Summoning Shrine UI)

At the **Summoning Shrine** (Zone 2 & accessible before Zone 3), players configure their Familiars using two seamlessly interchangeable modes:
- **Guided / Kid Mode (Default):** 1-click **Preset Starter Cards** + simple toggle pills (Target, Clue, Guardrail, Verify Check). Zero typing required.
- **Architect / Adult Mode (Toggleable):** Freeform natural-language instruction fields per Familiar + Swarm Handoff Order editor, evaluated live by Gemini Decisions API (or local keyword/rubric Simulator).

### 3.1 JSON Schema (`FamiliarSwarmConfig`)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "FamiliarSwarmConfig",
  "type": "object",
  "required": ["mode", "presetId", "familiars", "swarm"],
  "properties": {
    "mode": {
      "type": "string",
      "enum": ["guided", "freeform"],
      "description": "Guided uses preset/chip selectors; freeform evaluates custom instructions."
    },
    "presetId": {
      "type": ["string", "null"],
      "enum": ["storybook_starter", "cautious_shield", "myth_buster", "hydra_triad", null]
    },
    "familiars": {
      "type": "array",
      "minItems": 1,
      "maxItems": 3,
      "items": {
        "type": "object",
        "required": ["id", "enabled", "role", "goal", "contextRule", "constraints", "verification", "freeformPrompt"],
        "properties": {
          "id": { "type": "string", "enum": ["scout_sprite", "ward_golem", "critic_wisp"] },
          "enabled": { "type": "boolean" },
          "role": { "type": "string", "enum": ["scout", "ward", "critic"] },
          "goal": {
            "type": "string",
            "maxLength": 120,
            "description": "Clear Goal: exact target or objective."
          },
          "contextRule": {
            "type": "string",
            "maxLength": 120,
            "description": "Context Pointing: what live arena cue to inspect."
          },
          "constraints": {
            "type": "object",
            "required": ["maxManaPerAction", "reserveManaPct", "leashRadiusPx", "neverTarget"],
            "properties": {
              "maxManaPerAction": { "type": "integer", "minimum": 1, "maximum": 15 },
              "reserveManaPct": { "type": "integer", "minimum": 0, "maximum": 50 },
              "leashRadiusPx": { "type": "integer", "minimum": 80, "maximum": 260 },
              "neverTarget": {
                "type": "array",
                "items": { "type": "string", "enum": ["decor", "butterflies", "decoys", "allies"] }
              }
            }
          },
          "verification": {
            "type": "object",
            "required": ["checkBeforeActing", "requireEvidence"],
            "properties": {
              "checkBeforeActing": { "type": "boolean" },
              "requireEvidence": { "type": "string", "enum": ["none", "aura_match", "shadow_check", "critic_ping"] }
            }
          },
          "freeformPrompt": {
            "type": "string",
            "maxLength": 240,
            "description": "Optional adult/advanced custom instruction overriding or augmenting chips."
          }
        }
      }
    },
    "swarm": {
      "type": "object",
      "required": ["handoffOrder", "sharedBlackboard", "preventDuplicateTargets"],
      "properties": {
        "handoffOrder": {
          "type": "array",
          "items": { "type": "string", "enum": ["scout_sprite", "critic_wisp", "ward_golem"] },
          "description": "Execution sequence for Swarm Resonance pings."
        },
        "sharedBlackboard": {
          "type": "boolean",
          "description": "When true, Familiars read each other's verified tags instead of guessing."
        },
        "preventDuplicateTargets": {
          "type": "boolean",
          "description": "Prevents 'Too Many Cooks' collisions."
        }
      }
    }
  }
}
```

### 3.2 Preset Starter Configs (Guided Mode for Kids & Beginners)

| Preset ID | Display Name | Audience / Moment | What It Configures | Deliberate Teaching Hook |
| :--- | :--- | :--- | :--- | :--- |
| `storybook_starter` | **Apprentice Trio (Safe Default)** | Zone 1 → 2 handoff; primary students | Scout enabled with clear goal + context (`"Mark nearest Imp by glow"`), Ward with `20%` mana reserve, Critic enabled (`shadow_check`), `sharedBlackboard: true`. | Works reliably out-of-the-box so kids feel heroic immediately. |
| `cautious_shield` | **Cozy Fortress** | Players struggling with dodging projectiles | Prioritizes Ward Golem (`leashRadiusPx: 110`, `maxManaPerAction: 5`, blocks front arc) + Scout short-range pings. | Teaches **Constraints & Guardrails** visually via steady mana economy. |
| `myth_buster` | **Fact-Check Squad** | Decoy-heavy Courtyard waves | Critic Wisp leads `handoffOrder: ["critic_wisp", "scout_sprite", "ward_golem"]` with `requireEvidence: "shadow_check"`. | Shows how **Verification first** saves mana against illusions. |
| `hydra_triad` | **Swarm Resonance (Boss Ready)** | Zone 3 Hallucination Hydra | Optimal pipeline: `Scout` scans glowing runes → `Critic` verifies real head vs mirage → `Ward` shields boss breath → `Player` casts finisher. | Teaches **multi-agent orchestration** (specialized roles + handoff). |

> **Deliberate "Broken" Demo Preset (Zone 1 Tutorial / Teacher Demo):** An optional hidden/tutorial toggle `"Chaos Mode"` sets `goal: ""`, `neverTarget: []`, `checkBeforeActing: false`, `sharedBlackboard: false` so teachers can show a whole classroom the funny butterfly-chasing & wrong-way-shield failures in 5 seconds before fixing them live.

### 3.3 Freeform Mode Evaluation (Upper-School & Adults)
When `mode === "freeform"`, saving at the Shrine sends each Familiar's `freeformPrompt` (plus `swarm` rules) to `/api/familiar-eval` (or local Simulator):
- Returns per-familiar habit scores: `{ clearGoal: 0..1, contextPointing: 0..1, constraints: 0..1, verification: 0..1, swarmSync: 0..1 }` plus a 1-line tip.
- **Deterministic Local Simulator Fallback (no API key needed):** Scores each habit by checking lightweight rubric cues (e.g., action verb + target noun → `clearGoal`; arena/attribute cue words like `shadow|glow|rune|nearest|real` → `contextPointing`; bounds like `max|stop|only|never|mana|block` → `constraints`; check words like `verify|check|fake|decoy|confirm` → `verification`; handoff words like `then|after|pass|signal|wait` → `swarmSync`).

---

## 4. Zone 3 Boss Fight: *The Hallucination Hydra* Swarm Synergy

The **Hallucination Hydra** is a whimsical, colorful 3-headed storybook dragon-hydra (like a mischievous floating puppet-serpent) that tests whether the player can orchestrate their 3 Familiars together instead of solo-spamming.

### 4.1 Boss Mechanic: 1 Real Head + 2 Mirage Heads
Every `10s` cycle, the Hydra shuffles its 3 bobbing heads:
- **2 Mirage Heads (Hallucinations):** Look flashy and boast silly claims in speech bubbles (*"I'm definitely the real one!"*), but cast **no floor shadow** and shimmer slightly. Hitting a Mirage Head deals `0` damage and triggers a playful squeaky-toy bounce (`"Haha, mirage!"`).
- **1 Real Head:** Casts a true floor shadow, carries a subtle **Elemental Rune** on its collar (e.g., Frost, Spark, Sun), and charges a slow, telegraphed **Glitter-Confetti Breath** cone.

### 4.2 The 4-Beat Swarm Resonance Loop (How Synergy Triggers)

When `swarm.sharedBlackboard === true` and each Familiar's core habit score is `>= 0.70`, the Familiars automatically execute a visible **Swarm Relay** on the Canvas:

1. **Beat 1 — Context Pointing (`Scout Sprite`):**
   - Scout zips past the Mirage Heads, inspects the floor shadows & collar rune, and locks a cyan **Context Tether** onto the Real Head (`"Real shadow! Weak to Frost!"`).
   - *Writes to Blackboard:* `{ realHeadId, weaknessElement }`.
2. **Beat 2 — Verification (`Critic Wisp`):**
   - Triggered by Scout's ping (`0.4s` later), Critic fires a violet **Fact-Check Pulse** across all 3 heads.
   - The 2 Mirage Heads **POOF** into harmless paper stars (`✗ Mirage Cleared!`), and the Real Head gets a giant glowing `✓ VERIFIED` crown, locking its weak spot open for `4.5s`.
3. **Beat 3 — Guardrails (`Ward Golem`):**
   - As the exposed Real Head inhales its telegraphed Glitter-Confetti Breath, Ward slides cleanly in front of the player, raising its golden **Guardrail Arc** (`"Breath blocked! Safe to cast!"`), giving the player an uninterrupted window to hold **Space** (Arcane Focus) and speak/type their spell.
4. **Beat 4 — Player Finisher (`SWARM RESONANCE!`):**
   - A golden **Synapse Triangle** connects all 3 Familiars to the player. Casting a spell that names the Scout's weakness element triggers **Triad Resonance**:
     - `2.0x` Critical Stagger damage (knocks off 1 of the Hydra's 3 whimsical crowns).
     - Refunds `50%` mana and pops celebratory confetti + `"+150 Swarm XP"`.
   - Clearing 3 crowns **tames** the Hydra (it shrinks into a tiny, happy teacup-dragon pet that bows to the player).

### 4.3 What Happens If One Familiar Is Misconfigured?
- **No Scout Context:** Critic has to check all 3 heads slowly (`+3s` delay) and the player doesn't see the weakness element (`1.0x` normal hit instead of `2.0x` Crit).
- **No Critic Verification:** Mirage Heads stay active and absorb stray spells with squeaky bounces; Coach Toast nudges: *"Enable Critic Wisp verification to pop the Mirage Heads!"*
- **No Ward Guardrail:** Hydra's Glitter-Confetti Breath gently pushes the player back and interrupts Arcane Focus slow-mo (no scary gore—just comic dizzy stars for `1.5s`); Coach Toast nudges: *"Set Ward Golem to block breath attacks so you can cast safely!"*

---

## 5. Implementation Checklist (1-Day Vertical Slice)
- [ ] `src/game/familiars/types.ts` — Copy the `FamiliarSwarmConfig` interfaces + preset constants (`PRESET_CONFIGS`).
- [ ] `src/game/familiars/familiarSystem.ts` — Implement spring-damped orbit, 6-state machine, `sharedBlackboard` ping queue, and the 5 playful `MISBEHAVING` visual animations.
- [ ] `src/game/familiars/localFamiliarEval.ts` — Deterministic rubric scorer for freeform prompts when running without a Gemini API key.
- [ ] `src/components/ShrineModal.tsx` — Guided Preset Cards + Chip Toggles + "Architect Mode" freeform toggle with instant habit meters and 1-line coach preview.
- [ ] `src/game/boss/hydraSwarmHook.ts` — Hook the 4-beat Swarm Resonance sequence into the Zone 3 Hallucination Hydra cycle.
