"""Check evidence completeness and design blockers; never grant approval."""
import argparse
import json
import math
from datetime import date
from urllib.parse import urlparse


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def source_ok(item):
    if not isinstance(item, dict) or not all(nonempty(item.get(k)) for k in
            ("authority", "url", "scope", "checked_on", "finding")):
        return False
    url = urlparse(item["url"])
    try:
        return bool(url.scheme == "https" and url.hostname
                    and date.fromisoformat(item["checked_on"]) <= date.today())
    except ValueError:
        return False


def positive_number(value):
    return type(value) in (int, float) and math.isfinite(value) and value > 0


def check(data):
    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object")
    missing, blockers = [], []
    stage = data.get("stage")
    if data.get("protected_zones_clear") is False:
        blockers.append("protected_zones_obstructed")
    if data.get("resembles_reserved_livery") is True:
        blockers.append("reserved_livery_similarity")
    if stage != "concept":
        if stage not in ("first_registration", "registered_wrap"):
            missing.append("stage")
        for key in ("jurisdiction", "vehicle_model", "vehicle_class"):
            v = data.get(key)
            if not nonempty(v) or any(x in v.lower() for x in ("待核", "未知", "unknown", "tbd", "not verified")):
                missing.append(key)
        sources = data.get("evidence")
        if not isinstance(sources, list) or not sources or not all(source_ok(x) for x in sources):
            missing.append("evidence")
        for key, expected in (("protected_zones_clear", True),
                              ("resembles_reserved_livery", False),
                              ("finish_reviewed", True), ("rights_reviewed", True)):
            if data.get(key) is not expected:
                missing.append(key)
        area_required = data.get("area_required")
        if type(area_required) is not bool:
            missing.append("area_required")
        elif area_required:
            a = data.get("area")
            if not isinstance(a, dict) or not (
                a.get("method") == "measured_panels"
                and nonempty(a.get("denominator_rule"))
                and positive_number(a.get("denominator_m2"))
                and type(a.get("covered_m2")) in (int, float)
                and math.isfinite(a["covered_m2"])
                and 0 <= a["covered_m2"] <= a["denominator_m2"]
            ):
                missing.append("measured_panel_area")
    status = ("blocked" if blockers else "concept" if stage == "concept"
              else "hold" if missing else "ready_for_signoff")
    return {"status": status, "blockers": blockers, "missing": missing,
            "notice": "Completeness only. No approval or authorization to submit, print, or install."}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input")
    args = p.parse_args()
    try:
        with open(args.input, encoding="utf-8") as f:
            result = check(json.load(f))
    except (ValueError, OSError) as e:
        p.error(str(e))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 2 if result["status"] == "blocked" else 1 if result["status"] == "hold" else 0


if __name__ == "__main__":
    raise SystemExit(main())
