# Genie Grimoire

**Teach AI principles that last, not buttons that expire.**

Genie Grimoire is a calm, 20-minute browser RPG inspired by *Zelda*, *Heroes of Might and Magic*, and *Slay the Spire*. Players speak or type plain-English spells in turn-based tactical battles—building four universal AI habits and multi-agent teamwork skills that transfer directly to Gemini, Copilot, ChatGPT, Claude, or any future tool.

> **Live Demo:** [https://genie-grimoire-427879760293.asia-southeast1.run.app](https://genie-grimoire-427879760293.asia-southeast1.run.app)  
> **Documentation Site (GitHub Pages):** [https://vokativ.github.io/build-with-gemini-2026-12-05/](https://vokativ.github.io/build-with-gemini-2026-12-05/)

![Stage 1 Observatory Meadow tactical battle with real Straw Dummy, shadowless Mirage Dummy, near-hero tip, and 2-row command dock](docs/screenshots/battle-tutorial.png)

*Visual cause-and-effect beats slide decks: the real Straw Dummy casts a dark ground shadow, the Mirage Dummy floats with none, a short coaching tip appears right beside the hero, and four colored habit gems light up live as you type.*

---

## GitHub Repository Settings (Copy-Paste Ready)

- **Suggested Description:**
  > Calm 20-minute browser RPG that teaches universal AI prompting habits and multi-agent teamwork through visual tactical play—built for teams, HR training, and classrooms.
- **Suggested Topics:**
  `ai-literacy` `prompt-engineering` `multi-agent` `gemini-api` `educational-game` `browser-rpg` `corporate-training` `edtech` `typescript` `react`

---

## Guides for Every Audience

All guides live under [`docs/`](docs/index.html) as zero-build static HTML pages ready for GitHub Pages:

| Audience | Guide | What You'll Find |
| :--- | :--- | :--- |
| **Everyone** | **[Overview Hub](docs/index.html)** | Plain-English explanation of why universal AI principles and visual tactical play work, plus a code overview. |
| **C-Level Leaders** | **[For Executives](docs/executives.html)** | How safe-sandbox practice cuts operational risk, speeds up real AI adoption, and pays back a 20-minute rollout. |
| **HR & L&D Teams** | **[For HR & Training](docs/hr-training.html)** | Interactive 25 / 100 / 500-employee cost estimator and a **1-click copy-paste email to IT**. |
| **Educators** | **[For Teachers](docs/teachers.html)** & **[Lesson Script](docs/teacher-guide.html)** | Why calm turn-based play works in mixed-age classrooms, Silent Mode, zero-login privacy, and a printable 20–30 min script. |
| **IT & Developers** | **[IT Setup & Self-Hosting Guide](docs/setup-guide.html)** | Local quickstart, Docker/Cloud Run scale-to-zero deploy, Gemini API key steps, and Zero-Cost Simulator Mode. |

---

## Visual Tour: Why Spatial Learning Sticks

Human memory locks onto space and immediate consequence far faster than bullet points on a slide.

| Sunlit Overworld (Stage 1 Meadow) | Tactical Battle (Real vs. Mirage Shadows) |
| :---: | :---: |
| ![Overworld Meadow](docs/screenshots/overworld-meadow.png) | ![Stage 1 Tactical Battle](docs/screenshots/battle-tutorial.png) |
| *A welcoming top-down meadow with a friendly Archmage mentor and zero walls of text.* | *Near-hero coaching bubbles and unmistakable ground shadows teach verification at a glance.* |

| Multi-Agent Swarm & Guardrails (Stage 3 Ruins) | Hallucination Hydra Boss (Stage 4 Temple) |
| :---: | :---: |
| ![Stage 3 Swarm Lab](docs/screenshots/battle-swarm-lab.png) | ![Stage 4 Hydra Boss](docs/screenshots/battle-hydra-boss.png) |
| *Coordinate **Scout**, **Critic**, and **Ward** to strike the Real Imp without harming the allied Crystal Lantern.* | *Combine all 4 habits and 3 synced Familiars in a calm finale, then download a PNG Mastery Badge.* |

---

## Principles Over Tools

Software menus change every quarter. Good AI habits last for years. Every spell in Genie Grimoire practices four universal rules:

1. **Clear Goal** — State the exact outcome you want instead of leaving the AI to guess.
2. **Context Pointing** — Point to what is actually in front of you (the real target, the right constraint).
3. **Constraints & Guardrails** — Set explicit boundaries (e.g., *"moves with me and doesn't hurt me"*, *"avoid the Crystal Lantern"*).
4. **Verification** — Check shadows and evidence to spot fake **Mirages** before committing.

In Stages 2–4, players stop asking one AI to do everything. They orchestrate three specialized helpers—**Scout** (context), **Ward** (guardrails), and **Critic** (verification)—mirroring modern multi-agent enterprise workflows.

---

## Under the Hood: Elements of the Game Code

Genie Grimoire is a clean, modular TypeScript + React + Express app with no heavy 3D engine and no database:

```text
├── src/game/
│   ├── battleArena.ts        # Turn-based tactical arena, 4 painted backdrops, articulated Hydra boss, near-hero tips
│   ├── sprites.ts & world.ts # Sunlit 2D Canvas overworld, stone paths, hero, dummy, and Familiar sprites
│   ├── sfx.ts                # Crossfading 4 bundled RPG music tracks + pre-recorded wizard voice playback
│   └── engine.ts             # Main 60fps game loop, input handling, and zone progression
├── src/components/
│   ├── HudTopBar.tsx         # Slim top status bar, Zone Jump tabs, and Sim/Live badge
│   ├── SpellCastBar.tsx      # Slay-the-Spire style 2-row command dock (starter cards + 4 live habit gems)
│   ├── ShrineModal.tsx       # Familiar swarm configuration & Chaos Mode demo
│   └── VictoryModal.tsx      # Downloadable 900×520 PNG Wizard Mastery Badge export
├── shared/
│   └── promptEvaluator.js    # <2ms deterministic 4-habit scorer powering live gems & 100% offline Simulator Mode
├── server/services/
│   ├── decisionsService.js   # Optional live Gemini spell & familiar scoring
│   ├── coachService.js       # Optional plain-English post-zone coaching
│   ├── ttsService.js         # Optional dynamic wizard voice (with LRU cache)
│   └── avatarService.js      # 100% opt-in photo-to-wizard portrait (never saved to disk)
└── public/
    ├── assets/battle/        # Bundled painted backgrounds for all 4 zones
    └── audio/                # Bundled orchestral BGM tracks & pre-recorded Archmage voice clips
```

---

## Quickstart (2 Minutes)

**Requires:** Node.js 20+ and any modern browser (Chrome/Edge for voice casting; all browsers work in Silent Keyboard Mode).

```bash
git clone https://github.com/vokativ/build-with-gemini-2026-12-05.git
cd build-with-gemini-2026-12-05
npm install
npm run dev
```

- **Zero-Cost Simulator Mode (Default):** Leave `GEMINI_API_KEY` blank. Every stage, guardrail lesson, swarm trial, and boss phase runs locally with `$0` API spend and zero data leaving your network.
- **Live Gemini API Mode (Optional):** Get a key at [Google AI Studio](https://aistudio.google.com/apikey), copy `.env.example` to `.env`, and set `GEMINI_API_KEY=...` (or paste it in-game under **Settings → BYOK**).
- **Production build:** `npm run build && npm start` (serves on port `8080`).

---

## Cost Summary (Pilot to Company-Wide)

All painted art, orchestral music, and core wizard narration clips are already bundled in the repo—there are **zero recurring art or music generation fees**.

| Mode | 25 Learners | 100 Learners | 500 Learners | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Offline Simulator Mode** | **$0** | **$0** | **$0** | Runs locally or on static/internal hosting. Zero external API calls. |
| **Live Gemini Flash API** | **< $0.25** | **< $1** | **$1–$5** | ~20–30 short text evaluations per learner (fractions of a cent each). |
| **Cloud Run Hosting** | **~$0–$1/mo** | **~$0–$2/mo** | **~$1–$5/mo** | Pre-configured scale-to-zero (`--min-instances=0`, `512Mi` RAM). |

### Deploy to Google Cloud Run (Scale-to-Zero)

```bash
gcloud auth login
PROJECT_ID=your-gcp-project-id REGION=asia-southeast1 ./infra/deploy-cloud-run.sh
```

See **[docs/setup-guide.html](docs/setup-guide.html)** for the full IT checklist and AI-assistant preflight prompt.
