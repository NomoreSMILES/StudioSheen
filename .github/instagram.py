"""Fetch Studio Sheen's public feed. Only scheduled refreshes may skip outages."""
import json
import os
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request

USERNAME = "studio.sheen.ut"
VERSION = "v27.0"


class FeedUnavailable(Exception):
    pass


class AccessBlocked(FeedUnavailable):
    pass


def request(host, path, **params):
    url = f"https://graph.{host}.com/{VERSION}/{path}?" + urllib.parse.urlencode(params)
    token = os.environ["INSTAGRAM_ACCESS_TOKEN"].strip()
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as exc:
        try:
            error = json.loads(exc.read()).get("error", {})
        except ValueError:
            error = {}
        code, sub = error.get("code"), error.get("error_subcode")
        hint = ""
        if str(sub) == "5258005":
            raise AccessBlocked(
                f"Meta {code}/{sub}. Check the app owner's Meta developer dashboard "
                "for account confirmation or access restrictions."
            ) from None
        elif str(code) == "190":
            hint = " Check or renew INSTAGRAM_ACCESS_TOKEN."
        raise FeedUnavailable(
            f"{host} {path.split('/')[-1]} HTTP {exc.code}, Meta {code}/{sub}.{hint}"
        ) from None
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        raise FeedUnavailable(f"{host} API unavailable or invalid response") from None


def discover():
    token = os.getenv("INSTAGRAM_ACCESS_TOKEN", "").strip()
    if not token:
        raise FeedUnavailable("Missing INSTAGRAM_ACCESS_TOKEN")
    if token.startswith("IG"):
        profile = request("instagram", "me", fields="id,username")
        if profile.get("username") == USERNAME:
            return "instagram", "me"
        raise FeedUnavailable("Instagram token does not match @" + USERNAME)

    failures = []
    for path, fields in [
        ("me/accounts", "instagram_business_account{id,username}"),
        ("me/assigned_instagram_accounts", "id,username"),
        ("me", "instagram_business_account{id,username}"),
    ]:
        try:
            result = request("facebook", path, fields=fields)
        except AccessBlocked:
            raise
        except FeedUnavailable as exc:
            failures.append(str(exc))
            continue
        for item in result.get("data", [result]):
            account = item.get("instagram_business_account") or item
            if account.get("username") == USERNAME and account.get("id"):
                return "facebook", str(account["id"])
    raise FeedUnavailable("Cannot access @" + USERNAME + ". " + " ".join(failures))


def refresh():
    host, account = discover()
    response = request(host, account + "/media", limit=12,
                       fields="id,caption,media_type,media_url,thumbnail_url,permalink,timestamp")
    posts = [p for p in response["data"] if p.get("permalink") and
             p.get("thumbnail_url" if p.get("media_type") == "VIDEO" else "media_url")]
    if not posts:
        raise FeedUnavailable("No displayable Instagram posts or Reel covers returned")
    posts.sort(key=lambda p: p["timestamp"], reverse=True)
    try:
        profile = request(host, account,
                          fields="id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count")
    except FeedUnavailable as exc:
        print(f"::warning::Profile unavailable. {exc}")
        profile = {"username": USERNAME, "name": "Studio Sheen"}
    Path("instagram-profile.json").write_text(json.dumps(profile))
    Path("instagram.json").write_text(json.dumps(posts))
    print(f"Retrieved {len(posts)} posts including {sum(p.get('media_type') == 'VIDEO' for p in posts)} videos.")


def main():
    try:
        refresh()
    except FeedUnavailable as exc:
        if os.getenv("GITHUB_EVENT_NAME") != "schedule":
            raise SystemExit(str(exc)) from None
        message = f"Instagram refresh skipped. Keeping the live site unchanged. {exc}"
        print(f"::warning::{message}")
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
            print(message, file=summary)
        return
    with open(os.environ["GITHUB_OUTPUT"], "a") as output:
        print("ready=true", file=output)


if __name__ == "__main__":
    main()
