#!/usr/bin/env python3
"""YouTube autoposter: uploads the next due video from youtube/queue.json.

Runs in GitHub Actions (see .github/workflows/youtube-upload.yml). Standard library only.
Secrets (repo Settings > Secrets and variables > Actions):
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN

Queue item (youtube/queue.json is a JSON list, processed in order):
  {
    "file": "videos/2027-01-01_studio_rule19_2027.mp4",   # path in this repo
    "title": "Rule #19 ... #shorts",                       # <= 100 chars
    "description": "...",
    "tags": ["backrooms", "roblox"],
    "categoryId": "20",                                    # 20 = Gaming
    "madeForKids": false,
    "privacy": "public",                                   # public | unlisted | private
    "notBefore": "2027-01-02T18:00:00+01:00"               # optional: not earlier than this
  }
Uploaded items move to youtube/log.json with the videoId.
At most one upload per MIN_GAP_HOURS (default 23) to keep one video a day.
"""
import datetime as dt
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QUEUE = os.path.join(ROOT, "youtube", "queue.json")
LOG = os.path.join(ROOT, "youtube", "log.json")
MIN_GAP_HOURS = float(os.environ.get("MIN_GAP_HOURS", "23"))


def now():
    return dt.datetime.now(dt.timezone.utc)


def parse_time(s):
    t = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=dt.timezone.utc)


def load(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def http(req):
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def access_token():
    body = urllib.parse.urlencode({
        "client_id": os.environ["YT_CLIENT_ID"],
        "client_secret": os.environ["YT_CLIENT_SECRET"],
        "refresh_token": os.environ["YT_REFRESH_TOKEN"],
        "grant_type": "refresh_token",
    }).encode()
    code, _, data = http(urllib.request.Request("https://oauth2.googleapis.com/token", data=body))
    if code != 200:
        sys.exit(f"token refresh failed: HTTP {code} {data[:300]!r}")
    return json.loads(data)["access_token"]


def upload(item, token):
    path = os.path.join(ROOT, item["file"])
    size = os.path.getsize(path)
    meta = {
        "snippet": {
            "title": item["title"][:100],
            "description": item.get("description", "")[:5000],
            "tags": item.get("tags", []),
            "categoryId": str(item.get("categoryId", "20")),
        },
        "status": {
            "privacyStatus": item.get("privacy", "public"),
            "selfDeclaredMadeForKids": bool(item.get("madeForKids", False)),
            "embeddable": True,
        },
    }
    url = ("https://www.googleapis.com/upload/youtube/v3/videos"
           "?uploadType=resumable&part=snippet,status&notifySubscribers=true")
    req = urllib.request.Request(url, data=json.dumps(meta).encode(), method="POST", headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4",
        "X-Upload-Content-Length": str(size),
    })
    code, headers, data = http(req)
    loc = headers.get("Location") or headers.get("location")
    if code != 200 or not loc:
        sys.exit(f"upload init failed: HTTP {code} {data[:500]!r}")
    with open(path, "rb") as f:
        blob = f.read()
    req = urllib.request.Request(loc, data=blob, method="PUT", headers={
        "Authorization": f"Bearer {token}",
        "Content-Type": "video/mp4",
        "Content-Length": str(size),
    })
    code, _, data = http(req)
    if code not in (200, 201):
        sys.exit(f"upload failed: HTTP {code} {data[:500]!r}")
    return json.loads(data)


def main():
    need = ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]
    if not all(os.environ.get(k) for k in need):
        print("YouTube secrets are not set yet; nothing to do.")
        return
    queue, log = load(QUEUE), load(LOG)
    if log:
        last = max(parse_time(e["uploadedAt"]) for e in log)
        gap = (now() - last).total_seconds() / 3600
        if gap < MIN_GAP_HOURS:
            print(f"last upload {gap:.1f} h ago (< {MIN_GAP_HOURS} h); waiting.")
            return
    due = [i for i in queue if not i.get("notBefore") or parse_time(i["notBefore"]) <= now()]
    if not due:
        print(f"queue: {len(queue)} item(s), none due.")
        return
    item = due[0]
    if not os.path.exists(os.path.join(ROOT, item["file"])):
        sys.exit(f"file not found in repo: {item['file']}")
    res = upload(item, access_token())
    vid = res["id"]
    status = res.get("status", {})
    print(f"uploaded {item['file']} -> https://youtube.com/shorts/{vid} "
          f"(privacy={status.get('privacyStatus')}, upload={status.get('uploadStatus')})")
    queue.remove(item)
    log.append({**item, "videoId": vid, "url": f"https://youtube.com/shorts/{vid}",
                "privacyResult": status.get("privacyStatus"),
                "uploadedAt": now().isoformat(timespec="seconds")})
    save(QUEUE, queue)
    save(LOG, log)


if __name__ == "__main__":
    main()
