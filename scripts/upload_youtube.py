import argparse
import json
import os
from datetime import datetime, timedelta, timezone
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
IST = timezone(timedelta(hours=5, minutes=30))

def get_publish_at_iso(fmt: str) -> str:
    now_ist = datetime.now(IST)
    if fmt == "long":
        target = now_ist.replace(hour=10, minute=0, second=0, microsecond=0)
    else:
        hour, minute = (18, 0) if now_ist.weekday() == 4 else (19, 30)
        target = now_ist.replace(hour=hour, minute=minute, second=0, microsecond=0)

    if target <= now_ist + timedelta(minutes=15):
        target += timedelta(days=1)
    return target.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

def upload_video(video_path: str, props_path: str, fmt: str):
    creds = Credentials.from_authorized_user_info(json.loads(os.environ["YT_TOKEN_JSON"]), SCOPES)
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())

    with open(props_path, encoding="utf-8") as f:
        meta = json.load(f)["meta"]

    youtube = build("youtube", "v3", credentials=creds)
    publish_at = get_publish_at_iso(fmt)

    body = {
        "snippet": {
            "title": meta["title"],
            "description": meta["description"],
            "categoryId": "27",
        },
        "status": {
            "privacyStatus": "private",
            "publishAt": publish_at,
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(video_path, chunksize=-1, resumable=True, mimetype="video/mp4")
    response = youtube.videos().insert(part="snippet,status", body=body, media_body=media).execute()
    print(f"Uploaded Video ID {response['id']} — scheduled for {publish_at}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--format", choices=["short", "long"], required=True)
    args = parser.parse_args()
    upload_video("out/final.mp4", "video/props.json", args.format)
