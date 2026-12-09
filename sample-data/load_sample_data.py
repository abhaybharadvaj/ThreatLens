"""Load sample-data/security-events.json into the running backend (no dependencies needed).

Usage: python load_sample_data.py [--investigate] [base_url]
"""
import json
import sys
import urllib.request
from pathlib import Path

args = [a for a in sys.argv[1:] if not a.startswith("--")]
investigate = "--investigate" in sys.argv
base = args[0] if args else "http://localhost:8080"


def call(method, url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


events = json.loads((Path(__file__).parent / "security-events.json").read_text())
for e in events:
    created = call("POST", f"{base}/api/incidents", e)
    line = f"created {created['id']}  {created['severity']:<8} {created['title']}"
    if investigate:
        done = call("POST", f"{base}/api/incidents/{created['id']}/investigate")
        line += f"  -> risk {done['investigation']['riskScore']}"
    print(line)
