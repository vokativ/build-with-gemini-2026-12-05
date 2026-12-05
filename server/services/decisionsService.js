/**
 * Gemini Decisions API (`gemini-decision-1`) + optional `gemini-3.5-flash-lite` tips
 * with graceful fallback to the deterministic local Simulator.
 *
 * Security rule: NEVER log apiKey, request headers, or raw SDK error objects.
 */

import { GoogleGenAI } from "@google/genai";
import { AI_MODELS, DEFAULT_ENCOUNTER, SPELL_THRESHOLDS } from "../../shared/constants.js";
import {
  computeHighlights,
  computeSpellOutcome,
  evaluateFamiliarSwarmLocally,
  evaluatePromptLocally,
} from "../../shared/promptEvaluator.js";

const DECISIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/decisions";
const DECISIONS_TIMEOUT_MS = 4000;
const TIP_TIMEOUT_MS = 1200;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("API timeout");
      err.name = "TimeoutError";
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function isTimeoutError(err) {
  return (
    err?.name === "TimeoutError" ||
    err?.name === "AbortError" ||
    /timeout|aborted/i.test(err?.message || "")
  );
}

/**
 * Calls `gemini-decision-1` via `@google/genai` when available, with a direct
 * `v1beta/decisions` REST fallback guaranteeing zero output tokens and 4s timeout.
 */
async function callGeminiDecisions(apiKey, payload) {
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

  if (typeof ai?.decisions?.create === "function") {
    return await withTimeout(ai.decisions.create(payload), DECISIONS_TIMEOUT_MS);
  }

  const res = await fetch(DECISIONS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(DECISIONS_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Decisions API HTTP ${res.status}`);
  }
  return await res.json();
}

/**
 * Optional 1-2 sentence wizard mentor coaching tip via `gemini-3.5-flash-lite` (1200ms timeout).
 * Returns null on timeout/error so the deterministic 0ms tip is preserved.
 */
async function generateOptionalAiTip(
  apiKey,
  transcript,
  encounter,
  miscastCause,
  outcome = "miscast"
) {
  try {
    const tipModel = process.env.GEMINI_TIP_MODEL?.trim() || AI_MODELS.TIPS_DEFAULT;
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      "You are a warm, wise elderly British fantasy wizard mentor (Gandalf/Dumbledore cadence) in an all-ages RPG.",
      "Write 1 to 2 crisp, encouraging sentences (max 24 words total) referencing what the apprentice actually said and how to level up the spell.",
      "Never use violent words like kill, die, blood, destroy, or damage.",
      `Cast outcome: ${outcome}.`,
      `Target: ${encounter.targetName} (weak spot: ${encounter.targetWeakSpot}).`,
      `Missing habit to add: ${miscastCause}.`,
      `Apprentice said: "${transcript}"`,
    ].join(" ");

    const response = await withTimeout(
      ai.models.generateContent({
        model: tipModel,
        contents: prompt,
        config: {
          maxOutputTokens: 70,
          temperature: 0.45,
        },
      }),
      TIP_TIMEOUT_MS
    );

    const text = (response?.text || "").replace(/\s+/g, " ").trim();
    if (!text) return null;
    if (/\b(kill|die|blood|destroy|damage)\b/i.test(text)) return null;
    return text.slice(0, 220);
  } catch {
    return null;
  }
}

function buildSpellDecisionsPayload(transcript, audio, encounter) {
  const hazardsStr = (encounter.hazards || []).join(", ") || "none";
  const alliesStr = (encounter.activeFamiliars || []).join(", ") || "none";

  const contextText = [
    `ENCOUNTER: ${encounter.zoneId} | TARGET: ${encounter.targetName} (weak spot: ${encounter.targetWeakSpot}) | HAZARDS: ${hazardsStr} | ALLIES: ${alliesStr}`,
    `PLAYER SPELL: "${transcript}"`,
  ].join("\n");

  const input = [{ type: "text", text: contextText }];
  if (audio?.base64 && audio?.mimeType) {
    input.push({
      type: "audio",
      data: audio.base64,
      mime_type: audio.mimeType,
    });
  }

  return {
    model: AI_MODELS.DECISIONS,
    input,
    questions: {
      clear_goal: {
        type: "noul",
        instructions:
          "Does the player state a concrete, actionable goal or spell effect rather than a vague wish?",
      },
      context_pointing: {
        type: "noul",
        instructions:
          "Does the player reference specific scene context (an enemy name, weak spot, ally/familiar, or environmental object)?",
      },
      constraints_guardrails: {
        type: "noul",
        instructions:
          "Does the player include a clear constraint, boundary, safety rule, or limit (e.g., avoid friendly fire, limit scope, target only one entity)?",
      },
      verification: {
        type: "noul",
        instructions:
          "Does the player ask to verify, check, confirm, or validate the result or enemy state?",
      },
      spell_school: {
        type: "choice",
        instructions: "Which RPG spell archetype best matches the player's intent?",
        criteria: {
          solar_bolt:
            "Direct spell beam, frost/fire/spark strike, or focused magic against an enemy.",
          arcane_ward:
            "Shielding, blocking, protecting allies, or setting defensive boundaries.",
          truth_pulse:
            "Scanning, revealing weak spots, dispelling illusions, or verifying facts.",
          swarm_command:
            "Coordinating one or more Familiars (Scout, Ward Golem, Critic Wisp) to act.",
          vague_fizzle:
            "Too ambiguous, gibberish, or off-topic to form a coherent spell.",
        },
      },
      miscast_cause: {
        type: "choice",
        instructions:
          "If the spell is weak or incomplete, what is the single biggest missing prompting habit?",
        criteria: {
          none: "The spell is clear and well-structured.",
          missing_goal: "No clear action or desired outcome is stated.",
          missing_context:
            "Does not point to a specific target, weak spot, or scene detail.",
          missing_constraints:
            "Lacks guardrails/limits, risking stray effects or runaway behavior.",
          missing_verification:
            "Does not check or verify accuracy/outcome against illusions.",
        },
      },
      prompt_craft: {
        type: "score",
        instructions:
          "Rate overall prompt clarity and precision for an all-ages spellcasting RPG.",
        criteria: [
          "Vague or nonsensical: no actionable intent.",
          "Basic: states an action but lacks context or limits.",
          "Solid: clear action with at least one specific target or guardrail.",
          "Masterwork: crisp goal, grounded context, explicit guardrail, and/or verification.",
        ],
      },
    },
  };
}

/**
 * Evaluate a player's spell cast via `gemini-decision-1` or Simulator fallback.
 */
export async function evaluateCast({
  transcript = "",
  audio = null,
  encounter = {},
  options = {},
  apiKey = "",
  castMode = "auto",
}) {
  const mergedEncounter = { ...DEFAULT_ENCOUNTER, ...encounter };

  if (castMode === "simulator") {
    return evaluatePromptLocally(transcript, mergedEncounter, "forced_simulator");
  }

  if (!apiKey) {
    return evaluatePromptLocally(transcript, mergedEncounter, "no_api_key");
  }

  const t0 = Date.now();
  try {
    const payload = buildSpellDecisionsPayload(transcript, audio, mergedEncounter);
    const data = await callGeminiDecisions(apiKey, payload);
    const answers = data?.answers || {};

    const probabilities = {
      clear_goal: Number(answers.clear_goal?.noul ?? 0.15),
      context_pointing: Number(answers.context_pointing?.noul ?? 0.12),
      constraints_guardrails: Number(answers.constraints_guardrails?.noul ?? 0.1),
      verification: Number(answers.verification?.noul ?? 0.1),
    };

    const spellSchool = answers.spell_school?.choice || "solar_bolt";
    const apiMiscastCause = answers.miscast_cause?.choice || "none";

    const outcomeData = computeSpellOutcome(
      probabilities,
      mergedEncounter,
      transcript,
      { miscastCause: apiMiscastCause }
    );

    let coachTip = outcomeData.coachTip;
    if (
      (outcomeData.outcome === "miscast" || outcomeData.outcome === "solid") &&
      options?.enableAiTips !== false
    ) {
      const aiTip = await generateOptionalAiTip(
        apiKey,
        transcript,
        mergedEncounter,
        outcomeData.miscastCause,
        outcomeData.outcome
      );
      if (aiTip) coachTip = aiTip;
    }

    const highlights = computeHighlights(transcript, mergedEncounter);

    return {
      engine: AI_MODELS.DECISIONS,
      latencyMs: Math.max(1, Date.now() - t0),
      fallbackReason: null,
      ...outcomeData,
      coachTip,
      spellSchool,
      highlights,
      usage: {
        inputTokens: Number(data?.usage?.total_input_tokens ?? 0),
        outputTokens: 0,
      },
    };
  } catch (err) {
    const fallbackReason = isTimeoutError(err) ? "api_timeout" : "api_error";
    return evaluatePromptLocally(transcript, mergedEncounter, fallbackReason);
  }
}

/**
 * Evaluate a FamiliarSwarmConfig (Guided or Architect Freeform mode) via
 * `gemini-decision-1` (single batched prefill call) or Simulator fallback.
 */
export async function evaluateFamiliarSwarm({
  config,
  apiKey = "",
  castMode = "auto",
}) {
  if (castMode === "simulator") {
    return evaluateFamiliarSwarmLocally(config, "forced_simulator");
  }

  if (!apiKey) {
    return evaluateFamiliarSwarmLocally(config, "no_api_key");
  }

  // Guided mode uses structured chips and evaluates deterministically in <2ms
  if (config?.mode !== "freeform") {
    return evaluateFamiliarSwarmLocally(config, null);
  }

  const familiars = Array.isArray(config?.familiars) ? config.familiars : [];
  if (familiars.length === 0) {
    return evaluateFamiliarSwarmLocally(config, null);
  }

  const t0 = Date.now();
  try {
    const swarm = config?.swarm || {
      handoffOrder: ["scout_sprite", "critic_wisp", "ward_golem"],
      sharedBlackboard: false,
      preventDuplicateTargets: false,
    };

    const lines = [
      `SWARM RULES: handoffOrder=${(swarm.handoffOrder || []).join("->")}, sharedBlackboard=${Boolean(
        swarm.sharedBlackboard
      )}, preventDuplicateTargets=${Boolean(swarm.preventDuplicateTargets)}`,
    ];
    const questions = {};

    for (const fam of familiars) {
      const id = fam.id;
      lines.push(`FAMILIAR ${id} (${fam.role}): "${fam.freeformPrompt || ""}"`);
      questions[`${id}__clearGoal`] = {
        type: "noul",
        instructions: `Does FAMILIAR ${id}'s instruction state a clear, specific combat goal?`,
      };
      questions[`${id}__contextPointing`] = {
        type: "noul",
        instructions: `Does FAMILIAR ${id}'s instruction point to concrete arena clues (shadows, glowing runes, incoming orbs, weak spots)?`,
      };
      questions[`${id}__constraints`] = {
        type: "noul",
        instructions: `Does FAMILIAR ${id}'s instruction include clear guardrails, mana limits, or entities to avoid?`,
      };
      questions[`${id}__verification`] = {
        type: "noul",
        instructions: `Does FAMILIAR ${id}'s instruction include checking, verifying, or validating targets against illusions?`,
      };
      questions[`${id}__swarmSync`] = {
        type: "noul",
        instructions: `Does FAMILIAR ${id} coordinate cleanly with the other familiars via handoff or shared blackboard?`,
      };
    }

    const data = await callGeminiDecisions(apiKey, {
      model: AI_MODELS.DECISIONS,
      input: [{ type: "text", text: lines.join("\n") }],
      questions,
    });

    const answers = data?.answers || {};
    const localBaseline = evaluateFamiliarSwarmLocally(config, null);
    const results = {};

    for (const fam of familiars) {
      const id = fam.id;
      const clearGoal = Number(answers[`${id}__clearGoal`]?.noul ?? 0.2);
      const contextPointing = Number(answers[`${id}__contextPointing`]?.noul ?? 0.2);
      const constraints = Number(answers[`${id}__constraints`]?.noul ?? 0.2);
      const verification = Number(answers[`${id}__verification`]?.noul ?? 0.2);
      const swarmSync = Number(answers[`${id}__swarmSync`]?.noul ?? 0.2);
      const overall =
        Math.round(
          ((clearGoal + contextPointing + constraints + verification + swarmSync) / 5) * 100
        ) / 100;

      const displayNames = {
        scout_sprite: "Scout Sprite",
        ward_golem: "Ward Golem",
        critic_wisp: "Critic Wisp",
      };
      const displayName = displayNames[id] || id.replace(/_/g, " ");

      let misbehavior = "none";
      let tip = localBaseline.familiars[id]?.tip || "Ready for combat!";
      if (swarmSync < SPELL_THRESHOLDS.SOLID) {
        misbehavior = "too_many_cooks";
        tip = "Enable Shared Memory so helpers stop colliding!";
      } else if (id === "scout_sprite" && clearGoal < SPELL_THRESHOLDS.SOLID) {
        misbehavior = "butterfly_distraction";
        tip = "Give Scout a target so it ignores butterflies!";
      } else if (id === "scout_sprite" && contextPointing < SPELL_THRESHOLDS.SOLID) {
        misbehavior = "wild_guessing";
        tip = "Tell Scout to inspect glowing runes or shadows!";
      } else if (id === "ward_golem" && constraints < SPELL_THRESHOLDS.SOLID) {
        misbehavior = "wrong_way_shield";
        tip = "Give Ward a mana limit and block direction!";
      } else if (id === "critic_wisp" && verification < SPELL_THRESHOLDS.SOLID) {
        misbehavior = "gullible_stamp";
        tip = "Ask Critic to verify floor shadows before casting!";
      } else {
        tip = `${displayName} is tuned and ready!`;
      }

      results[id] = {
        clearGoal: Math.round(clearGoal * 100) / 100,
        contextPointing: Math.round(contextPointing * 100) / 100,
        constraints: Math.round(constraints * 100) / 100,
        verification: Math.round(verification * 100) / 100,
        swarmSync: Math.round(swarmSync * 100) / 100,
        overall,
        misbehavior,
        tip,
      };
    }

    const vals = Object.values(results);
    const swarmScore = vals.length
      ? Math.round((vals.reduce((a, b) => a + b.overall, 0) / vals.length) * 100) / 100
      : 0;

    const swarmResonanceReady =
      Boolean(swarm.sharedBlackboard) &&
      Boolean(swarm.preventDuplicateTargets) &&
      (results.scout_sprite?.contextPointing ?? 0) >= SPELL_THRESHOLDS.SWARM_READY &&
      (results.ward_golem?.constraints ?? 0) >= SPELL_THRESHOLDS.SWARM_READY &&
      (results.critic_wisp?.verification ?? 0) >= SPELL_THRESHOLDS.SWARM_READY;

    return {
      engine: AI_MODELS.DECISIONS,
      latencyMs: Math.max(1, Date.now() - t0),
      fallbackReason: null,
      familiars: results,
      swarmScore,
      swarmResonanceReady,
      coachTip: swarmResonanceReady
        ? "Swarm Resonance ready! Helpers will chain handoffs automatically."
        : "Tune each helper's core habit and enable Shared Memory!",
    };
  } catch (err) {
    const fallbackReason = isTimeoutError(err) ? "api_timeout" : "api_error";
    return evaluateFamiliarSwarmLocally(config, fallbackReason);
  }
}
