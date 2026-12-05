#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env}"

SERVICE_NAME="${SERVICE_NAME:-genie-grimoire}"
REGION="${REGION:-asia-southeast1}"
PROJECT_ID="${PROJECT_ID:-build-with-gemini-2026-12-05}"

# Load GEMINI_API_KEY from .env if not already provided in the shell environment
if [[ -z "${GEMINI_API_KEY:-}" && -f "$ENV_FILE" ]]; then
  while IFS='=' read -r raw_key raw_val || [[ -n "$raw_key" ]]; do
    key="${raw_key#"${raw_key%%[![:space:]]*}"}"
    key="${key%"${key##*[![:space:]]}"}"
    [[ -z "$key" || "$key" == \#* ]] && continue
    # Strip surrounding single or double quotes if present
    val="${raw_val%$'\r'}"
    if [[ "$val" == \"*\" && "$val" == *\" ]]; then
      val="${val:1:${#val}-2}"
    elif [[ "$val" == \'*\' && "$val" == *\' ]]; then
      val="${val:1:${#val}-2}"
    fi
    if [[ "$key" == "GEMINI_API_KEY" && -n "$val" ]]; then
      GEMINI_API_KEY="$val"
    elif [[ "$key" == "GEMINI_APIKEY" && -z "${GEMINI_API_KEY:-}" && -n "$val" ]]; then
      GEMINI_API_KEY="$val"
    fi
  done < "$ENV_FILE"
fi

ENV_VARS="NODE_ENV=production"
if [[ -n "${GEMINI_API_KEY:-}" ]]; then
  ENV_VARS="${ENV_VARS},GEMINI_API_KEY=${GEMINI_API_KEY}"
  echo "Deploying $SERVICE_NAME to $PROJECT_ID ($REGION) with GEMINI_API_KEY configured."
else
  echo "Deploying $SERVICE_NAME to $PROJECT_ID ($REGION) without GEMINI_API_KEY (Simulator/BYOK mode)."
fi

gcloud run deploy "$SERVICE_NAME" \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --source "$ROOT_DIR" \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=2 \
  --concurrency=80 \
  --cpu=1 \
  --memory=512Mi \
  --timeout=15s \
  --cpu-throttling \
  --set-env-vars="$ENV_VARS"
