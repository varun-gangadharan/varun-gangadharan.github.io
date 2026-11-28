"""
Refresh src/data/running.generated.json from Garmin Connect.

Uses the same library (python-garminconnect) and the same saved login as the
Garmin MCP connector: tokens in ~/.garminconnect (or $GARMINTOKENS). Sharing
the token file means refreshes made here and by the connector never fight.

Writes yearly/lifetime totals, the weekly mileage series and training bests
for the mile, 5K and 10K. Races, recaps and goals stay hand-written in
src/data/running.ts.

Run via scripts/sync-running.sh (which pins the library with uv).
"""

from __future__ import annotations

import json
import os
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from garminconnect import Garmin

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "running.generated.json"
METERS_PER_MILE = 1609.344
HISTORY_START = "2015-01-01"
# Garmin personal-record type ids for the distances shown as training bests.
PR_TYPES = {2: "Mile", 3: "5K", 4: "10K"}


def monday(d: date) -> date:
    return d - timedelta(days=d.weekday())


def clock(seconds: float) -> str:
    s = int(seconds)  # truncate, as Garmin Connect displays PRs
    h, rem = divmod(s, 3600)
    m, sec = divmod(rem, 60)
    return f"{h}:{m:02d}:{sec:02d}" if h else f"{m}:{sec:02d}"


def pr_date(rec: dict) -> str | None:
    for key in ("actStartDateTimeInGMTFormatted", "prStartTimeGmtFormatted", "prStartTimeLocalFormatted"):
        if rec.get(key):
            return str(rec[key])[:10]
    ms = rec.get("prStartTimeGmt") or rec.get("actStartDateTimeInGMT")
    if isinstance(ms, (int, float)):
        return datetime.fromtimestamp(ms / 1000, tz=timezone.utc).date().isoformat()
    return None


def main() -> int:
    tokenstore = os.getenv("GARMINTOKENS") or str(Path("~/.garminconnect").expanduser())
    api = Garmin()
    api.login(tokenstore)

    today = date.today()
    activities = api.get_activities_by_date(HISTORY_START, today.isoformat(), activitytype="running")
    runs = sorted(
        (
            (date.fromisoformat(a["startTimeLocal"][:10]), (a.get("distance") or 0) / METERS_PER_MILE)
            for a in activities
            if a.get("startTimeLocal")
        ),
        key=lambda r: r[0],
    )
    if not runs:
        print("Garmin returned no runs; keeping existing data.")
        return 0

    previous = json.loads(OUT.read_text())
    # Keep the chart's existing first week so hand-placed notes stay aligned.
    start = date.fromisoformat(previous.get("weekly", {}).get("start") or monday(runs[0][0]).isoformat())
    n_weeks = (monday(today) - start).days // 7 + 1
    weekly = [0.0] * n_weeks
    for d, mi in runs:
        i = (d - start).days // 7
        if 0 <= i < n_weeks:
            weekly[i] += mi

    bests = dict(previous.get("trainingBests", {}))
    try:
        for rec in api.get_personal_record() or []:
            name = PR_TYPES.get(rec.get("typeId"))
            if name and rec.get("value"):
                bests[name] = {"time": clock(rec["value"]), "date": pr_date(rec) or ""}
    except Exception as err:  # PRs are a nice-to-have; never fail the sync on them
        print(f"Skipping training bests: {err}", file=sys.stderr)

    data = {
        "updated": today.isoformat(),
        "source": "garmin",
        "year": today.year,
        "yearMiles": round(sum(mi for d, mi in runs if d.year == today.year)),
        "loggedMiles": round(sum(mi for _, mi in runs)),
        "loggedSince": runs[0][0].isoformat(),
        "runs": len(runs),
        "peakWeek": round(max(weekly), 1),
        "trainingBests": bests,
        "weekly": {"start": start.isoformat(), "miles": [round(w, 1) for w in weekly]},
    }
    OUT.write_text(json.dumps(data, indent=2) + "\n")
    print(
        f"Synced {data['runs']} runs: {data['yearMiles']} mi in {data['year']}, "
        f"{data['loggedMiles']} mi since {data['loggedSince']}, peak week {data['peakWeek']} mi."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
