/**
 * Plain-English after-zone coaching service (`gemini-4-neon` primary,
 * `gemini-3.5-flash-lite` fallback, deterministic everyday-English template if offline/no key).
 *
 * Security hygiene: NEVER log apiKey, request headers, or raw error objects.
 */

const COACH_PRIMARY_MODEL = "gemini-4-neon";
const COACH_FALLBACK_MODEL = "gemini-3.5-flash-lite";
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const COACH_TIMEOUT_MS = 6000;

const PLAIN_HABIT_LABELS = {
  clear_goal: {
    strength: "Clear Action Ideas",
    growth: "Name Your Main Action",
    praise: "You gave clear, direct instructions so your spells knew exactly what to do.",
    tip: "Next zone, keep starting with a simple action word so your magic stays sharp.",
  },
  context_pointing: {
    strength: "Sharp Eye for Clues",
    growth: "Point to Specific Clues",
    praise: "You spotted the right targets and details in the room instead of guessing.",
    tip: "Next zone, try naming the exact target or glowing weak spot you want to hit.",
  },
  constraints_guardrails: {
    strength: "Smart Safety Rules",
    growth: "Add Safety Rules",
    praise: "You set helpful boundaries so your magic stayed safe and focused.",
    tip: "Next zone, add one quick rule like 'avoid the lanterns' or 'keep the ring moving with me'.",
  },
  verification: {
    strength: "Careful Fact-Checker",
    growth: "Double-Check for Fakes",
    praise: "You remembered to double-check before acting, catching sneaky tricks early.",
    tip: "Next zone, ask to check shadows or confirm the real target before unleashing big spells.",
  },
};

function computeHabitStats(castHistory) {
  const habits = ["clear_goal", "context_pointing", "constraints_guardrails", "verification"];
  const sums = {
    clear_goal: 0,
    context_pointing: 0,
    constraints_guardrails: 0,
    verification: 0,
  };
  const counts = {
    clear_goal: 0,
    context_pointing: 0,
    constraints_guardrails: 0,
    verification: 0,
  };

  for (const entry of castHistory) {
    const h = entry?.habits;
    if (!h || typeof h !== "object") continue;
    for (const key of habits) {
      const val = Number(h[key]);
      if (Number.isFinite(val)) {
        sums[key] += val;
        counts[key] += 1;
      }
    }
  }

  let bestHabit = "clear_goal";
  let bestAvg = -1;
  let growthHabit = "constraints_guardrails";
  let lowestAvg = 2;

  for (const key of habits) {
    const avg = counts[key] > 0 ? sums[key] / counts[key] : 0.5;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestHabit = key;
    }
    if (avg < lowestAvg) {
      lowestAvg = avg;
      growthHabit = key;
    }
  }

  if (growthHabit === bestHabit) {
    growthHabit = bestHabit === "verification" ? "constraints_guardrails" : "verification";
  }

  return { bestHabit, growthHabit };
}

function buildDeterministicZoneReview(zoneName, castHistory, latencyMs) {
  const { bestHabit, growthHabit } = computeHabitStats(castHistory);
  const bestMeta = PLAIN_HABIT_LABELS[bestHabit] || PLAIN_HABIT_LABELS.clear_goal;
  const growthMeta = PLAIN_HABIT_LABELS[growthHabit] || PLAIN_HABIT_LABELS.constraints_guardrails;

  const totalCasts = castHistory.length;
  const critCount = castHistory.filter((c) => c?.outcome === "critical").length;

  const praise =
    totalCasts > 0 && critCount > 0
      ? `Splendid work clearing ${zoneName} with ${critCount} standout spell${critCount === 1 ? "" : "s"}! ${bestMeta.praise}`
      : `Well done clearing ${zoneName}! ${bestMeta.praise}`;

  const nextTip = growthMeta.tip;
  const spokenSummary = `Well done in ${zoneName}! ${bestMeta.strength} really shone through. Next, try to ${growthMeta.growth.toLowerCase()} for even stronger magic!`;

  return {
    engine: "simulator",
    praise,
    nextTip,
    strengthTag: bestMeta.strength,
    growthTag: growthMeta.growth,
    spokenSummary,
    latencyMs,
  };
}

function cleanText(val, maxLen) {
  if (typeof val !== "string") return "";
  const trimmed = val.replace(/\s+/g, " ").trim();
  if (!trimmed || /\b(kill|die|blood|destroy|damage)\b/i.test(trimmed)) return "";
  return trimmed.slice(0, maxLen);
}

function parseJsonObject(rawText) {
  if (typeof rawText !== "string") return null;
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = /\{[\s\S]*\}/.exec(trimmed);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function callGeminiCoachModel(model, prompt, apiKey, timeoutMs) {
  const url = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent`;
  const payload = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.45,
      maxOutputTokens: 280,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    const err = new Error(`Gemini Coach HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts
    ?.map((p) => (typeof p?.text === "string" ? p.text : ""))
    .join("")
    .trim();

  const parsed = parseJsonObject(text);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Coach response was not valid JSON");
  }
  return parsed;
}

/**
 * Analyzes a player's completed zone casts in warm, everyday English for schools & non-technical players.
 * @param {{ zoneId?: number, zoneName?: string, castHistory?: Array<any>, apiKey?: string }} params
 */
export async function generateZoneCoachReview({
  zoneId = 1,
  zoneName = "this zone",
  castHistory = [],
  apiKey = "",
}) {
  const startedAt = Date.now();
  const safeZoneName =
    typeof zoneName === "string" && zoneName.trim() ? zoneName.trim().slice(0, 60) : `Zone ${zoneId}`;
  const safeHistory = Array.isArray(castHistory) ? castHistory.slice(-12) : [];

  if (!apiKey) {
    return buildDeterministicZoneReview(safeZoneName, safeHistory, Date.now() - startedAt);
  }

  const { bestHabit, growthHabit } = computeHabitStats(safeHistory);
  const castLines = safeHistory
    .map(
      (c, i) =>
        `${i + 1}. "${String(c?.transcript || "").slice(0, 120)}" -> ${String(c?.outcome || "solid")}`
    )
    .join("\n");

  const prompt = [
    "You are a warm, encouraging elderly British fantasy wizard mentor (Gandalf/Dumbledore warmth) coaching a student or non-technical player who just finished a game zone.",
    "STRICT STYLE RULES:",
    "- Use simple, friendly, everyday English suitable for schools and all ages.",
    "- NEVER use technical AI jargon (no 'prompt engineering', 'LLM', 'tokens', 'hallucination', 'guardrail parameters', 'system prompt').",
    "- Never use violent words (no kill, die, blood, destroy, damage).",
    `- Completed zone: ${safeZoneName} (Zone ${zoneId}).`,
    `- Strongest habit signal: ${PLAIN_HABIT_LABELS[bestHabit]?.strength || "Clear Action Ideas"}.`,
    `- Best next area to practice: ${PLAIN_HABIT_LABELS[growthHabit]?.growth || "Add Safety Rules"}.`,
    castLines ? `Player's recent spells:\n${castLines}` : "Player completed the zone exercises.",
    "Return ONLY valid JSON with these exact 5 string keys:",
    '- "praise": 1-2 warm sentences praising what the player did well (mentioning their actual spells if shown).',
    '- "nextTip": 1-2 simple everyday-English sentences giving one easy habit to try next.',
    '- "strengthTag": 2-4 word plain-English badge of what they excelled at.',
    '- "growthTag": 2-4 word plain-English badge of what to try next.',
    '- "spokenSummary": 1-2 short spoken wizard sentences (MAX 28 words total) summarizing praise + next tip.',
  ].join("\n");

  const modelsToTry = [
    process.env.GEMINI_COACH_MODEL?.trim() || COACH_PRIMARY_MODEL,
    COACH_FALLBACK_MODEL,
  ].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

  for (const model of modelsToTry) {
    const remainingMs = COACH_TIMEOUT_MS - (Date.now() - startedAt);
    if (remainingMs <= 500) break;

    try {
      const raw = await callGeminiCoachModel(model, prompt, apiKey, remainingMs);
      const fallback = buildDeterministicZoneReview(safeZoneName, safeHistory, 0);

      const praise = cleanText(raw.praise, 240) || fallback.praise;
      const nextTip = cleanText(raw.nextTip, 240) || fallback.nextTip;
      const strengthTag = cleanText(raw.strengthTag, 40) || fallback.strengthTag;
      const growthTag = cleanText(raw.growthTag, 40) || fallback.growthTag;
      const spokenSummary = cleanText(raw.spokenSummary, 220) || fallback.spokenSummary;

      return {
        engine: model,
        praise,
        nextTip,
        strengthTag,
        growthTag,
        spokenSummary,
        latencyMs: Date.now() - startedAt,
      };
    } catch {
      // Fall through to next model or deterministic fallback
    }
  }

  return buildDeterministicZoneReview(safeZoneName, safeHistory, Date.now() - startedAt);
}
