#!/usr/bin/env python3
"""Bake ESPN 2026-27 Regular by-athlete averages (isqualified=false).

CORS-safe site.web.api.espn.com table. Writes:

- data/nba-espn-regular-season-averages.json  (counting + shooting)
- data/nba-active-tier-player-scoring.json    (picker PPG)
"""

from __future__ import annotations

import json
import math
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAYERS_PATH = ROOT / "data" / "nba-active-tier-players.json"
AVERAGES_PATH = ROOT / "data" / "nba-espn-regular-season-averages.json"
SCORING_PATH = ROOT / "data" / "nba-active-tier-player-scoring.json"

SEASON = "2026-27"
SEASON_YEAR = 2027
SEASON_TYPE = 2
LIMIT = 1000
SOURCE = (
    "https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/"
    "statistics/byathlete?region=us&lang=en&contentorigin=espn"
    "&isqualified=false&page={page}&limit="
    f"{LIMIT}&sort=offensive.avgPoints:desc&season={SEASON_YEAR}"
    f"&seasontype={SEASON_TYPE}"
)

UA = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json",
}


def round_stat(value: float) -> float:
    """Match JS Math.round(value * 10) / 10 for non-negative stats."""
    return math.floor(value * 10 + 0.5) / 10


def rate_to_fraction(value: float) -> float:
    rate = value / 100 if value > 1 else value
    return math.floor(rate * 1000 + 0.5) / 1000


def to_number(value: object) -> float | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)) and math.isfinite(value):
        return float(value)
    if isinstance(value, str) and value.strip():
        try:
            parsed = float(value)
        except ValueError:
            return None
        return parsed if math.isfinite(parsed) else None
    return None


def zip_category(meta: dict, row: dict) -> dict[str, float]:
    names = meta.get("names") or []
    values = row.get("values") or []
    out: dict[str, float] = {}
    for name, raw in zip(names, values):
        parsed = to_number(raw)
        if name and parsed is not None:
            out[str(name)] = parsed
    return out


def counting_from_zipped(zipped: dict[str, float]) -> dict[str, float | int] | None:
    gp = to_number(zipped.get("gamesPlayed"))
    if gp is None or gp <= 0:
        return None
    row: dict[str, float | int] = {"gp": int(round(gp))}
    mapping = {
        "min": ("avgMinutes", round_stat),
        "pts": ("avgPoints", round_stat),
        "reb": ("avgRebounds", round_stat),
        "ast": ("avgAssists", round_stat),
        "stl": ("avgSteals", round_stat),
        "blk": ("avgBlocks", round_stat),
        "tov": ("avgTurnovers", round_stat),
        "fg3m": ("avgThreePointFieldGoalsMade", round_stat),
        "fgPct": ("fieldGoalPct", rate_to_fraction),
        "fg3Pct": ("threePointFieldGoalPct", rate_to_fraction),
        "ftPct": ("freeThrowPct", rate_to_fraction),
    }
    for out_key, (src_key, conv) in mapping.items():
        raw = to_number(zipped.get(src_key))
        if raw is not None:
            row[out_key] = conv(raw)
    return row


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as response:
        return json.loads(response.read().decode("utf-8"))


def fetch_table() -> tuple[list[dict], list[dict]]:
    athletes: list[dict] = []
    categories: list[dict] = []
    pages = 1
    page = 1
    while page <= pages and page <= 8:
        payload = fetch_json(SOURCE.format(page=page))
        categories = payload.get("categories") or categories
        athletes.extend(payload.get("athletes") or [])
        pages = max(1, int((payload.get("pagination") or {}).get("pages") or 1))
        page += 1
    return categories, athletes


def parse_athletes(
    categories: list[dict], athletes: list[dict]
) -> dict[str, dict[str, float | int]]:
    meta_by_name = {
        str(category.get("name")): category
        for category in categories
        if category.get("name")
    }
    by_id: dict[str, dict[str, float | int]] = {}
    for row in athletes:
        athlete = row.get("athlete") or {}
        espn_id = str(athlete.get("id") or "").strip()
        if not espn_id:
            continue
        zipped: dict[str, float] = {}
        for category in row.get("categories") or []:
            meta = meta_by_name.get(str(category.get("name") or ""))
            if meta:
                zipped.update(zip_category(meta, category))
        stats = counting_from_zipped(zipped)
        if stats:
            by_id[espn_id] = stats
    return by_id


def main() -> None:
    categories, athletes = fetch_table()
    by_id = parse_athletes(categories, athletes)
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    source_url = SOURCE.format(page=1)

    roster = json.loads(PLAYERS_PATH.read_text(encoding="utf-8"))
    catalog_ids = {
        str(player.get("id") or "")
        for player in roster.get("players") or []
        if player.get("id")
    }
    catalog_missing = sorted(catalog_ids - set(by_id))
    names = {
        str(player.get("id")): str(player.get("name") or "")
        for player in roster.get("players") or []
    }

    averages = {
        "description": (
            "ESPN NBA regular-season per-game averages for the current board "
            "year (site.web.api.espn.com by-athlete, isqualified=false). "
            "Never invent a line — players missing from this table have no "
            "2026-27 Regular games in ESPN’s dump."
        ),
        "season": SEASON,
        "seasonType": "Regular Season",
        "seasonYear": SEASON_YEAR,
        "seasonTypeId": SEASON_TYPE,
        "source": source_url,
        "generatedAt": generated_at,
        "playerCount": len(by_id),
        "byEspnId": dict(
            sorted(by_id.items(), key=lambda item: (-float(item[1].get("pts") or 0), item[0]))
        ),
    }
    AVERAGES_PATH.write_text(json.dumps(averages, indent=2) + "\n", encoding="utf-8")

    ppg = {
        espn_id: float(row["pts"])
        for espn_id, row in by_id.items()
        if isinstance(row.get("pts"), (int, float))
    }
    scoring = {
        "description": (
            "2026-27 NBA Regular Season points per game for the player-tier "
            "picker, from ESPN by-athlete (isqualified=false)."
        ),
        "season": SEASON,
        "seasonType": "Regular Season",
        "source": source_url,
        "sourceFile": "data/nba-espn-regular-season-averages.json",
        "metric": "pointsPerGame",
        "matched": len(ppg),
        "mappedFromBbr": 0,
        "mappedFromName": 0,
        "byEspnId": dict(sorted(ppg.items(), key=lambda item: (-item[1], item[0]))),
    }
    SCORING_PATH.write_text(json.dumps(scoring, indent=2) + "\n", encoding="utf-8")

    mikel = by_id.get("5101761")
    print(f"Wrote {len(by_id)} ESPN Regular rows -> {AVERAGES_PATH}")
    print(f"Wrote {len(ppg)} PPG rows -> {SCORING_PATH}")
    print(f"Mikel Brown Jr. 5101761: {mikel}")
    print(f"Catalog players with no 2026-27 ESPN line: {len(catalog_missing)}")
    for espn_id in catalog_missing:
        print(f"  {espn_id} {names.get(espn_id, '')}")


if __name__ == "__main__":
    main()
