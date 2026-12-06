"""
TFT Set 19: Match History Fetcher (Riot Official API + Local LCU Client)
========================================================================
Tự lấy dữ liệu trận đấu trực tiếp từ Riot Official API (ACCOUNT-V1 + TFT-MATCH-V1)
hoặc từ League/TFT Client đang mở trên máy (Local LCU lockfile), không qua bên thứ 3.
"""

from __future__ import annotations
import base64
import json
import os
import re
import ssl
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / ".env"
LIVE_CATALOG_PATH = BASE_DIR / "data" / "live_catalog.json"
PBE_PATH = BASE_DIR / "data" / "pbe_19.1.0.json"

LCU_LOCKFILE_CANDIDATES = [
    Path("/Applications/League of Legends.app/Contents/LoL/lockfile"),
    Path.home() / "Applications" / "League of Legends.app" / "Contents" / "LoL" / "lockfile",
    Path("/Applications/Riot Games/League of Legends/lockfile"),
]


def load_dotenv(env_path: Path = ENV_PATH) -> Dict[str, str]:
    """Load simple KEY=VALUE pairs from .env without external dependencies."""
    loaded: Dict[str, str] = {}
    if not env_path.exists():
        return loaded
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k, v = k.strip(), v.strip().strip('"').strip("'")
        if k and k not in os.environ and v:
            os.environ[k] = v
        loaded[k] = v
    return loaded


def _build_name_maps() -> Tuple[Dict[str, str], Dict[str, str]]:
    """Build ID -> display name maps from live_catalog.json (fallback pbe_19.1.0.json)."""
    champ_map: Dict[str, str] = {}
    item_map: Dict[str, str] = {}
    catalog_file = LIVE_CATALOG_PATH if LIVE_CATALOG_PATH.exists() else PBE_PATH
    if not catalog_file.exists():
        return champ_map, item_map
    data = json.loads(catalog_file.read_text(encoding="utf-8"))
    for c in data.get("champions", []):
        cid = c.get("id", "")
        name = c.get("name", cid)
        if cid:
            champ_map[cid.lower()] = name
    for it in data.get("items", []):
        iid = it.get("id", "")
        name = it.get("name", iid)
        if iid:
            item_map[iid.lower()] = name
    return champ_map, item_map


def _clean_id(raw_id: str, lookup: Dict[str, str]) -> str:
    if not raw_id:
        return ""
    low = raw_id.lower()
    if low in lookup:
        return lookup[low]
    cleaned = re.sub(r"^(TFT\d+_|TFT_Item_|DA_|DA_Item_)", "", raw_id, flags=re.IGNORECASE)
    cleaned = re.sub(r"19$", "", cleaned)
    return cleaned


def _http_json(
    url: str,
    headers: Optional[Dict[str, str]] = None,
    verify_ssl: bool = True,
) -> Any:
    req_headers = {"User-Agent": "TFT-Set19-Analyzer/1.0"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers)
    ctx = None
    if not verify_ssl:
        ctx = ssl._create_unverified_context()
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} from {url}: {body[:200]}") from e


# ---------------------------------------------------------------------------
# MODE 1: LOCAL LCU CLIENT (Không cần API Key)
# ---------------------------------------------------------------------------
def find_lcu_credentials() -> Optional[Tuple[int, str]]:
    """Find running League/TFT Client port and auth token via lockfile or process args."""
    for path in LCU_LOCKFILE_CANDIDATES:
        if path.exists():
            parts = path.read_text(encoding="utf-8", errors="ignore").strip().split(":")
            if len(parts) >= 4:
                return int(parts[2]), parts[3]

    try:
        out = subprocess.check_output(["ps", "aux"], text=True, stderr=subprocess.DEVNULL)
        for line in out.splitlines():
            if "LeagueClientUx" in line:
                port_m = re.search(r"--app-port=(\d+)", line)
                tok_m = re.search(r"--remoting-auth-token=([^\s]+)", line)
                if port_m and tok_m:
                    return int(port_m.group(1)), tok_m.group(1)
    except Exception:
        pass
    return None


def fetch_lcu_matches(count: int = 5) -> Dict[str, Any]:
    """Read current summoner PUUID and recent TFT matches from local LCU."""
    creds = find_lcu_credentials()
    if not creds:
        raise RuntimeError(
            "Không tìm thấy League/TFT Client đang mở trên máy (không có lockfile hoặc LeagueClientUx)."
        )
    port, token = creds
    auth = base64.b64encode(f"riot:{token}".encode("utf-8")).decode("ascii")
    headers = {"Authorization": f"Basic {auth}", "Accept": "application/json"}
    base = f"https://127.0.0.1:{port}"

    summoner = _http_json(f"{base}/lol-summoner/v1/current-summoner", headers=headers, verify_ssl=False)
    puuid = summoner.get("puuid", "")
    riot_id = f"{summoner.get('gameName', summoner.get('displayName', 'Unknown'))}#{summoner.get('tagLine', '')}".rstrip("#")

    history = _http_json(
        f"{base}/lol-match-history/v1/products/tft/{puuid}/matches?begin=0&count={count}",
        headers=headers,
        verify_ssl=False,
    )
    games = history.get("games", []) if isinstance(history, dict) else history
    return {"source": "lcu", "riot_id": riot_id, "puuid": puuid, "matches": games[:count]}


# ---------------------------------------------------------------------------
# MODE 2: RIOT OFFICIAL API (ACCOUNT-V1 + TFT-MATCH-V1)
# ---------------------------------------------------------------------------
def _riot_headers(api_key: str) -> Dict[str, str]:
    return {"X-Riot-Token": api_key, "Accept": "application/json"}


def resolve_riot_account_config(
    account: Optional[str] = None,
    default_region: str = "sea",
) -> Dict[str, str]:
    """Resolve Riot API credentials for a specific account profile (e.g. '1', '2') or default."""
    load_dotenv()
    raw_acc = (account or os.environ.get("RIOT_ACTIVE_ACCOUNT", "")).strip()
    if raw_acc.lower().startswith("acc"):
        raw_acc = raw_acc[3:].strip()

    if raw_acc:
        key_var = f"RIOT_API_KEY_{raw_acc}"
        api_key = os.environ.get(key_var, "").strip()
        if not api_key and raw_acc == "1":
            key_var = "RIOT_API_KEY"
            api_key = os.environ.get("RIOT_API_KEY", "").strip()

        region = (
            os.environ.get(f"RIOT_REGION_{raw_acc}", "").strip()
            or os.environ.get("RIOT_REGION", "").strip()
            or default_region
        )
        game_name = os.environ.get(f"RIOT_GAME_NAME_{raw_acc}", "").strip()
        tag_line = os.environ.get(f"RIOT_TAG_LINE_{raw_acc}", "").strip()
        if not game_name and not tag_line and raw_acc == "1":
            game_name = os.environ.get("RIOT_GAME_NAME", "").strip()
            tag_line = os.environ.get("RIOT_TAG_LINE", "").strip()

        return {
            "account": raw_acc,
            "key_env_name": key_var,
            "api_key": api_key,
            "region": region,
            "game_name": game_name,
            "tag_line": tag_line,
        }

    return {
        "account": "",
        "key_env_name": "RIOT_API_KEY",
        "api_key": os.environ.get("RIOT_API_KEY", "").strip(),
        "region": os.environ.get("RIOT_REGION", "").strip() or default_region,
        "game_name": os.environ.get("RIOT_GAME_NAME", "").strip(),
        "tag_line": os.environ.get("RIOT_TAG_LINE", "").strip(),
    }


def check_riot_api_key(api_key: str, region: str = "sea") -> Tuple[bool, str]:
    """Check whether a Riot API key is currently valid or expired (401/403)."""
    if not api_key:
        return False, "Chưa cấu hình API Key"
    # Use platform status endpoint (lightweight, works with any valid Riot dev key)
    platform_host = "vn2" if region == "sea" else region
    url = f"https://{platform_host}.api.riotgames.com/tft/status/v1/platform-data"
    req = urllib.request.Request(
        url,
        headers={**_riot_headers(api_key), "User-Agent": "TFT-Set19-Analyzer/1.0"},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status == 200:
                return True, "Còn hạn (HTTP 200)"
            return False, f"HTTP {resp.status}"
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            return False, f"Hết hạn / Không hợp lệ (HTTP {e.code}) — cần gen key mới!"
        return False, f"HTTP {e.code}"
    except Exception as e:
        return False, f"Lỗi kết nối: {e}"


def _raise_if_auth_error(exc: Exception, key_env_name: str, account: str = "") -> None:
    msg = str(exc)
    m = re.search(r"HTTP\s+(401|403)\b", msg)
    if m:
        acc_label = f"Acc {account} ({key_env_name})" if account else key_env_name
        raise RuntimeError(
            f"⚠️ API Key của {acc_label} đã HẾT HẠN hoặc không hợp lệ (HTTP {m.group(1)}). "
            "Riot Dev Key chỉ có hạn 24 giờ — hãy vào https://developer.riotgames.com/ gen key mới và cập nhật vào .env!"
        ) from exc


def fetch_riot_api_matches(
    game_name: str,
    tag_line: str,
    region: str = "sea",
    count: int = 5,
    api_key: Optional[str] = None,
    account: Optional[str] = None,
) -> Dict[str, Any]:
    """Fetch recent TFT matches via Riot Official ACCOUNT-V1 + TFT-MATCH-V1."""
    cfg = resolve_riot_account_config(account=account, default_region=region)
    key = (api_key or cfg["api_key"]).strip()
    key_env_name = cfg["key_env_name"]
    acc_label = cfg["account"]
    if not key:
        target = f"{key_env_name} (Acc {acc_label})" if acc_label else "RIOT_API_KEY"
        raise RuntimeError(f"Thiếu {target} trong môi trường hoặc file .env.")

    headers = _riot_headers(key)
    enc_name = urllib.parse.quote(game_name)
    enc_tag = urllib.parse.quote(tag_line)

    # ACCOUNT-V1 prefers asia/americas/europe (sea is not always an account routing host)
    acct_regions = ["asia", region] if region == "sea" else [region, "asia", "americas", "europe"]
    account_data = None
    last_err = None
    for ar in dict.fromkeys(acct_regions):
        try:
            account_data = _http_json(
                f"https://{ar}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/{enc_name}/{enc_tag}",
                headers=headers,
            )
            break
        except Exception as exc:
            _raise_if_auth_error(exc, key_env_name, acc_label)
            last_err = exc
    if not account_data:
        raise RuntimeError(f"Không tìm thấy Riot ID {game_name}#{tag_line}: {last_err}")

    puuid = account_data["puuid"]
    try:
        match_ids = _http_json(
            f"https://{region}.api.riotgames.com/tft/match/v1/matches/by-puuid/{puuid}/ids?count={count}",
            headers=headers,
        )
        matches = []
        for mid in match_ids[:count]:
            matches.append(
                _http_json(f"https://{region}.api.riotgames.com/tft/match/v1/matches/{mid}", headers=headers)
            )
    except Exception as exc:
        _raise_if_auth_error(exc, key_env_name, acc_label)
        raise
    return {
        "source": f"riot_api ({region})" + (f" [Acc {acc_label}]" if acc_label else ""),
        "riot_id": f"{account_data.get('gameName', game_name)}#{account_data.get('tagLine', tag_line)}",
        "puuid": puuid,
        "matches": matches,
    }


def _round_to_stage(last_round: int) -> str:
    """Convert raw Riot API last_round integer into TFT Stage-Round (e.g. 26 -> '5-1')."""
    if last_round <= 0:
        return "?"
    if last_round <= 4:
        return f"1-{last_round}"
    offset = last_round - 5
    stage = 2 + (offset // 7)
    sub = 1 + (offset % 7)
    return f"{stage}-{sub}"


def summarize_match(match_data: Dict[str, Any], target_puuid: str) -> Dict[str, Any]:
    """Extract a clean comparison between target player, Top 1, and full lobby tempo."""
    champ_map, item_map = _build_name_maps()
    info = match_data.get("info", match_data.get("json", match_data))
    participants = info.get("participants", [])

    def parse_participant(p: Dict[str, Any]) -> Dict[str, Any]:
        units = []
        for u in p.get("units", []):
            cname = _clean_id(u.get("character_id", ""), champ_map)
            items = [_clean_id(it, item_map) for it in u.get("itemNames", []) if it]
            units.append({
                "name": cname,
                "tier": u.get("tier", 1),
                "items": items,
            })
        traits = [
            f"{t.get('name', '').replace('TFT19_', '').replace('DA_', '')}({t.get('num_units', 0)})"
            for t in p.get("traits", [])
            if t.get("tier_current", 0) > 0
        ]
        augments = [
            re.sub(r"^(TFT\d+_Augment_|DA_Augment_)", "", a)
            for a in (p.get("augments") or [])
        ]
        last_round = p.get("last_round", 0)
        return {
            "puuid": p.get("puuid", ""),
            "riot_id": p.get("riotIdGameName", "?"),
            "placement": p.get("placement", 0),
            "level": p.get("level", 0),
            "last_round": last_round,
            "stage_round": _round_to_stage(last_round),
            "gold_left": p.get("gold_left", 0),
            "players_eliminated": p.get("players_eliminated", 0),
            "time_eliminated_min": round(p.get("time_eliminated", 0) / 60, 1),
            "damage_to_players": p.get("total_damage_to_players", 0),
            "augments": augments,
            "traits": traits,
            "units": units,
        }

    parsed = sorted([parse_participant(p) for p in participants], key=lambda x: x["placement"])
    me = next((x for x in parsed if x["puuid"] == target_puuid), parsed[0] if parsed else {})
    top1 = next((x for x in parsed if x["placement"] == 1), {})
    lobby_tempo = [
        {
            "placement": x["placement"],
            "riot_id": x["riot_id"],
            "level": x["level"],
            "last_round": x["last_round"],
            "stage_round": x["stage_round"],
            "gold_left": x["gold_left"],
            "time_eliminated_min": x["time_eliminated_min"],
        }
        for x in parsed
    ]
    return {
        "match_id": match_data.get("metadata", {}).get("match_id", match_data.get("gameId", "unknown")),
        "game_length_min": round(info.get("game_length", 0) / 60, 1),
        "tft_set": info.get("tft_set_number", info.get("tft_set_core_name", "")),
        "me": me,
        "top1": top1 if top1.get("puuid") != me.get("puuid") else None,
        "lobby_tempo": lobby_tempo,
    }
