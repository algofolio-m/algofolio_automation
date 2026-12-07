import argparse
import asyncio
import json
import os
import time
import edge_tts
from google import genai
from mutagen.mp3 import MP3
from market_context import get_live_market_context, get_compliant_historical_sma

DISCLAIMER = (
    "\n\nDisclaimer: This video is strictly for educational purposes and explains "
    "systematic trading concepts. It is not investment advice or a buy/sell recommendation."
)

def pick_next_topic(fmt: str) -> dict:
    with open("data/topics.json", encoding="utf-8") as f:
        topics = json.load(f)[fmt]
    with open("data/history.json", encoding="utf-8") as f:
        history = json.load(f)

    for t in topics:
        if t["id"] not in history["used_ids"]:
            history["used_ids"].append(t["id"])
            with open("data/history.json", "w", encoding="utf-8") as hf:
                json.dump(history, hf, indent=2)
            return t

    history["used_ids"] = [i for i in history["used_ids"] if not i.startswith(fmt[0].upper())]
    history["used_ids"].append(topics[0]["id"])
    with open("data/history.json", "w", encoding="utf-8") as hf:
        json.dump(history, hf, indent=2)
    return topics[0]

def generate_script_json(topic: dict, market: dict, fmt: str) -> dict:
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    length_guide = "45 seconds (approx 110 words, 3 concise bullet cards)" if fmt == "short" else "8 minutes (approx 1100 words, 5 chapters with 3 bullet points each)"

    prompt = f"""
You are the lead content writer for 'algofolio.', an Indian algorithmic trading education channel.
Format: YouTube {fmt.upper()} ({length_guide})
Core Topic: {topic['title']}
Today's Market Context: NIFTY change {market['nifty_change_pct']}%, India VIX {market['india_vix']}, Headlines: {market['headlines']}

Rules:
- Open with a sharp hook connecting today's market context (or a relevant headline) to the core topic.
- Strictly educational: NO stock tips, NO buy/sell calls, NO guaranteed return claims.
- Return ONLY valid JSON with this exact schema:
{{
  "title": "SEO YouTube title (max 70 chars)",
  "description": "Engaging description with hashtags",
  "hook": "Short punchy on-screen title (max 10 words)",
  "sections": [
    {{
      "heading": "Section or card heading",
      "bullets": ["Short sketch note 1", "Short sketch note 2"],
      "narration": "Spoken voiceover for this section"
    }}
  ]
}}
"""
    models = [
        "gemini-4-hydrogen",
        "gemini-3.8-flash",
        "gemini-3.6-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite",
    ]
    last_err = None
    for model_name in models:
        try:
            print(f"Trying Gemini model: {model_name}...")
            resp = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config={"response_mime_type": "application/json"},
            )
            print(f"Success with {model_name}")
            return json.loads(resp.text)
        except Exception as e:
            print(f"Model {model_name} busy/failed ({e}). Switching to next model...")
            last_err = e
            time.sleep(2)

    raise RuntimeError(f"All Gemini models failed. Last error: {last_err}")

async def build_assets(fmt: str):
    topic = pick_next_topic(fmt)
    market = get_live_market_context()
    data = generate_script_json(topic, market, fmt)

    fps = 30
    os.makedirs("video/public", exist_ok=True)
    sections_out = []
    total_frames = 0
    chapters_text = "\n\nChapters:\n"

    for idx, sec in enumerate(data["sections"]):
        audio_file = f"voiceover_{idx}.mp3"
        audio_path = os.path.join("video/public", audio_file)
        communicate = edge_tts.Communicate(sec["narration"], voice="en-US-AndrewNeural")
        await communicate.save(audio_path)

        dur_sec = MP3(audio_path).info.length
        frames = int((dur_sec + 0.6) * fps)

        mins, secs = divmod(int(total_frames / fps), 60)
        chapters_text += f"{mins:02d}:{secs:02d} {sec['heading']}\n"

        sections_out.append({
            "heading": sec["heading"],
            "bullets": sec["bullets"],
            "audioFile": audio_file,
            "durationInFrames": frames,
        })
        total_frames += frames

    chart_data = get_compliant_historical_sma() if topic.get("min_lag_days") else []
    description = data["description"] + (chapters_text if fmt == "long" else "") + DISCLAIMER

    props = {
        "format": fmt,
        "visual": topic["visual"],
        "hook": data["hook"],
        "marketBadge": f"NIFTY {market['nifty_change_pct']:+.2f}% | VIX {market['india_vix']}",
        "sections": sections_out,
        "chartData": chart_data,
        "durationInFrames": total_frames,
        "meta": {
            "title": data["title"] + (" #shorts" if fmt == "short" and "#shorts" not in data["title"].lower() else ""),
            "description": description,
        },
    }

    with open("video/props.json", "w", encoding="utf-8") as f:
        json.dump(props, f, indent=2)
    print(f"Prepared {fmt} video: {total_frames / fps:.1f}s across {len(sections_out)} sections.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--format", choices=["short", "long"], required=True)
    args = parser.parse_args()
    asyncio.run(build_assets(args.format))
