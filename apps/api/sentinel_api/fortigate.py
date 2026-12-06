"""FortiGate attack logs (anomaly / IPS) out of syslog messages, and IP reputation for the attacker.

FortiGate sends key=value logs, e.g.
  date=2026-10-05 time=18:26:38 devname="FGT-HQ" type="utm" subtype="anomaly" severity="critical"
  srcip=178.64.174.46 srccountry="Russian Federation" srcport=6881 dstip=203.0.113.10 dstport=54305
  proto=17 service="udp/54305" count=21 action="clear_session" attack="udp_flood"
  msg="anomaly: udp_flood, 301 > threshold 300, repeats 21 times since last log, pps 283 of prior second"

Parsing is done when reading (the syslog receiver stays a plain, fast writer).

IP reputation (VPN/proxy/hosting, ISP) comes from IPHub only when IPHUB_API_KEY is set: the attacker's
public address is sent to iphub.info (an external service, opted in by the owner on 2026-12-06). Private
addresses are never sent. Answers are cached for a day.
"""

import json
import os
import re
from ipaddress import ip_address
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from redis.exceptions import RedisError

from .storage import connect_redis

KV = re.compile(r'([A-Za-z_][A-Za-z0-9_]*)=("(?:[^"\\]|\\.)*"|[^\s"]+)')
ATTACK_SUBTYPES = {"anomaly", "ips"}
SEVERITIES = ("critical", "high", "medium", "low", "information")
REPEATS = re.compile(r"repeats (\d+) times")
LIKE = (
    '%subtype="anomaly"%',
    '%subtype="ips"%',
    '%type="anomaly"%',
    "%subtype=anomaly%",
    "%subtype=ips%",
)


def fields(message: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for key, value in KV.findall(message):
        if value.startswith('"') and value.endswith('"'):
            value = value[1:-1].replace('\\"', '"')
        out.setdefault(key.lower(), value[:500])
    return out


def number(value: str | None) -> int | None:
    try:
        return int(value) if value is not None else None
    except ValueError:
        return None


def public_ip(value: str | None) -> str | None:
    try:
        address = ip_address((value or "").strip())
    except ValueError:
        return None
    return str(address) if address.is_global else None


def attack(message: str) -> dict | None:
    """An attack event out of one FortiGate log line, or None when it is not one."""
    f = fields(message)
    subtype = f.get("subtype") or (
        f.get("type") if f.get("type") in ATTACK_SUBTYPES else None
    )
    if subtype not in ATTACK_SUBTYPES or not f.get("srcip"):
        return None
    severity = (f.get("severity") or f.get("crlevel") or "").lower()
    if severity not in SEVERITIES:
        severity = {
            "alert": "critical",
            "emergency": "critical",
            "error": "high",
            "warning": "medium",
        }.get(f.get("level", "").lower(), "medium")
    message_text = f.get("msg", "")
    repeats = number(f.get("count"))
    if repeats is None and (match := REPEATS.search(message_text)):
        repeats = int(match.group(1))
    ref = f.get("ref", "")
    name = f.get("attack") or f.get("attackname") or "?"
    return {
        "time": " ".join(part for part in (f.get("date"), f.get("time")) if part)
        or None,
        "device": f.get("devname"),
        "kind": subtype,
        "severity": severity,
        "src_ip": f.get("srcip"),
        "src_country": f.get("srccountry")
        if f.get("srccountry") not in (None, "Reserved")
        else None,
        "src_port": number(f.get("srcport")),
        "dst_ip": f.get("dstip"),
        "dst_port": number(f.get("dstport")),
        "attack": name,
        "service": f.get("service"),
        "proto": number(f.get("proto")),
        "repeats": repeats,
        "action": f.get("action"),
        "message": message_text,
        "ref": ref if ref.startswith(("http://", "https://")) else None,
        "fortiguard": ref
        if ref.startswith(("http://", "https://"))
        else f"https://www.fortiguard.com/search?q={quote(name)}&engine=1",
    }


# ---------- IP reputation ----------

BLOCK = {0: "residential", 1: "hosting", 2: "mixed"}


def reputation(ip: str, opener=urlopen) -> dict | None:
    """{'kind': residential|hosting|mixed, 'isp', 'country'} from IPHub, cached; None when not available."""
    address = public_ip(ip)
    key = os.getenv("IPHUB_API_KEY", "").strip()
    if not address or not key:
        return None
    cache_key = f"nazar:iphub:{address}"
    try:
        with connect_redis() as client:
            cached = client.get(cache_key)
        if cached:
            return json.loads(cached)
    except (RedisError, ValueError):
        pass
    request = Request(f"https://v2.api.iphub.info/ip/{address}", headers={"X-Key": key})
    try:
        with opener(request, timeout=4) as response:  # noqa: S310 - fixed https host
            body = json.loads(response.read())
    except (HTTPError, URLError, TimeoutError, OSError, ValueError):
        return None
    result = {
        "kind": BLOCK.get(body.get("block"), "mixed"),
        "isp": str(body.get("isp") or "")[:120] or None,
        "country": str(body.get("countryCode") or "")[:4] or None,
    }
    try:
        with connect_redis() as client:
            client.set(cache_key, json.dumps(result), ex=86400)
    except RedisError:
        pass
    return result
