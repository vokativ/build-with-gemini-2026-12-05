# Genie Grimoire

**Genie Grimoire** is a sunlit, Nintendo Zelda–inspired all-ages 2D browser action-RPG that teaches practical AI prompting and multi-agent orchestration through live gameplay — no quizzes, no walls of text, and no scary visuals.

> **Live Demo:** [https://genie-grimoire-427879760293.asia-southeast1.run.app](https://genie-grimoire-427879760293.asia-southeast1.run.app)

![Compact HUD -> Expand to Cast -> Collapse Loop](docs/screenshots/hud-cast-to-compact.gif)

*Live gameplay loop: Compact ~50px default HUD (~86% open playfield) → Expand to cast with real-time 4-Rune highlights → Elemental spell impact & gilded parchment banner → Instant collapse back to compact HUD.*

### Guides & Quick Links
- **[Self-Hosting & AI-Tool Setup Guide (HTML)](docs/setup-guide.html)** — Printable, interactive guide with copy-paste AI preflight prompt, software checklist, local/Cloud Run setup, and how to get a Gemini API key.
- **[Teacher Classroom Guide & Lesson Script (HTML)](docs/teacher-guide.html)** — Printable, interactive 20–30 minute non-technical lesson plan with screenshots, copy-ready try-it-yourself prompts, and discussion questions.
- **[Get a Gemini API Key (Google AI Studio)](https://aistudio.google.com/apikey)** — Free to start; optional thanks to built-in Zero-Key Simulator Mode.

---

## Visual Tour

| Chapter 1 Scroll & Affinity Picker | Live 4-Rune Spell Casting |
| :---: | :---: |
| ![Chapter 1 Scroll](docs/screenshots/01-chapter1-scroll.png) | ![Spell Casting with 4-Rune Highlights](docs/screenshots/03-spell-casting.png) |

| Zone 2 Familiar Dojo | Summoning Shrine Console |
| :---: | :---: |
| ![Zone 2 Familiar Dojo](docs/screenshots/04-zone2-dojo.png) | ![Summoning Shrine Console](docs/screenshots/05-summoning-shrine.png) |

| Zone 3 Ancient Garden Ruins — Compact Default HUD (~86% Open Playfield) | Zone 4 Highland Temple — Hallucination Hydra Boss |
| :---: | :---: |
| ![Compact Default HUD in Zone 3 Arena](docs/screenshots/07-compact-hud-arena.png) | ![Zone 4 Hallucination Hydra Boss Arena](docs/screenshots/06-zone4-hydra.png) |

---

## What Players Learn

Players explore an enchanted sunlit world, cast elemental spells with their voice or keyboard, and coordinate a swarm of Animal Familiars while practicing the **4 Core AI Prompting Habits**:

1. **Clear Goal** — state the exact outcome you want.
2. **Context Pointing** — ground instructions in what is actually on screen.
3. **Constraints & Guardrails** — set boundaries (element, safety, scope) so spells help rather than backfire.
4. **Verification** — check shadows and spot fake **Decoys** before committing.

### Highlights (V2.4)
- **Sunlit Woodland Fantasy Art Direction:** Pastel-green outdoor meadows, wildflowers, mossy sandstone ruins, gilded parchment banners, and warm wizardry HUD.
- **Protection Ring Guardrail Lesson:** Cast a fire/thunder/water/rock ring *without* guardrails and it stays pinned and bounces you — add *"moves with me and doesn't hurt me"* and it becomes a moving **Safe Ring** that blocks attacks!
- **Element & Spirit Animal Customization:** Pick your spell element (**Fire**, **Thunder**, **Water**, **Rock**) with tailored 2D VFX and your Familiar **Spirit Animal** (**Owl**, **Fox**, **Wolf**, **Dragon**, **Cat**).
- **Opt-In After-Zone Plain-English Coach:** After finishing a zone, optionally receive jargon-free coaching on what you did well and how to level up — read aloud in the Archmage's wizard voice.
- **Opt-In Photo-to-Wizard Avatar Creator:** Optionally snap a webcam photo or upload an image to turn yourself into a stylized medieval RPG wizard portrait (never saved to disk on the server).
- **Downloadable Wizard Mastery Badge (PNG):** Export a personalized 900×520 medieval badge card with your Rank, Element, Spirit Animal, 4-Habit bars, and Growth Highlight.

---

## 4-Zone Progression

Genie Grimoire flows through four connected outdoor zones (with a top-bar **Zone Jump** for teachers and demos):

| Zone | Name | Focus & Mechanics |
| :--- | :--- | :--- |
| **Z1** | **Observatory Meadow** | Guided movement, vague-vs-clear A/B casting on the **Dummy** & **Imp**, the **Protection Ring** guardrail experiment, and Shadow Check verification. |
| **Z2** | **Familiar Glade (Dojo)** | Focused 1-at-a-time multi-agent training for **Scout**, **Ward**, and **Critic** — with **Chaos Mode** demos and 1-click **Recommended & Explain** spoken Archmage walkthroughs. |
| **Z3** | **Ancient Garden Ruins** | Diablo-lite kiting around ivy-wrapped pillars against hopping **Imps** and shimmering **Decoys** alongside your trained Familiar swarm. |
| **Z4** | **Highland Temple (Hydra)** | 3-phase boss arena against the whimsical 3-headed **Hallucination Hydra**, culminating in a 3-Familiar **Swarm Synergy** finale and Mastery Badge export. |

---

## Controls & Accessibility

Designed for both solo play and busy classrooms:

| Input | Action | Details |
| :--- | :--- | :--- |
| `W A S D` / `Arrow Keys` | **Move & Kite** | Smooth 8-directional movement with pillar collision slide. |
| `Tap` or `Hold Space` | **Pre-Warmed Voice Casting** | Mic stream is pre-warmed for instant capture; activates **20s Dynamic Bullet Time** slow-motion so thinkers and younger players never feel rushed. |
| `Enter` (or click Cast Bar) | **Silent Keyboard Mode** | 100% playable without a microphone — type spells directly or click quick-cast starter chips. |
| `Shift` | **Arcane Hop (Dash)** | Quick dodge burst with brief invulnerability frames. |
| `E` | **Interact** | Talk to the Archmage Mentor, open the Familiar Shrine, or pass through unlocked Zone Archways. |
| `1` / `2` / `3` | **Familiar Ping / Hints** | Ping Scout (1), Ward (2), or Critic (3), or trigger starter rune hints while casting. |
| `Esc` / `P` | **Pause & Settings** | Toggle **Calm Reduced-Motion** (enabled by default), **Classroom Silent Mode**, Gemini opt-out controls, and BYOK API key settings. |

---

## Architecture

Genie Grimoire runs as a lightweight full-stack TypeScript/React + Express app packaged into a single container:

```text
Browser (React 19 + Vite + 2D Canvas + Pre-warmed Web Speech)
   │
   ├── POST /api/cast           ──▶ gemini-decision-1 + gemini-3.5-flash-lite (spell eval & wizard coaching tip)
   ├── POST /api/familiar-eval  ──▶ gemini-decision-1 (Familiar rule & swarm check)
   ├── POST /api/tts            ──▶ gemini-3.8-flash-lite-tts (wise-wizard voice + LRU cache)
   ├── POST /api/zone-coach     ──▶ gemini-4-neon / gemini-3.5-flash-lite (opt-in everyday-English zone review)
   ├── POST /api/avatar         ──▶ gemini-2.5-flash-image (opt-in photo-to-wizard portrait)
   └── GET  /api/health         ──▶ Runtime & mode status
```

- **Zero-Key Simulator Fallback:** If no `GEMINI_API_KEY` is configured on the server or via BYOK settings (or when **Force Simulator** is toggled in Settings), every zone, spell, and Familiar works out of the box locally.
- **Pre-Recorded Static Wizard Voice Clips:** Recurring Archmage narration & tutorial lines are pre-recorded in `public/audio/wizard/` (`manifest.json`) for instant playback with zero TTS tokens spent; live `/api/tts` calls are reserved for dynamic AI coaching tips and zone summaries.

---

## Quickstart (Local Development)

```bash
cp .env.example .env   # Optional: add GEMINI_API_KEY=... (skip for Zero-Key Simulator Mode)
npm install
npm run dev
```

- **BYOK (Bring Your Own Key):** Open **Settings** (`Esc` or ⚙️) in-game to paste a personal Gemini API key without editing server files.
- **Production build:** `npm run build && npm start` (serves on port `8080`).
- For AI coding tool preflight prompts, prerequisites, and API key tutorials, see **[docs/setup-guide.html](docs/setup-guide.html)**.

---

## Cloud Run Deployment

Deploy from source via the multi-stage `Dockerfile` to Google Cloud Run (`genie-grimoire` in `asia-southeast1`) with strict **scale-to-zero** cost guardrails (`--min-instances=0`, `--max-instances=2`, `--concurrency=80`, `--cpu=1`, `--memory=512Mi`, `--timeout=15s`, `--cpu-throttling`):

```bash
./infra/deploy-cloud-run.sh
```

Override defaults via environment variables:
```bash
PROJECT_ID=my-gcp-project REGION=asia-southeast1 SERVICE_NAME=genie-grimoire ./infra/deploy-cloud-run.sh
```
