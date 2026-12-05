# Self-Hosting, Prerequisites & AI Coding Tool Setup Guide

Copied or forked **Genie Grimoire** and opened it in an AI coding tool (Antigravity, Cursor, Claude Code, Gemini CLI, Windsurf, Copilot, etc.)? Start here to check your environment in 60 seconds and run locally or on your own Google Cloud Run instance.

---

## 1. Copy-Paste AI Preflight Prompt

Paste the prompt below directly into your AI coding assistant inside this workspace to verify everything automatically:

```text
Please run a quick preflight check for Genie Grimoire in this repository:
1. Check `node -v` (needs Node.js >= 20) and `npm -v`.
2. Check if `node_modules/` is installed; if not, tell me to run `npm install`.
3. Check whether `.env` exists and whether `GEMINI_API_KEY` is set (NEVER print or echo the key value — only report "configured" or "missing"). Confirm `.env` is ignored by `.gitignore`.
4. Check if `gcloud --version` is installed and authenticated (optional — only needed for Cloud Run deployment).
5. Remind me that Chromium-based browsers (Chrome/Edge) support Web Speech voice casting, while all browsers work in Silent Keyboard Mode.
Summarize what is ready and any exact next command I should run.
```

---

## 2. Software & Component Checklist

| Component | Required? | Purpose | How to Check |
| :--- | :---: | :--- | :--- |
| **Node.js 20+** (22 recommended) | **Required** (local run) | Runs the Vite dev server and Express API backend | `node -v` |
| **npm 9+** | **Required** (local run) | Installs project dependencies (`package.json`) | `npm -v` |
| **Modern Web Browser** | **Required** | Plays the 2D Canvas RPG. Chrome/Edge recommended for live voice casting; Firefox/Safari work great in **Silent Keyboard Mode**. | Open `http://localhost:5173` (dev) or `:8080` (prod) |
| **Gemini API Key** (`GEMINI_API_KEY`) | **Optional** | Enables Live Gemini spell evaluation, wizard voice (TTS), zone coaching, and optional wizard avatar generation. Without it, the app runs cleanly in **Zero-Key Simulator Mode**. | See Section 3 below |
| **Google Cloud CLI (`gcloud`)** | **Optional** | Only needed if you want to deploy your own public copy to Google Cloud Run. | `gcloud --version` |
| **Microphone & Webcam** | **Optional** | Mic enables Tap/Hold `Space` voice casting; Webcam enables the 100% opt-in Photo-to-Wizard Avatar creator. Both can be skipped completely. | Browser permission prompt |

---

## 3. How to Get a Gemini API Key from Google AI Studio

Creating a Gemini API key takes under a minute:

- **Direct API Key Dashboard:** [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- **Official Documentation:** [https://ai.google.dev/gemini-api/docs/api-key](https://ai.google.dev/gemini-api/docs/api-key)
- **Official Video Walkthrough (Google Cloud):** [Get Your Gemini API Key in Google AI Studio EASY Tutorial (YouTube)](https://www.youtube.com/watch?v=JdKcFCLotZY)

### Step-by-Step
1. Open **[Google AI Studio API Keys](https://aistudio.google.com/apikey)** and sign in with your Google account.
2. Accept the Terms of Service if prompted.
3. Click **Create API key** (in a new project or an existing Google Cloud project).
4. Copy the generated key (`AIza...`).
5. **Keep it private:** Never commit `.env` or paste your key into public code. This repository's `.gitignore` already excludes `.env` and `.env.*`.

---

## 4. Three Ways to Run (+ Zero-Key Simulator Mode)

### Option A — Instant Browser BYOK (No Server Setup Needed)
Play the hosted demo right away at **[https://genie-grimoire-427879760293.asia-southeast1.run.app](https://genie-grimoire-427879760293.asia-southeast1.run.app)**, or run locally without a `.env` file:
1. Open **Settings** (`Esc` or click the gear icon ⚙️ in the top bar).
2. Paste your `GEMINI_API_KEY` into the **Bring Your Own Key (BYOK)** field.
3. Your key stays in your browser (`localStorage`) and is forwarded per-request via header — never written to disk on the server.

![Genie Grimoire Chapter 1 Scroll with Element, Spirit Animal, and Voice Conduit](screenshots/01-chapter1-scroll.png)

### Option B — Local Development with `.env`
```bash
cp .env.example .env
# Edit .env and set: GEMINI_API_KEY=your_key_here
npm install
npm run dev
```
- Starts the Express API server (`server/index.js`) and Vite frontend (`vite`) together.
- To test the production build locally on port `8080`:
  ```bash
  npm run build
  npm start
  ```

### Option C — Deploy to Your Own Google Cloud Run
This repo includes a single-command Cloud Run deploy script with strict **scale-to-zero** cost guardrails (`--min-instances=0`, `--max-instances=2`, `--cpu=1`, `--memory=512Mi`, `--timeout=15s`, `--cpu-throttling`):
```bash
gcloud auth login
PROJECT_ID=your-gcp-project-id REGION=asia-southeast1 ./infra/deploy-cloud-run.sh
```
- If `GEMINI_API_KEY` is in your shell environment or local `.env`, the script configures it automatically on the Cloud Run service.
- If omitted, Cloud Run deploys cleanly in **Simulator / BYOK mode**.
- To tear down the service later, see [`infra/teardown.sh`](../infra/teardown.sh).

### Zero-Key Offline Simulator Mode
No API key at all? Just run `npm install && npm run dev` without setting `GEMINI_API_KEY`. Every zone, elemental spell, Protection Ring guardrail lesson, Familiar Dojo stage, and Hydra boss phase works out of the box using the built-in deterministic **Arcane Simulator**, browser speech synthesis fallback, and offline everyday-English coaching templates.

![Summoning Shrine Familiar Console](screenshots/05-summoning-shrine.png)

---

## 5. Gemini Models Used & How to Opt Out

Genie Grimoire uses five specialized Gemini models when Live Mode is active, each with graceful fallbacks:

| Model ID | Endpoint | Role in Genie Grimoire | Fallback / Opt-Out |
| :--- | :--- | :--- | :--- |
| **`gemini-decision-1`** | `POST /api/cast`, `POST /api/familiar-eval` | Zero-output-token evaluator scoring the 4 AI Prompting Habits and Familiar Swarm rules with minimal latency. | Toggle **Force Simulator (Opt-Out)** in Settings ⚙️. |
| **`gemini-3.5-flash-lite`** | `POST /api/cast`, `POST /api/zone-coach` | Generates warm, 1–2 sentence Gandalf/Dumbledore coaching tips on miscasts/solid casts, and serves as fallback for after-zone coaching. | Toggle **AI Coaching Tips (Gemini)** off in Settings ⚙️. |
| **`gemini-3.8-flash-lite-tts`** | `POST /api/tts` | Streams expressive wise-wizard Archmage narration (`Algenib`, `en-GB`), with LRU caching and `gemini-3.8-flash-tts` fallback. | Toggle **Archmage Voice Hints** off in Settings ⚙️ (falls back to browser speech or silent captions). |
| **`gemini-4-neon`** | `POST /api/zone-coach` | Powers the opt-in **After-Zone Plain-English Coach** reviewing your zone casts in everyday, jargon-free English. | 100% opt-in (click **Skip -> Next Zone** anytime). |
| **`gemini-2.5-flash-image`** | `POST /api/avatar` | Powers the optional **Photo-to-Wizard Avatar Creator** (`gemini-3.1-flash-image-preview` fallback) turning a selfie into a stylized fantasy portrait. | 100% opt-in; user photos are never logged or saved to disk on the server. |
