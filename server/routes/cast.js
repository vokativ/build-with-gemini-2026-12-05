/**
 * Express API routes:
 *  - GET  /api/health
 *  - POST /api/cast
 *  - POST /api/familiar-eval
 *  - POST /api/tts
 *  - POST /api/zone-coach
 *  - POST /api/avatar
 *
 * Security hygiene: NEVER log `x-gemini-api-key`, `req.headers`, user photos, or raw error objects.
 */

import { Router } from "express";
import { AI_MODELS } from "../../shared/constants.js";
import {
  evaluateCast,
  evaluateFamiliarSwarm,
} from "../services/decisionsService.js";
import { synthesizeWizardSpeech } from "../services/ttsService.js";
import { generateZoneCoachReview } from "../services/coachService.js";
import { generateWizardAvatar } from "../services/avatarService.js";

const router = Router();

function resolveApiKey(req) {
  const headerKey = req.header("x-gemini-api-key");
  if (typeof headerKey === "string" && headerKey.trim().length > 0) {
    return headerKey.trim();
  }
  const envKey = process.env.GEMINI_API_KEY;
  if (typeof envKey === "string" && envKey.trim().length > 0) {
    return envKey.trim();
  }
  return "";
}

function resolveCastMode(req) {
  const raw = req.header("x-cast-mode");
  if (typeof raw !== "string") return "auto";
  const normalized = raw.trim().toLowerCase();
  if (normalized === "simulator" || normalized === "live" || normalized === "auto") {
    return normalized;
  }
  return "auto";
}

router.get("/health", (_req, res) => {
  const serverKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.json({
    ok: true,
    serverKeyConfigured,
    defaultMode: serverKeyConfigured ? "live" : "simulator",
    models: {
      decisions: AI_MODELS.DECISIONS,
      tips: process.env.GEMINI_TIP_MODEL?.trim() || AI_MODELS.TIPS_DEFAULT,
    },
  });
});

router.post("/cast", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const transcript = typeof body.transcript === "string" ? body.transcript : "";
  const audio =
    body.audio && typeof body.audio === "object" && body.audio.base64
      ? {
          base64: String(body.audio.base64),
          mimeType: String(body.audio.mimeType || "audio/webm"),
        }
      : null;

  const encounter =
    body.encounter && typeof body.encounter === "object" ? body.encounter : {};
  const options =
    body.options && typeof body.options === "object" ? body.options : {};

  const apiKey = resolveApiKey(req);
  const castMode = resolveCastMode(req);

  const result = await evaluateCast({
    transcript,
    audio,
    encounter,
    options,
    apiKey,
    castMode,
  });

  // Safe structured log only — never log headers, API keys, or raw error objects
  console.info(
    JSON.stringify({
      route: "/api/cast",
      engine: result.engine,
      latencyMs: result.latencyMs,
      outcome: result.outcome,
      fallbackReason: result.fallbackReason,
    })
  );

  res.json(result);
});

router.post("/familiar-eval", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const config = body.config && typeof body.config === "object" ? body.config : body;

  const apiKey = resolveApiKey(req);
  const castMode = resolveCastMode(req);

  const result = await evaluateFamiliarSwarm({
    config,
    apiKey,
    castMode,
  });

  console.info(
    JSON.stringify({
      route: "/api/familiar-eval",
      engine: result.engine,
      latencyMs: result.latencyMs,
      fallbackReason: result.fallbackReason,
    })
  );

  res.json(result);
});

router.post("/tts", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const text = typeof body.text === "string" ? body.text : "";
  const apiKey = resolveApiKey(req);

  const result = await synthesizeWizardSpeech({ text, apiKey });

  console.info(
    JSON.stringify({
      route: "/api/tts",
      ok: result.ok,
      cached: result.ok ? result.cached : false,
      model: result.ok ? result.model : null,
      latencyMs: result.latencyMs,
      fallbackReason: result.ok ? null : result.reason,
    })
  );

  if (!result.ok) {
    res.status(200).json({ fallback: true, reason: result.reason });
    return;
  }

  res.setHeader("Content-Type", result.contentType);
  res.setHeader("Cache-Control", "private, max-age=3600");
  res.setHeader("X-TTS-Cache", result.cached ? "HIT" : "MISS");
  res.send(result.buffer);
});

router.post("/zone-coach", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const zoneId = Number(body.zoneId) || 1;
  const zoneName = typeof body.zoneName === "string" ? body.zoneName : "";
  const castHistory = Array.isArray(body.castHistory) ? body.castHistory : [];
  const apiKey = resolveApiKey(req);

  const result = await generateZoneCoachReview({
    zoneId,
    zoneName,
    castHistory,
    apiKey,
  });

  console.info(
    JSON.stringify({
      route: "/api/zone-coach",
      zoneId,
      engine: result.engine,
      latencyMs: result.latencyMs,
    })
  );

  res.json(result);
});

router.post("/avatar", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64 : "";
  const mimeType = typeof body.mimeType === "string" ? body.mimeType : "image/jpeg";
  const element = typeof body.element === "string" ? body.element : "fire";
  const spiritAnimal = typeof body.spiritAnimal === "string" ? body.spiritAnimal : "owl";
  const apiKey = resolveApiKey(req);

  const result = await generateWizardAvatar({
    imageBase64,
    mimeType,
    element,
    spiritAnimal,
    apiKey,
  });

  // Never log image data or API keys
  console.info(
    JSON.stringify({
      route: "/api/avatar",
      ok: result.ok,
      model: result.ok ? result.model : null,
      latencyMs: result.latencyMs,
      fallbackReason: result.ok ? null : result.reason,
    })
  );

  res.json(result);
});

export default router;
