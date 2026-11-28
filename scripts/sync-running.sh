#!/bin/bash
# Weekly running-data sync: pull from Garmin, and if the numbers changed,
# commit the JSON and push to main (which triggers the Pages deploy).
#
#   scripts/sync-running.sh            # sync, commit, push
#   scripts/sync-running.sh --no-push  # sync and show the diff only
#
# Installed as a weekly launchd job by scripts/install-running-sync.sh, run
# from a dedicated clone outside ~/Desktop (see docs/running-sync.md).
set -euo pipefail

# Braces make bash parse the whole script before running it, so the pull
# below can safely update this file mid-run.
{
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
FILE=src/data/running.generated.json

echo "== $(date) =="

# Catch up with origin/main first, so a checkout used only by this job never
# falls behind work pushed from elsewhere.
if [[ "$(git rev-parse --abbrev-ref HEAD)" == "main" ]] && git diff --quiet && git diff --cached --quiet; then
  git pull --quiet --ff-only origin main || echo "Could not fast-forward main; continuing."
fi

uv run --quiet --no-project --python 3.12 --with 'garminconnect==0.3.2' python scripts/sync_running_garmin.py

if git diff --quiet -- "$FILE"; then
  echo "No changes."
  exit 0
fi

if [[ "${1:-}" == "--no-push" ]]; then
  git --no-pager diff --stat -- "$FILE"
  exit 0
fi

# Only ever commit the data file, and only on main, so in-progress work is untouched.
if [[ "$(git rev-parse --abbrev-ref HEAD)" != "main" ]]; then
  echo "Not on main; leaving the update uncommitted."
  exit 0
fi
# Don't push anything but the sync commit: bail if main has other unpushed
# commits or the remote has moved.
git fetch --quiet origin main
if [[ "$(git rev-list --count HEAD..origin/main)" != "0" || "$(git rev-list --count origin/main..HEAD)" != "0" ]]; then
  echo "Local main and origin/main differ; leaving the update uncommitted."
  exit 0
fi
git commit --only "$FILE" -m "Sync running data from Garmin"
git push origin main
exit 0
}
