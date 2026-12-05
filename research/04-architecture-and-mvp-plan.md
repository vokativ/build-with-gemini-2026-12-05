# Genie Grimoire — Architecture & 1-Day MVP Implementation Blueprint

> **Stack:** React 19 + Vite 6 + TypeScript (`src/`), HTML5 2D Canvas game engine (`src/game/`), Node/Express ESM backend (`server/`) with `@google/genai`, shared deterministic evaluator (`shared/`), deployed as a single scale-to-zero Cloud Run container.
> **Scope:** Synthesizes `01-market-and-gameplay.md`, `02-decisions-api-and-voice.md`, `03-familiars-and-swarm-mechanics.md`, and `05-visual-style-guide.md` into one collision-free, 1-day build plan.

---

## 1. Canonical Decisions & Cross-Doc Reconciliation

All build workers MUST follow this table whenever earlier research docs differ:

| Topic | Discrepancy Across Docs | Canonical Decision (Source of Truth) |
| :--- | :--- | :--- |
| **AI Models** | Doc 02 listed `gemini-3.1-flash-lite` for optional tips. | **Primary Spell/Familiar Eval:** `gemini-decision-1` (`v1beta/decisions`, `0` output tokens). **Optional 1-line Miscast Tip** (only when `enableAiTips: true`, `700ms` timeout): `gemini-3.5-flash-lite` (configurable to `gemini-4-hydrogen`), with `0ms` deterministic template fallback. |
| **All-Ages Terminology** | Docs 01/02 occasionally used *damage* / *Health*; Doc 05 forbids violent terms. | **Player-facing copy** strictly uses **Resolve Hearts** (5 hearts), **Clarity / Spell Power**, and **Clarified / Tamed / Banished / Poofed**. Never display *kill, blood, die, destroy, damage*. Internal JSON keys (`damageMultiplier`, `hp`) remain standard. |
| **Familiar & Rune Colors** | Doc 03 used Teal/Amber/Violet; Doc 05 defined a WCAG AA colorblind-safe Rune set. | **Adopt Doc 05 Quadruple-Encoding everywhere** (Color + Shape + Lucide Icon + Label): **Goal** `#FBBF24` `◆`, **Context / Scout Sprite** `#38BDF8` `●`, **Constraints / Ward Golem** `#F472B6` `⬡`, **Verification / Critic Wisp** `#34D399` `▲`. |
| **Arcane Focus Slow-Mo** | Doc 01 used `0.2x`/`0.15x`; Doc 02 used `0.25x`/`0.05x`. | **`0.2x`** during Zones 2–3 active combat (`6.0s` Focus Budget), **`0.05x`** during Zone 1 Tutorial (unlimited budget), and **`0.0x` (full pause)** in **Classroom Silent Mode** or while the Summoning Shrine drawer is open. |
| **Mana & Cast Math** | Doc 01 used `-20 MP` / `2.0x` crit; Doc 02 used `-15 MP` / `1.6x` crit. | Max `100 MP`, regen `+12/s` (paused in Arcane Focus). Base cast `-15 MP` (`+8 MP` "Wordy Drain" badge if `>35` words). **`>=0.85` Critical Clarity:** `1.8x` (`2.0x` in Swarm Resonance), `+10 MP` refund, `+35 XP`, `60ms` hit-stop. **`0.55–0.84` Solid Spell:** `1.0x`, `+20 XP`. **`<0.55` Miscast:** `0` impact (harmless boop), `+5 Experiment XP`, spawns goofy Ambiguity Imp (max 2). |
| **Zone 2 & Zone 3 Roster** | Doc 02 used a "Moss Golem" example; Docs 01/03/05 use Ambiguity Imps, Mirage Decoys, and Hallucination Hydra. | **Zone 1:** Archmage Mentor, Training Dummy, 1 A/B Tutorial Imp, Mini-Pedestal (unlocks Scout). **Zone 2:** Summoning Shrine (unlocks Ward & Critic) + Wave 1 (4 Ambiguity Imps), Wave 2 (3 Imps + 2 shadowless Mirage Decoys). **Zone 3:** **Hallucination Hydra** (`300` Resolve / 3 crowns) — 3 plush heads (Tall-Tale, Mirage, Ramble); 1 Real Core (ground shadow + collar rune) + 2 shimmering Mirages shuffling every `10s`; 4-beat Swarm Resonance loop tames it into a sleeping pocket-dragon. |
| **Backend Endpoints** | Doc 02 defined `/api/health` + `/api/cast`; Doc 03 added `/api/familiar-eval`. | Implement all three: `GET /api/health`, `POST /api/cast`, and `POST /api/familiar-eval` (sharing the same `decisionsService.js` + Simulator pipeline). |
| **Shared Module Format** | `package.json` runs `node server/index.js` directly (ESM, no `tsx`); `src/` is TS/Vite. | Keep `server/` and `shared/` as pure **Node ESM `.js`** (with `shared/types.ts` for frontend TypeScript types). Update `tsconfig.json` with `"allowJs": true` and `"include": ["src", "shared"]`. Zero new dependencies required. |
| **Cloud Run Container** | Existing `Dockerfile` is a static `nginx:alpine` stub. | Replace with a **multi-stage Node 22 Alpine `Dockerfile`** that runs `vite build` and starts `node server/index.js` on `PORT=8080`, serving both `/api/*` and static `dist/`. Remove `nginx.conf` from deployment path. |

---

## 2. System Architecture & Data Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ BROWSER (React 19 + Vite 6 + HTML5 2D Canvas @ 60fps)                   │
│                                                                         │
│  [useVoiceCaster] ── 0ms Tier 1 ──► shared/promptEvaluator.js           │
│   • Hold Space (Web Speech API)       • Live 4-Rune pill glow           │
│   • Enter (Silent text + chips)       • Duolingo phrase underlines      │
│   • Arcane Focus timeScale lerp                                         │
│         │                                                               │
│         ├── POST /api/cast (headers: x-gemini-api-key?, x-cast-mode?)   │
│         ├── POST /api/familiar-eval (Shrine Architect Mode)             │
│         ▼                                                               │
│  [GameEngine (Canvas 2D)] ◄──── React HUD / Shrine / Settings Overlay   │
│   • 3-Zone World, Player, Imps, Mirage Decoys, Hallucination Hydra      │
│   • FamiliarSystem (Scout ●, Ward ⬡, Critic ▲ + Swarm Blackboard)       │
│   • Procedural Storybook Sprites + Particles + Sound-Off Visual Ripples │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ HTTP JSON (Vite proxy :5173 → :3001;
                                  │            Same-origin :8080 in prod)
┌─────────────────────────────────▼───────────────────────────────────────┐
│ EXPRESS BACKEND (server/index.js — Node 22 ESM, serves dist/ in prod)   │
│                                                                         │
│  [decisionsService.js]                                                  │
│   1. Resolve key: req.header('x-gemini-api-key') || env.GEMINI_API_KEY  │
│   2. If mode === 'simulator' or no key → shared/promptEvaluator.js (<5ms)│
│   3. Else → gemini-decision-1 (v1beta/decisions, 0 output tokens, 4s TO)│
│   4. Optional miscast tip → gemini-3.5-flash-lite (700ms TO, fallback)  │
│   5. Any API error/timeout → graceful auto-fallback to Simulator        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Engine ↔ React State Boundary (Collision-Free)
- **Canvas owns 60fps simulation** (`src/game/engine.ts`): positions, physics, AI, projectiles, particles, camera, hit-stop, and rendering. React NEVER re-renders at 60fps.
- **Throttled HUD snapshot (`~10Hz` or on discrete events):** `GameEngine` emits immutable `HudSnapshot` objects (Resolve hearts, Mana, XP/Level, Zone, Boss Resolve, Familiar states, Caption toast, Interact prompt) to `App.tsx`.
- **Imperative commands from React → Engine:** `engine.setArcaneFocus(active)`, `engine.applyCastResult(castResponse)`, `engine.updateFamiliarConfig(config)`, `engine.jumpToZone(zoneId)`, `engine.setClassroomSettings(opts)`.

---

## 3. Exact File Tree & Module Boundaries

Each worker/phase owns a disjoint slice of files:

```text
/
├── index.html                          # Fonts (Cinzel, Inter, JetBrains Mono) + mount
├── package.json                        # Scripts: dev, build, start (no new deps needed)
├── tsconfig.json                       # Add "allowJs": true, include ["src", "shared"]
├── vite.config.ts                      # Proxy /api -> http://localhost:3001
├── Dockerfile                          # Multi-stage Node 22 Alpine (build dist + Express)
├── .dockerignore                       # node_modules, research/, .env, .git
├── infra/
│   ├── deploy-cloud-run.sh             # Cloud Run deploy (--min-instances=0, guardrails)
│   └── teardown.sh                     # Cleanly deletes Cloud Run service & Artifact image
│
├── shared/                             # Pure ESM .js imported by BOTH server/ and src/
│   ├── constants.js                    # Habit weights, thresholds, preset Familiar configs
│   ├── promptEvaluator.js              # Deterministic 0ms/5ms Simulator + highlight spans
│   └── types.ts                        # Shared TS interfaces (CastRequest/Response, FamiliarSwarmConfig)
│
├── server/                             # Node/Express backend (ESM .js)
│   ├── index.js                        # Express app, JSON middleware, CORS, /api routes, dist/ static
│   ├── routes/
│   │   └── cast.js                     # GET /api/health, POST /api/cast, POST /api/familiar-eval
│   └── services/
│       └── decisionsService.js         # gemini-decision-1 (SDK + REST fallback) + gemini-3.5-flash-lite tips
│
└── src/
    ├── main.tsx                        # React mount
    ├── index.css                       # Doc 05 CSS custom properties, typography, WCAG focus rings
    ├── App.tsx                         # Top-level layout: Canvas + HUD + Modals + Audio/Caption bridge
    ├── hooks/
    │   ├── useVoiceCaster.ts           # Web Speech API, Hold-Space 180ms grace, Enter fallback, /api/cast
    │   └── useSettings.ts              # localStorage persistence (BYOK key, Classroom Silent Mode, Reduced Motion)
    ├── game/
    │   ├── types.ts                    # Internal Canvas entity/world types & HudSnapshot
    │   ├── palette.ts                  # Doc 05 Canvas hex tokens + quadruple-encoded Rune shapes
    │   ├── world.ts                    # 3-Zone geometry (Observatory, Courtyard, Hydra Arena), pillars, archways
    │   ├── sprites.ts                  # Procedural 2D Canvas drawers (Wizard, Archmage, Dummy, Imps, Hydra, Familiars)
    │   ├── familiars.ts                # Spring-damped orbit, 6-state machine, Swarm Blackboard, 5 funny misbehaviors
    │   ├── bossHydra.ts                # 3-Crown Hallucination Hydra, 10s head shuffle, 4-beat Swarm Resonance
    │   ├── effects.ts                  # Particles, confetti poofs, sound-off visual ripples, floating callouts
    │   ├── sfx.ts                      # Optional lightweight Web Audio synth chimes (respects Mute toggle)
    │   └── engine.ts                   # Main 60fps loop, WASD/Shift/E input, Zone 1 tutorial state machine, combat
    └── components/
        ├── HudTopBar.tsx               # Resolve Hearts, Mana, Lv/XP, Zone Jump, Engine Mode Badge, Settings/Cc/Mute
        ├── SpellCastBar.tsx            # Bottom Duolingo-style 4-Rune pills, live highlighted transcript, text input, Quick-Cast chips
        ├── CaptionToast.tsx            # Always-on sound-off 1-line Archmage / Familiar coach strip
        ├── ShrineModal.tsx             # Summoning Shrine: Guided Presets + Chips + Architect freeform mode
        ├── SettingsModal.tsx           # Classroom toggles + Advanced Settings BYOK (`GEMINI_API_KEY` + mode selector)
        └── VictoryModal.tsx            # 4-Habit Mastery breakdown, Rank, Classroom Summary, Play Again / Sandbox
```

---

## 4. Advanced Settings BYOK & Out-of-the-Box Simulator Mode

### Zero-Friction Demo Simulator (Default Out of the Box)
- If `process.env.GEMINI_API_KEY` is unset **and** no BYOK key is saved in the browser, `GET /api/health` returns `{ ok: true, serverKeyConfigured: false, defaultMode: "simulator" }`.
- The top HUD shows a clean, non-alarming pill: **`Simulator Mode`** (clicking it opens Settings).
- Every feature — Zone 1 A/B guardrail demo, Duolingo live rune highlights, Zone 2 Shrine presets & freeform Architect Mode, Zone 3 Hydra Swarm Resonance — works **100% deterministically in `<5ms`** via `shared/promptEvaluator.js`.

### Advanced Settings BYOK Security & UX (`SettingsModal.tsx`)
1. **Browser Storage:** User enters their Gemini API key in a masked password input (`localStorage` key: `gg_byok_gemini_key`, cleared via a 1-click **"Clear Key"** button). Also includes a mode selector: `Auto (Live if key set)` | `Force Simulator` | `Live Gemini Only`, plus an **"AI Miscast Tips (`gemini-3.5-flash-lite`)"** opt-in toggle (default OFF for max speed).
2. **Transport Hygiene:** Sent only in the `x-gemini-api-key` HTTP request header to `/api/cast` and `/api/familiar-eval` — never in query strings or request bodies.
3. **Server Zero-Logging Rule (`server/routes/cast.js`):**
   - Express reads `const apiKey = req.header("x-gemini-api-key")?.trim() || process.env.GEMINI_API_KEY || "";`
   - **NEVER** log `req.headers`, `apiKey`, or raw SDK error objects that may echo headers. Log only `{ route, engine, latencyMs, fallbackReason }`.
   - On invalid key (`401`/`403`), quota (`429`), or timeout (`4000ms`), backend automatically degrades to Simulator and returns `fallbackReason: "api_error" | "api_timeout"` so gameplay never crashes, while the HUD shows a gentle toast (*"Switched to Simulator Mode — check API key in Settings"*).
4. **Live Connection Test:** Settings modal includes a **"Test Key"** button calling `POST /api/cast` with a tiny probe prompt so teachers/adults can verify `gemini-decision-1` connectivity in 1 click.

---

## 5. Cloud Run Deployment Blueprint & `$5` Scale-to-Zero Guardrails

### Multi-Stage `Dockerfile` (Replaces Static Nginx Stub)
```dockerfile
# Stage 1: Build Vite frontend
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY shared ./shared
COPY src ./src
RUN npm run build

# Stage 2: Minimal production runtime (Express serves /api/* + dist/)
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY shared ./shared
COPY server ./server
COPY --from=builder /app/dist ./dist
EXPOSE 8080
USER node
CMD ["node", "server/index.js"]
```

### Scale-to-Zero & `$5` Budget Guardrail (`infra/deploy-cloud-run.sh`)
- **`--min-instances=0`** (true scale-to-zero when idle: `$0` resting cost).
- **`--max-instances=2`** + **`--concurrency=80`** + **`--cpu=1`** + **`--memory=512Mi`** + **`--timeout=15s`** (caps burst spend well below `$5/mo`, fits comfortably inside Cloud Run free tier).
- **`--cpu-throttling`** (request-based billing only; no idle CPU charges).
- **`--set-env-vars="NODE_ENV=production"`** — leave `GEMINI_API_KEY` unset in public demo deployments (so visitors use Simulator or their own BYOK key), or mount via Secret Manager if hosting a private workshop.

```bash
#!/usr/bin/env bash
set -euo pipefail
SERVICE_NAME="${SERVICE_NAME:-genie-grimoire}"
REGION="${REGION:-us-central1}"
PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"

gcloud run deploy "$SERVICE_NAME" \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --source . \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=2 \
  --concurrency=80 \
  --cpu=1 \
  --memory=512Mi \
  --timeout=15s \
  --cpu-throttling \
  --set-env-vars="NODE_ENV=production"
```

### Teardown Script (`infra/teardown.sh`)
```bash
#!/usr/bin/env bash
set -euo pipefail
SERVICE_NAME="${SERVICE_NAME:-genie-grimoire}"
REGION="${REGION:-us-central1}"
PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"

gcloud run services delete "$SERVICE_NAME" \
  --project "$PROJECT_ID" --region "$REGION" --quiet
echo "Deleted Cloud Run service $SERVICE_NAME in $REGION."
```

---

## 6. Phased 1-Day Build & Verification Checklist

Execute in 4 tight phases (~6–7 hours total) with clear verification gates:

### Phase 1: Shared Core & Express API (~1.5h)
- [ ] Update `tsconfig.json` (`allowJs: true`, include `shared`).
- [ ] Build `shared/constants.js`, `shared/promptEvaluator.js`, `shared/types.ts`.
- [ ] Build `server/services/decisionsService.js` (`gemini-decision-1` `v1beta/decisions` + optional `gemini-3.5-flash-lite` tips + Simulator fallback) and `server/routes/cast.js` (`/api/health`, `/api/cast`, `/api/familiar-eval`).
- [ ] Build `server/index.js` (serves `/api/*` + `dist/` in production on `process.env.PORT || 3001`).
- **Gate 1 Verify:** `curl /api/health` returns `200`; `POST /api/cast` with `"Do something"` returns `miscast` (`<0.55`), and with a full 4-habit prompt returns `critical` (`>=0.85`) in `<10ms` (Simulator) and live when key supplied.

### Phase 2: 2D Canvas Engine, Procedural Sprites & Familiars (~2h)
- [ ] Implement `src/game/palette.ts`, `world.ts` (3 zones + archways + pillars), `sprites.ts` (Wizard, Archmage, Dummy, Scout, Ward, Critic, Imps, Mirage Decoys, Hallucination Hydra).
- [ ] Implement `src/game/familiars.ts` (spring orbit, 6-state machine, Swarm Blackboard, 5 funny misbehaviors) and `bossHydra.ts` (3 crowns, 10s head shuffle, 4-beat Swarm Resonance).
- [ ] Implement `src/game/effects.ts`, `sfx.ts`, and `engine.ts` (WASD/Arrows, `Shift` hop, `E` interact, Arcane Focus slow-mo, Zone 1 4-step guided tutorial, Zone 2 waves, Zone 3 boss).
- **Gate 2 Verify:** Smooth 60fps Canvas movement across all 3 zones; Scout/Ward/Critic visibly act and demonstrate funny misbehaviors in Chaos Mode; Hydra tames into sleeping pocket-dragon on 3rd crown.

### Phase 3: Duolingo Voice/Text UI, Shrine & Settings (~1.5h)
- [ ] Implement `src/index.css` (Doc 05 tokens + WCAG AA focus rings + Reduced Motion).
- [ ] Build `useSettings.ts` and `useVoiceCaster.ts` (Hold `Space` Web Speech API with `180ms` grace, `Enter` silent text fallback, Quick-Cast chips, live 0ms Rune highlighting).
- [ ] Build `HudTopBar.tsx`, `SpellCastBar.tsx`, `CaptionToast.tsx`, `ShrineModal.tsx` (Guided Presets + Chaos toggle + Architect freeform mode), `SettingsModal.tsx` (BYOK + Classroom toggles), `VictoryModal.tsx`, and wire `App.tsx`.
- **Gate 3 Verify:** Full playthrough in **Silent Mode** (keyboard only, sound muted) AND **Voice Mode**; Zone 1 tutorial completes in `<90s`; Shrine presets & freeform rules immediately alter Canvas Familiar behavior; BYOK key never appears in server logs.

### Phase 4: Production Build, Docker & Cloud Run Readiness (~1h)
- [ ] Replace `Dockerfile`, add `.dockerignore`, `infra/deploy-cloud-run.sh`, and `infra/teardown.sh`.
- [ ] Run `npx tsc --noEmit && npm run build`, then verify `NODE_ENV=production PORT=8080 node server/index.js` serves the complete app on `http://localhost:8080`.
- [ ] Optional: `docker build -t genie-grimoire .` smoke test + Cloud Run deploy when ready.
- **Gate 4 Verify:** Zero TypeScript errors, clean production bundle, `/api/health` + gameplay verified on `:8080` with zero console errors.
