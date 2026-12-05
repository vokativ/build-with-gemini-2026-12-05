#!/usr/bin/env bash
set -euo pipefail

SERVICE_NAME="${SERVICE_NAME:-genie-grimoire}"
REGION="${REGION:-asia-southeast1}"
PROJECT_ID="${PROJECT_ID:-build-with-gemini-2026-12-05}"

gcloud run services delete "$SERVICE_NAME" \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --quiet

echo "Deleted Cloud Run service $SERVICE_NAME in $REGION."
