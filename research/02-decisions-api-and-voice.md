# Genie Grimoire — Decisions API & Low-Latency Voice/Text Pipeline

> Build-ready architecture for the **Genie Grimoire** spellcasting engine: verified Gemini Decisions API (`gemini-decision-1`) contracts, two-tier voice/text UX, Express `/api/cast` contract, and a zero-key local Simulator fallback.

---

## 1. Verified Gemini Decisions API (`gemini-decision-1`) Specification

### Core Capabilities
- **Model ID:** `gemini-decision-1`
- **API Version:** `v1beta` (required)
- **Zero Output Tokens:** Evaluates up to **1,000 independent typed questions** over a shared multimodal input in a single forward prefill pass. `usage.total_output_tokens` is always `0`, eliminating autoregressive generation latency and output-token billing.
- **Multimodal Native:** `input` accepts a plain string or an array of typed blocks (`text`, `audio`, `image`, `video`, `document`). Audio supports inline base64 (`data` + `mime_type` such as `audio/webm`, `audio/wav`, `audio/mp3`, `audio/ogg`, `audio/opus`), Files API URIs, or HTTPS URLs.
- **Three Question Primitives:**
  1. `noul` (Binary predicate): Returns calibrated probability `noul` (`0.01–0.99`) + `confidence`.
  2. `choice` (Single-select classification): Evaluates 2–255 named `criteria` options; returns winning `choice`, full `probabilities` map, and `confidence`.
  3. `score` (Ordinal rubric): Evaluates ordered rubric tiers; returns `score`, per-tier `probabilities`, `legend`, and `confidence`.

### REST Contract (`POST /v1beta/decisions`)
```http
POST https://generativelanguage.googleapis.com/v1beta/decisions
Content-Type: application/json
x-goog-api-key: <GEMINI_API_KEY>
```

**Request Body (Text or Multimodal Audio + Context):**
```json
{
  "model": "gemini-decision-1",
  "input": [
    {
      "type": "text",
      "text": "ENCOUNTER: Zone 2 Courtyard | TARGET: Shielded Moss Golem (weak spot: glowing emerald core on back) | ALLIES: Scout Sprite, Ward Golem\nPLAYER SPELL: \"Scout, target the emerald core on the Moss Golem's back with a frost bolt, don't hit the village lanterns, and check if its shield dropped.\""
    }
  ],
  "questions": {
    "clear_goal": {
      "type": "noul",
      "instructions": "Does the player state a concrete, actionable goal or spell effect rather than a vague wish?"
    },
    "context_pointing": {
      "type": "noul",
      "instructions": "Does the player reference specific scene context (an enemy name, weak spot, ally/familiar, or environmental object)?"
    },
    "constraints_guardrails": {
      "type": "noul",
      "instructions": "Does the player include a clear constraint, boundary, safety rule, or limit (e.g., avoid friendly fire, limit scope, target only one entity)?"
    },
    "verification": {
      "type": "noul",
      "instructions": "Does the player ask to verify, check, confirm, or validate the result or enemy state?"
    },
    "spell_school": {
      "type": "choice",
      "instructions": "Which RPG spell archetype best matches the player's intent?",
      "criteria": {
        "solar_bolt": "Direct attack, beam, frost/fire/lightning strike, or damage against an enemy.",
        "arcane_ward": "Shielding, blocking, protecting allies, or setting defensive boundaries.",
        "truth_pulse": "Scanning, revealing weak spots, dispelling illusions, or verifying facts.",
        "swarm_command": "Coordinating one or more Familiars (Scout, Ward Golem, Critic Wisp) to act.",
        "vague_fizzle": "Too ambiguous, gibberish, or off-topic to form a coherent spell."
      }
    },
    "miscast_cause": {
      "type": "choice",
      "instructions": "If the spell is weak or incomplete, what is the single biggest missing prompting habit?",
      "criteria": {
        "none": "The spell is clear and well-structured.",
        "missing_goal": "No clear action or desired outcome is stated.",
        "missing_context": "Does not point to a specific target, weak spot, or scene detail.",
        "missing_constraints": "Lacks guardrails/limits, risking collateral damage or runaway behavior.",
        "missing_verification": "Does not check or verify accuracy/outcome against illusions."
      }
    },
    "prompt_craft": {
      "type": "score",
      "instructions": "Rate overall prompt clarity and precision for an all-ages spellcasting RPG.",
      "criteria": [
        "Vague or nonsensical: no actionable intent.",
        "Basic: states an action but lacks context or limits.",
        "Solid: clear action with at least one specific target or guardrail.",
        "Masterwork: crisp goal, grounded context, explicit guardrail, and/or verification."
      ]
    }
  }
}
```

> **Audio Multimodal Option:** To evaluate raw voice directly (optional toggle when Web Speech API is unavailable), append `{ "type": "audio", "data": "<base64>", "mime_type": "audio/webm" }` to the `input` array alongside the encounter context text block.

**Response Body:**
```json
{
  "answers": {
    "clear_goal": { "type": "noul", "noul": 0.96, "confidence": 0.97 },
    "context_pointing": { "type": "noul", "noul": 0.94, "confidence": 0.95 },
    "constraints_guardrails": { "type": "noul", "noul": 0.92, "confidence": 0.93 },
    "verification": { "type": "noul", "noul": 0.89, "confidence": 0.90 },
    "spell_school": {
      "type": "choice",
      "choice": "solar_bolt",
      "probabilities": {
        "solar_bolt": 0.72,
        "swarm_command": 0.24,
        "arcane_ward": 0.02,
        "truth_pulse": 0.01,
        "vague_fizzle": 0.01
      },
      "confidence": 0.88
    },
    "miscast_cause": {
      "type": "choice",
      "choice": "none",
      "probabilities": { "none": 0.95, "missing_goal": 0.01, "missing_context": 0.01, "missing_constraints": 0.02, "missing_verification": 0.01 },
      "confidence": 0.95
    },
    "prompt_craft": {
      "type": "score",
      "score": 3,
      "probabilities": { "0": 0.01, "1": 0.02, "2": 0.08, "3": 0.89 },
      "confidence": 0.92
    }
  },
  "usage": {
    "total_input_tokens": 248,
    "total_output_tokens": 0,
    "total_tokens": 248
  }
}
```

### Node/Express SDK Usage (`@google/genai`) + Resilient REST Wrapper
```ts
import { GoogleGenAI } from "@google/genai";

export async function callGeminiDecisions(apiKey: string, payload: DecisionsRequest) {
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

  // Prefer official SDK method when present in installed @google/genai version
  if (typeof (ai as any).decisions?.create === "function") {
    return await (ai as any).decisions.create(payload);
  }

  // Direct REST fallback (guarantees compatibility regardless of SDK minor version)
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/decisions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Decisions API HTTP ${res.status}`);
  return await res.json();
}
```

---

## 2. Two-Tier Low-Latency Voice + Text Casting Pipeline

```
Player holds [SPACE] or clicks Mic / presses [ENTER]
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 1: 0ms CLIENT (Browser — Runs Locally Every Keystroke) │
│  1. Arcane Focus Slow-Mo: timeScale 1.0 → 0.25 (120ms ease) │
│  2. Web Speech API (interimResults: true) OR Text Input     │
│  3. Local Rune Highlighter (<1ms):                          │
│     • Lights up 4 Rune Pills (Goal/Context/Constraints/Ver) │
│     • Inline-highlights matched phrases (Duolingo style)    │
│     • Plays subtle chime per newly lit rune                 │
└──────────────────────────┬──────────────────────────────────┘
                           │ Release [SPACE] or press [ENTER]
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ TIER 2: FAST BACKEND (POST /api/cast — Target <300ms)       │
│  • Client immediately plays "Spell Charge" telegraph (0ms)  │
│  • Backend routes by key availability:                      │
│      BYOK header key → process.env.GEMINI_API_KEY           │
│      → gemini-decision-1 (0 output tokens)                  │
│      → on missing key or error: Local Simulator (<5ms)      │
│  • Maps calibrated probabilities → Critical / Solid / Miscast│
│  • Optional: gemini-3.1-flash-lite 1-line tip ONLY on       │
│    miscast (700ms timeout, instant template fallback)       │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
             Canvas executes Spell VFX + Damage + Coaching
```

### Tier 1 Details (Client — `0ms` Feel)
1. **Arcane Focus Slow-Mo:**
   - Holding `Space` (push-to-talk) or opening the text bar (`Enter` / `T`) smoothly lerps game simulation `timeScale` from `1.0` to `0.25` (or `0.05` during Zone 1 Tutorial).
   - **Focus Budget:** Up to `6.0s` per cast in active combat (recharges rapidly while moving) so players can speak full sentences without getting hit mid-sentence. Releasing `Space` immediately restores `timeScale -> 1.0` and fires the cast.
2. **Web Speech API Integration:**
   - Uses `window.SpeechRecognition || window.webkitSpeechRecognition` with `continuous = true`, `interimResults = true`, `maxAlternatives = 1`, `lang = navigator.language || "en-US"`.
   - **Auto-Submit Grace Window:** On `Space` release, wait `180ms` for the final speech recognition chunk before submitting so the last word is never clipped.
3. **Duolingo-Style Real-Time Rune Highlighting:**
   - Runs the shared lightweight `analyzePromptLocally(text, encounter)` matcher on every interim transcript/keystroke (`<1ms`).
   - Renders the live incantation with colored underlined spans matching the 4 Rune colors (Goal, Context, Constraints, Verification) and lights up the 4 Rune orbs above the cast bar in real time.
4. **Graceful Classroom & No-Mic Fallback:**
   - Automatically detects unsupported browsers (e.g., Firefox without Web Speech), denied mic (`not-allowed`), or `no-speech` / `audio-capture` errors and shows a friendly non-blocking pill: `"Mic off — press Enter to type spells"`.
   - **Quick-Cast Builder Chips (Optional Kid/Beginner Assist):** Toggleable row of clickable starter fragments (e.g., `[Cast Frost Bolt]`, `[at the Emerald Core]`, `[avoid allies]`, `[and verify shield]`) that append directly to the text input for younger students or noisy classrooms.

### Tier 2 Details (Backend — Calibrated Probability Mapping)

#### Weighted Spell Power Formula
Not every zone demands all 4 habits at once (Zone 1 Tutorial teaches them one by one). Each encounter passes `requiredHabits` and optional `habitWeights`:

```ts
// Default weights when all 4 habits are active (Zone 3 Boss):
// clear_goal: 0.30, context_pointing: 0.25, constraints_guardrails: 0.25, verification: 0.20
// For Tutorial stages with a subset of requiredHabits, re-normalize weights across requiredHabits
// and add up to +0.10 bonus for any extra habit demonstrated early!
const baseScore = sum(requiredHabits.map(h => probs[h] * normWeight[h]));
const bonusScore = sum(optionalHabits.map(h => probs[h] >= 0.65 ? 0.05 : 0));
const spellPower = Math.min(0.99, Math.max(0.01, baseScore + bonusScore));
```

#### Calibrated Thresholds → RPG Outcomes
| `spellPower` | Outcome | Damage / Effect Multiplier | Mana Effect | Visual & Gameplay Behavior |
|---|---|---|---|---|
| **`>= 0.85`** | **`critical`** (Critical Cast) | `1.6x` | `+10` Mana refund (Clarity Surge) | Golden/radiant rune burst, hitstop (`60ms`), triggers Familiar Swarm resonance bonus. |
| **`0.55 – 0.84`** | **`solid`** (Solid Cast) | `1.0x` | Normal mana cost (`-15`) | Crisp elemental projectile/ward, standard hit, shows gentle 1-line "Upgrade to Crit" hint for lowest rune. |
| **`< 0.55`** | **`miscast`** (Miscast) | `0.25x` (glancing) | Normal mana cost (`-15`) | Playful fizzle + spawns a goofy **Hallucination Imp** (confetti/bubbles/wrong-target comic effect, never scary) + 1-line Archmage coaching tip. |

#### Optional Lightweight Tip Generation (`gemini-3.1-flash-lite`)
- **Default (`0ms` overhead):** Deterministic 1-line tip keyed by `miscast_cause` + active target name (e.g., *"Try pointing at the Moss Golem's glowing core and adding a limit like 'don't hit the lanterns'!"*).
- **Optional AI Rewrite Tip:** Only triggered when `outcome === "miscast"` AND `enableAiTips === true` AND an API key is present. Calls `gemini-3.1-flash-lite` (`maxOutputTokens: 45`, `temperature: 0.4`) with a strict `700ms` timeout; if it times out, immediately returns the deterministic tip so combat never lags.

---

## 3. Exact Frontend ↔ Express `/api/cast` JSON Contract

### Health & Mode Discovery (`GET /api/health`)
Allows the React HUD to display a clean mode badge (`Live Gemini` vs `Simulator Mode`) and tells Advanced Settings whether a server key is already configured.

```json
{
  "ok": true,
  "serverKeyConfigured": false,
  "defaultMode": "simulator",
  "models": {
    "decisions": "gemini-decision-1",
    "tips": "gemini-3.1-flash-lite"
  }
}
```

### Spell Cast Endpoint (`POST /api/cast`)

#### Request Headers
- `Content-Type: application/json`
- `x-gemini-api-key`: *(optional)* User-supplied BYOK key from Advanced Settings. Never persisted to disk or logged by Express.
- `x-cast-mode`: *(optional)* `"auto"` (default) | `"live"` | `"simulator"` (lets teachers/devs force Simulator mode even when a server key exists).

#### Request Body (`CastRequest`)
```json
{
  "transcript": "Scout, blast the glowing core on the Moss Golem, avoid the village lanterns, and check if its shield breaks.",
  "inputMethod": "voice",
  "audio": null,
  "encounter": {
    "zoneId": "zone2_courtyard",
    "lessonId": "courtyard_golem",
    "targetName": "Moss Golem",
    "targetWeakSpot": "emerald core",
    "hazards": ["village lanterns", "crystal shrine"],
    "activeFamiliars": ["scout_sprite", "ward_golem"],
    "requiredHabits": ["clear_goal", "context_pointing", "constraints_guardrails"]
  },
  "options": {
    "enableAiTips": false,
    "audienceLevel": "all_ages"
  }
}
```

*(Optional `audio` field when multimodal audio mode is enabled: `{ "base64": "...", "mimeType": "audio/webm" }`.)*

#### Response Body (`CastResponse`)
```json
{
  "engine": "gemini-decision-1",
  "latencyMs": 214,
  "fallbackReason": null,
  "outcome": "critical",
  "spellPower": 0.94,
  "damageMultiplier": 1.6,
  "manaDelta": 10,
  "spellSchool": "solar_bolt",
  "miscastCause": "none",
  "spawnHallucinationImp": false,
  "habits": {
    "clear_goal": { "probability": 0.96, "passed": true },
    "context_pointing": { "probability": 0.94, "passed": true },
    "constraints_guardrails": { "probability": 0.92, "passed": true },
    "verification": { "probability": 0.89, "passed": true }
  },
  "highlights": [
    { "habit": "clear_goal", "text": "blast", "start": 7, "end": 12 },
    { "habit": "context_pointing", "text": "glowing core on the Moss Golem", "start": 17, "end": 47 },
    { "habit": "constraints_guardrails", "text": "avoid the village lanterns", "start": 49, "end": 75 },
    { "habit": "verification", "text": "check if its shield breaks", "start": 81, "end": 107 }
  ],
  "familiarTriggers": {
    "scout_sprite": "boost",
    "ward_golem": "boost",
    "critic_wisp": "idle"
  },
  "coachTip": "Masterwork cast! Clear goal, exact weak spot, safety guardrail, and a check.",
  "usage": {
    "inputTokens": 248,
    "outputTokens": 0
  }
}
```

#### Field Guarantees
- `engine`: `"gemini-decision-1"` | `"simulator"` (always explicit for UI badge + debugging).
- `fallbackReason`: `null` | `"no_api_key"` | `"forced_simulator"` | `"api_timeout"` | `"api_error"`.
- `habits[key].passed`: `probability >= 0.60`.
- `highlights`: Always populated (computed locally on server/client so both Live Gemini and Simulator modes render identical Duolingo-style colored phrase underlines).
- `familiarTriggers`: Maps each active familiar to `"boost"` (strong habit match), `"misfire"` (missing its core habit on a miscast), or `"idle"`.

---

## 4. Deterministic Local Simulator Fallback Algorithm

The Simulator powers **both** Tier 1 instant client-side rune highlighting (`0ms`) and the zero-API-key backend `/api/cast` fallback (`<5ms`). Put it in a shared TypeScript module (`shared/promptEvaluator.ts`) imported by both React and Express so client highlights and server simulator scores stay 100% in sync.

### Step-by-Step Scoring Algorithm
1. **Normalize & Anti-Spam Guard:**
   - Lowercase + trim `transcript`. Tokenize words (`tokens`).
   - If `tokens.length < 2` or unique-word ratio `< 0.4` or gibberish (no vowels in >60% of tokens): return `spellPower = 0.12`, `outcome = "miscast"`, `spellSchool = "vague_fizzle"`, `miscastCause = "missing_goal"`.

2. **Four Habit Detectors (Each returns `{ probability: 0.08..0.96, spans: Highlight[] }`):**
   - **`clear_goal` (Action + Intent):**
     - Base `0.15`.
     - `+0.45` if matches an imperative action verb (`cast|blast|strike|freeze|frost|fire|bolt|beam|shield|ward|protect|block|scan|reveal|dispel|verify|check|heal|summon|stun|slow|focus|hit|attack|banish|tame`).
     - `+0.25` if verb is paired with an object/complement (`>= 3` words total and not purely vague filler like `"do something"`, `"fix it"`, `"help"`, `"magic"`).
     - `+0.10` if expresses a clear desired outcome (`to break|so that|until|weakening|stunning|stopping`).
     - `-0.35` penalty if contains only vague catch-alls (`something|anything|stuff|whatever|just win`).
   - **`context_pointing` (Grounded Scene Reference):**
     - Base `0.12`.
     - Build dynamic scene keywords from `encounter.targetName`, `encounter.targetWeakSpot`, `encounter.hazards`, and `encounter.activeFamiliars` (split into meaningful tokens `len >= 4`).
     - `+0.50` if matches any exact/partial `targetName` or `targetWeakSpot` token (e.g., `"golem"`, `"core"`, `"hydra"`, `"dummy"`, `"crown"`).
     - `+0.25` if matches an active Familiar name (`scout|sprite|ward|golem|critic|wisp`) or directional/positional anchor (`left|right|center|back|shield|head|real|decoy|fake`).
     - `+0.10` if references a specific environment hazard/object from `encounter.hazards`.
   - **`constraints_guardrails` (Limits & Safety Boundaries):**
     - Base `0.10`.
     - `+0.55` if matches an explicit negative/safety boundary (`don't|do not|avoid|without|never|except|no friendly|spare|keep .* safe|stay away|not the`).
     - `+0.45` (capped with above at `+0.75`) if matches a quantitative/scope limit (`only|just the|single|one|max|at most|under \d+|within|short|brief|low mana|save mana`).
     - `+0.12` if names a specific protected entity (e.g. `lantern|villager|ally|shrine|friend|myself`).
   - **`verification` (Check & Validate):**
     - Base `0.10`.
     - `+0.55` if matches a verification verb/phrase (`verify|check|confirm|double-check|validate|test|make sure|inspect|prove|tell me if|report if|is it real|real or fake|fact-check`).
     - `+0.25` if specifies *what* to verify (e.g., `shield|decoy|illusion|health|dropped|worked|hit|true`).
     - `+0.10` if addresses `critic` / `wisp` for fact-checking.

3. **Spell School Classification (`choice`):**
   - Score keyword buckets for `solar_bolt`, `arcane_ward`, `truth_pulse`, `swarm_command`.
   - If max bucket score is `0`, return `vague_fizzle`; otherwise pick highest bucket (tie-break: `swarm_command` if familiar named, else `solar_bolt`).

4. **Miscast Cause & Coaching Tip Selection:**
   - Find the lowest-probability habit among `encounter.requiredHabits`.
   - If `spellPower >= 0.85`: `miscastCause = "none"`, celebratory 1-line tip.
   - If `0.55 <= spellPower < 0.85`: set `miscastCause` to lowest required habit (or lowest overall if all required passed) and return a concise *"Solid hit! Add [missing habit example] for a Critical Cast."* tip.
   - If `spellPower < 0.55`: set `spawnHallucinationImp = true` and return a playful, concrete 1-line rewrite hint tailored to `encounter.targetName` / `encounter.targetWeakSpot`:
     - `missing_goal`: *"Start with a clear action! Try: 'Cast a frost bolt at the {targetName}'."*
     - `missing_context`: *"Point at what to hit! Mention the {targetName}'s {targetWeakSpot}."*
     - `missing_constraints`: *"Add a guardrail so your spell doesn't go wild! Try adding 'only hit the {targetName}' or 'avoid the {hazard}'."*
     - `missing_verification`: *"Don't trust illusions! Add 'and check if it's real' or 'verify the shield dropped'."*

5. **Calibration Clamping & Latency Budget:**
   - Clamp every probability to `[0.08, 0.96]` rounded to 2 decimals so UI bars look natural and calibrated.
   - Execution time is `<2ms` in both browser and Node, with zero external dependencies.

---

## 5. Implementation Checklist for Build Phase
1. Create `shared/promptEvaluator.ts` with `evaluateLocally(transcript, encounter)` (used by both React Tier 1 highlighter and Express Simulator fallback).
2. Create `server/services/decisionsService.ts` wrapping `gemini-decision-1` (`@google/genai` `v1beta` + direct REST fallback) and optional `gemini-3.1-flash-lite` tips, with automatic degrade-to-simulator on any error/timeout.
3. Expose `GET /api/health` and `POST /api/cast` in Express (`server/routes/cast.ts`) with strict BYOK header hygiene (never log `x-gemini-api-key`).
4. Build React `useVoiceCaster.ts` hook managing `SpeechRecognition`, `Space` hold-to-focus slow-mo (`180ms` release grace), live local rune highlights, and seamless `Enter` text + Quick-Cast chip fallback.
