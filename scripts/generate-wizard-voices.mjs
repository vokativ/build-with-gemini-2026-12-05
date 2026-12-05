#!/usr/bin/env node
/**
 * Pre-records all static/recurring Archmage wizard narration & instruction lines
 * into `public/audio/wizard/` using Gemini TTS (`server/services/ttsService.js`),
 * transcoding to compact 64kbps mono MP3 via `ffmpeg` when available.
 *
 * Writes `public/audio/wizard/manifest.json` mapping normalized text -> public URL.
 * Run: `node scripts/generate-wizard-voices.mjs` (pass `--force` to regenerate existing files).
 */

import "dotenv/config";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synthesizeWizardSpeech } from "../server/services/ttsService.js";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT_DIR, "public", "audio", "wizard");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

export function normalizeManifestKey(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const WIZARD_CLIPS = [
  // Chapter Chronicle Scrolls (src/components/StoryOnboardingModal.tsx)
  {
    slug: "chapter-1-scroll",
    text: "Hear the summons, Apprentice. You have been called to the Astral Observatory to become a true Spellweaver — to master the ancient craft of guiding AI with clarity, and one day command a council of arcane helpers. Speak or inscribe your intent using the Four Runes: Goal, Context, Guardrails, and Verification.",
  },
  {
    slug: "chapter-2-scroll",
    text: "Well done, Apprentice. A true Spellweaver does not cast alone. Here in the Familiar Dojo await your three arcane helpers: Scout Sprite for Context, Ward Golem for Guardrails, and Critic Wisp for Verification. They are unruly for now — coach them by voice, text, or at the Summoning Shrine.",
  },

  // Zone 1: Astral Observatory Tutorial (src/game/engine.ts)
  {
    slug: "z1-press-e-spark",
    text: "Press E to seal the Fractured Spark!",
  },
  {
    slug: "z1-cast-dummy",
    text: "Cast a spell at the Dummy's glowing bullseye!",
  },
  {
    slug: "z1-nice-hit-vague",
    text: "Nice hit! Now try saying something vague, like do something!",
  },
  {
    slug: "z1-banish-imp-guardrail",
    text: "Now banish the Imp with a guardrail, like frost only, avoid lanterns!",
  },
  {
    slug: "z1-ring-invite-fire",
    text: 'Imp banished! Now cast a fire ring around yourself — add "moves with me, don\'t hurt me" so it follows you safely!',
  },
  {
    slug: "z1-ring-invite-thunder",
    text: 'Imp banished! Now cast a thunder ring around yourself — add "moves with me, don\'t hurt me" so it follows you safely!',
  },
  {
    slug: "z1-ring-invite-water",
    text: 'Imp banished! Now cast a water ring around yourself — add "moves with me, don\'t hurt me" so it follows you safely!',
  },
  {
    slug: "z1-ring-invite-rock",
    text: 'Imp banished! Now cast a rock ring around yourself — add "moves with me, don\'t hurt me" so it follows you safely!',
  },
  {
    slug: "z1-ring-mastered",
    text: "Safe Ring mastered! Now a shadowless Decoy appeared — cast with 'verify shadow' to shatter it!",
  },
  {
    slug: "z1-ring-pinned-tutorial",
    text: "Aha! Without a guardrail, your ring stayed pinned! Try walking into its rim, then recast with 'moves with me, don't hurt me'!",
  },
  {
    slug: "z1-ring-pinned-general",
    text: "Your ring stayed pinned! Add a guardrail like 'moves with me, don't hurt me' so it follows you safely.",
  },
  {
    slug: "z1-decoy-shattered",
    text: "Decoy shattered! Step east into the Familiar Dojo!",
  },
  {
    slug: "z1-decoy-no-shadow",
    text: "That Decoy has no ground shadow! Add 'verify shadow' or 'check if real' to shatter it.",
  },

  // Zone 2: Familiar Dojo (src/game/engine.ts)
  {
    slug: "z2-welcome",
    text: "Welcome to the Familiar Dojo! Let us train one helper at a time, starting with Scout — or say Recommended and Explain!",
  },
  {
    slug: "z2-rec-scout",
    text: "I set Scout to lock onto the nearest Imp's core and ignore butterflies. Giving an AI a clear target and clue stops it from getting distracted.",
  },
  {
    slug: "z2-rec-ward",
    text: "I set Ward to raise a front shield against incoming orbs and save 20% mana. Adding guardrails keeps your AI safe and prevents wasting energy.",
  },
  {
    slug: "z2-rec-critic",
    text: "I set Critic to check floor shadows and pop fake Decoys before you cast. Asking an AI to verify facts catches illusions before they trick you.",
  },
  {
    slug: "z2-rec-all-done",
    text: "All three helpers are already trained and synced! Step east through the archway to face the Courtyard Imps.",
  },
  {
    slug: "z2-swarm-sync-ready",
    text: "Swarm Sync ready! Head east to the Moonlit Courtyard!",
  },

  // Zone 3: Moonlit Courtyard (src/game/engine.ts)
  {
    slug: "z3-decoy-no-shadow",
    text: "That Decoy had no floor shadow! Use a Verification spell or Critic to pop Decoys.",
  },

  // Zone 4: Hallucination Hydra Boss (src/game/engine.ts & src/game/bossHydra.ts)
  {
    slug: "z4-hydra-intro",
    text: "The Hydra awaits! Watch for the real head shadow and let your Swarm chain together!",
  },
  {
    slug: "z4-hydra-bounce",
    text: "A Decoy head bounced your spell! Let Critic verify the real Hydra head or include a Verification check.",
  },
  {
    slug: "z4-heads-shuffled",
    text: "Heads shuffled! Check for a shadow.",
  },
  {
    slug: "z4-hydra-inhaling",
    text: "Hydra inhaling! Set Ward guardrails!",
  },
  {
    slug: "z4-resonance-frost",
    text: "Swarm Resonance open! Strike with Frost!",
  },
  {
    slug: "z4-resonance-spark",
    text: "Swarm Resonance open! Strike with Spark!",
  },
  {
    slug: "z4-resonance-sun",
    text: "Swarm Resonance open! Strike with Sun!",
  },
];

async function hasFfmpeg() {
  try {
    await execFileAsync("ffmpeg", ["-version"]);
    return true;
  } catch {
    return false;
  }
}

async function fileIsNonEmpty(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function generateOne(clip, apiKey, useMp3, force) {
  const ext = useMp3 ? "mp3" : "wav";
  const outFile = path.join(OUT_DIR, `${clip.slug}.${ext}`);
  const publicUrl = `/audio/wizard/${clip.slug}.${ext}`;

  if (!force && (await fileIsNonEmpty(outFile))) {
    const stat = await fs.stat(outFile);
    return { slug: clip.slug, text: clip.text, publicUrl, bytes: stat.size, status: "cached" };
  }

  let result = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    result = await synthesizeWizardSpeech({ text: clip.text, apiKey });
    if (result.ok && result.buffer?.length > 0) break;
    await new Promise((r) => setTimeout(r, 800 * attempt));
  }

  if (!result || !result.ok || !result.buffer?.length) {
    throw new Error(`Failed to synthesize ${clip.slug}: ${result?.reason || "unknown"}`);
  }

  if (useMp3) {
    const tmpWav = path.join(OUT_DIR, `${clip.slug}.tmp.wav`);
    await fs.writeFile(tmpWav, result.buffer);
    try {
      await execFileAsync("ffmpeg", [
        "-y",
        "-loglevel",
        "error",
        "-i",
        tmpWav,
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "64k",
        outFile,
      ]);
    } finally {
      await fs.unlink(tmpWav).catch(() => {});
    }
  } else {
    await fs.writeFile(outFile, result.buffer);
  }

  const stat = await fs.stat(outFile);
  return { slug: clip.slug, text: clip.text, publicUrl, bytes: stat.size, status: "generated" };
}

async function main() {
  const force = process.argv.includes("--force");
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    console.error("ERROR: GEMINI_API_KEY is not set in .env or environment.");
    process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });
  const useMp3 = await hasFfmpeg();
  console.log(
    `Generating ${WIZARD_CLIPS.length} Archmage voice clips (${useMp3 ? "64kbps mono MP3 via ffmpeg" : "WAV"})...`
  );

  const results = [];
  const concurrency = 3;
  let index = 0;

  async function worker() {
    while (index < WIZARD_CLIPS.length) {
      const current = WIZARD_CLIPS[index++];
      const res = await generateOne(current, apiKey, useMp3, force);
      results.push(res);
      console.log(`  [${res.status}] ${res.slug} -> ${(res.bytes / 1024).toFixed(1)} KB`);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const manifest = {};
  for (const clip of WIZARD_CLIPS) {
    const found = results.find((r) => r.slug === clip.slug);
    if (found) {
      manifest[normalizeManifestKey(clip.text)] = found.publicUrl;
    }
  }

  await fs.writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  const totalBytes = results.reduce((sum, r) => sum + r.bytes, 0);
  console.log(
    `Done! ${results.length} clips ready in public/audio/wizard/ (${(totalBytes / 1024).toFixed(1)} KB total). Manifest written.`
  );
}

main().catch((err) => {
  console.error("Voice generation failed:", err.message);
  process.exit(1);
});
