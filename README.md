# Genie Grimoire

**Genie Grimoire** is a cozy, all-ages top-down 2D browser action-RPG that teaches practical AI prompting and multi-agent orchestration through live gameplay — no quizzes, no walls of text, and no scary visuals.

Players explore an enchanted observatory, cast spells with their voice or keyboard, and coordinate a swarm of AI Familiars while practicing the **4 Core AI Prompting Habits**:

1. **Clear Goal** — state the exact outcome you want.
2. **Context Pointing** — ground instructions in what is actually on screen.
3. **Constraints & Guardrails** — set boundaries (element, scope, length) to prevent chaos.
4. **Verification** — check for decoys and hallucinations before committing.

Every prompt produces an immediate physical effect on the 2D canvas: **Critical Casts** (`>= 0.85`) deal 2.0x damage and refund mana, **Solid Casts** (`0.55–0.84`) land cleanly with a 1-line coaching tip, and **Goofy Miscasts** (`< 0.55`) poof into bubbles or spawn harmless Ambiguity Imps while awarding Experiment XP.

---

## 4-Zone Progression

Genie Grimoire flows through four connected zones (with a quick **Zone Jump** bar for teachers and demos):

| Zone | Name | Focus & Mechanics |
| :--- | :--- | :--- |
| **Z1** | **Astral Observatory** | Guided movement, first voice/text casts at the Training Dummy, safe vague-vs-guardrail miscast demo, and summoning your first Familiar. |
| **Z2** | **Familiar Dojo** | Hands-on multi-agent training ground to configure, test, and coordinate your AI Familiar roles (**Scout Sprite**, **Ward Golem**, **Critic Wisp**) before live combat. |
| **Z3** | **Twilight Courtyard** | Diablo-lite kiting and casting waves against Ambiguity Imps and shimmering Mirage Decoys around the Summoning Shrine. |
| **Z4** | **Hallucination Hydra** | 3-phase boss arena against a whimsical 3-headed dragon (*Vague*, *Tall-Tale*, and *Runaway* heads), culminating in a 3-Familiar **Swarm Synergy** finale. |

---

## Controls & Accessibility

Designed for both solo play and busy classrooms:

| Input | Action | Details |
| :--- | :--- | :--- |
| `W A S D` / `Arrow Keys` | **Move & Kite** | Smooth 8-directional movement with pillar collision slide. |
| `Tap` or `Hold Space` | **Pre-Warmed Voice Casting** | Mic stream is pre-warmed for instant capture; activates **20s Dynamic Bullet Time** slow-motion so thinkers and younger players never feel rushed. Live 4-Rune chips glow as keywords are spoken. |
| `Enter` (or click Cast Bar) | **Silent Keyboard Mode** | 100% playable without a microphone — type spells directly or click starter rune chips. |
| `Shift` | **Arcane Hop (Dash)** | Quick dodge burst with brief invulnerability frames. |
| `E` | **Interact** | Talk to the Archmage Mentor, open the Familiar Config Drawer, or pass through unlocked Zone Archways. |
| `1` / `2` / `3` | **Familiar Ping / Hints** | Ping Scout (1), Ward (2), or Critic (3), or trigger starter rune hints while casting. |
| `Esc` / `P` | **Pause & Settings** | Toggle **Calm Reduced-Motion** (enabled by default for sensory comfort), **Silent Classroom Mode**, captions/audio, and BYOK API key settings. |

---

## Architecture

Genie Grimoire runs as a lightweight full-stack TypeScript/React + Express app packaged into a single container:

```text
Browser (React 19 + Vite + 2D Canvas + Pre-warmed Web Speech)
   │
   ├── POST /api/cast           ──▶ gemini-decision-1 (zero-output-token evaluator)
   ├── POST /api/familiar-eval  ──▶ gemini-decision-1 (Familiar rule & swarm check)
   ├── POST /api/tts            ──▶ gemini-3.8-flash-lite-tts (wise-wizard voice)
   └── GET  /api/health         ──▶ Runtime & mode status
```

- **Zero-Output-Token Evaluation (`gemini-decision-1`)**: Evaluates spell prompts and Familiar rules with minimal latency and token overhead, mapping scores directly to RPG combat outcomes (`Critical`, `Solid`, `Miscast`) and 4-Habit mastery XP.
- **Wise-Wizard Voice (`gemini-3.8-flash-lite-tts`)**: Streams expressive Archmage Mentor narration via `/api/tts`, with clean client fallback when muted or offline.
- **Zero-Key Simulator Fallback**: If no `GEMINI_API_KEY` is configured on the server or via BYOK settings, the backend seamlessly falls back to a deterministic local Simulator so every zone, spell, and Familiar works out of the box.

---

## Quickstart (Local Development)

### Prerequisites
- Node.js 20+ (Docker image uses `node:22-alpine`)
- Optional: a Gemini API key (`GEMINI_API_KEY`) — **not required** thanks to the built-in Simulator fallback.

### Run Locally
```bash
npm install
npm run dev
```

- Frontend (Vite): runs in dev mode alongside the Express API server (`server/index.js`).
- **BYOK (Bring Your Own Key):** Open **Settings** (`Esc` or `P`) in-game to paste a personal Gemini API key at runtime without modifying server files, or add `GEMINI_API_KEY=...` to a local `.env` file (gitignored).

### Production Build & Local Container Check
```bash
npm run build
npm start
```

---

## Cloud Run Deployment

The included deployment script builds from source via the multi-stage `Dockerfile` and deploys to Google Cloud Run (`genie-grimoire` in `asia-southeast1`) with strict **scale-to-zero** cost guardrails:

```bash
./infra/deploy-cloud-run.sh
```

Configured Cloud Run guardrails in [`infra/deploy-cloud-run.sh`](./infra/deploy-cloud-run.sh):
- `--min-instances=0` (scales to zero when idle)
- `--max-instances=2` (hard cap on concurrent instances)
- `--concurrency=80`, `--cpu=1`, `--memory=512Mi`, `--timeout=15s`, `--cpu-throttling`
- Automatically reads `GEMINI_API_KEY` from the shell environment or local `.env` if present, or deploys in Simulator/BYOK mode if omitted.

You can override defaults via environment variables:
```bash
PROJECT_ID=my-gcp-project REGION=asia-southeast1 SERVICE_NAME=genie-grimoire ./infra/deploy-cloud-run.sh
```
