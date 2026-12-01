#!/usr/bin/env bash
set -euo pipefail

args=(frame "--out=$OB_OUTPUT")
add() { if [ -n "$2" ]; then args+=("--$1=$2"); fi; }
add device "${OB_DEVICE:-}"
add finish "${OB_FINISH:-}"
add style "${OB_STYLE:-}"
add store "${OB_STORES:-}"
add title "${OB_TITLE:-}"
add background "${OB_BACKGROUND:-}"
add padding "${OB_PADDING:-}"
add bezels "${OB_BEZELS:-}"
case "${OB_SHADOW:-}" in
  true) args+=(--shadow) ;;
  false) args+=(--no-shadow) ;;
  "") ;;
  *) echo "::error::shadow must be true or false, not \"$OB_SHADOW\""; exit 1 ;;
esac
# A screenshot path that starts with a dash is still a path.
args+=(-- "$OB_SCREENSHOTS")

# Set first, so images from a partly failed run are still uploaded.
if [ -n "${GITHUB_OUTPUT:-}" ]; then printf 'output=%s\n' "${OB_OUTPUT//$'\n'/}" >> "$GITHUB_OUTPUT"; fi

if [ -n "${OB_LOCAL:-}" ]; then
  node "$OB_LOCAL" "${args[@]}"
else
  npx --yes "openbezels@$OB_VERSION" "${args[@]}"
fi
