#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the page to capture.}" "${CAPTURE_DIR:?Set CAPTURE_DIR to the output directory.}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
export RUNTIME_DIR
# Wait for the game UI itself rather than relying on body visibility, which can
# be unreliable in the public preview while the document is still initializing.
CAPTURE_READY_SELECTOR="${CAPTURE_READY_SELECTOR:-#title}"
CAPTURE_STRICT="${CAPTURE_STRICT:-1}"
export CAPTURE_READY_SELECTOR CAPTURE_STRICT
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
