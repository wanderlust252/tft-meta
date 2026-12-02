"""Capture a patch-labelled catalog from TFTraits' public Set 19 PBE feed."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile

BASE = "https://www.tftraits.com"
LANDING = BASE + "/set19/"
DEFAULT_PATH = Path(__file__).resolve().parents[1] / "data/pbe_19.1.0.json"
FEEDS = {
    name: f"{BASE}/api/display/{name}?lang=en&set=19"
    for name in ("champions", "items", "traits")
}


def fetch(url):
    return subprocess.check_output(
        ["curl", "--fail", "--silent", "--show-error", "--location",
         "--retry", "2", "--max-time", "25", url]
    )


def source_build():
    match = re.search(rb"Game data version (19\.1\.0\.[a-zA-Z0-9.]+)\.</p>", fetch(LANDING))
    if not match:
        raise ValueError("Không xác định được build PBE 19.1.0 từ trang nguồn")
    return match[1].decode()


def capture(expected_build):
    build = source_build()
    if build != expected_build:
        raise ValueError(f"Build nguồn hiện là {build}, yêu cầu {expected_build}")
    with ThreadPoolExecutor() as pool:
        responses = dict(zip(FEEDS, pool.map(fetch, FEEDS.values())))
    if source_build() != build:
        raise ValueError("Build nguồn thay đổi trong lúc tải. Hãy chạy lại.")
    champions, items, traits = (json.loads(responses[name]) for name in FEEDS)
    if len(champions) != 94 or not items or not traits:
        raise ValueError("Feed thiếu danh mục Set 19")
    catalog = {
        "set": 19,
        "channel": "PBE",
        "patch": "19.1.0",
        "source_build": build,
        "source_landing": LANDING,
        "sources": {k: {"url": url, "sha256": sha256(responses[k]).hexdigest()}
                    for k, url in FEEDS.items()},
        "champions": [{
            "id": row["characterId"], "name": row["displayName"], "cost": row["cost"],
            "team_planner_code": row.get("teamPlannerCode"),
            "role": row["role"], "traits": [
                {"id": t["id"], "amount": t["amount"]} for t in row["traits"]
            ],
            "stats": row["stats"], "unlock": row.get("unlock", {}).get("text"),
        } for row in champions],
        "traits": [{
            "id": row["traitId"], "name": row["displayName"],
            "thresholds": sorted({tier["minUnits"] for tier in row["effects"] if tier["style"] != 6}),
            "quest_thresholds": sorted({tier["minUnits"] for tier in row["effects"] if tier["style"] == 6}),
            "unique": row["isUniqueDisplayOnly"],
        } for row in traits],
        "items": [{
            "id": row["apiName"], "name": row["name"], "category": row["category"],
            "recipe": row["composition"], "effects": row["effects"],
            "traits": row["associatedTraits"], "unique": row["unique"],
        } for row in items if row["category"] != "augment"],
        "augments": [{"id": row["apiName"], "name": row["name"], "effects": row["effects"]}
                     for row in items if row["category"] == "augment"],
    }
    for group in ("champions", "traits", "items", "augments"):
        rows = catalog[group]
        if len({row["id"] for row in rows}) != len(rows):
            raise ValueError(f"ID trùng trong feed {group}")
    return catalog


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", required=True, help="Build được ghi trên trang PBE nguồn")
    parser.add_argument("--output", type=Path, default=DEFAULT_PATH)
    args = parser.parse_args()
    try:
        catalog = capture(args.build)
        with NamedTemporaryFile(mode="w", encoding="utf-8", dir=args.output.parent,
                                delete=False) as stream:
            temporary_path = Path(stream.name)
        try:
            # Keep one record per line so offline snapshots can be diffed by entity.
            lines = ["{"]
            for key, value in catalog.items():
                prefix = f"  {json.dumps(key)}: "
                if isinstance(value, list):
                    lines.extend([prefix + "[", ",\n".join(
                        "    " + json.dumps(entry, ensure_ascii=False, allow_nan=False)
                        for entry in value
                    ), "  ],"])
                else:
                    lines.append(prefix + json.dumps(value, ensure_ascii=False) + ",")
            lines[-1] = lines[-1].removesuffix(",")
            temporary_path.write_text("\n".join([*lines, "}", ""]), encoding="utf-8")
            temporary_path.chmod(0o644)
            temporary_path.replace(args.output)
        finally:
            temporary_path.unlink(missing_ok=True)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")
    print(f"{catalog['source_build']} → {args.output}")


if __name__ == "__main__":
    main()
