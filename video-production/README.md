# StrapCheck AI — Video Production Module

Autonomous **Playwright + Edge-TTS + FFmpeg + Remotion** pipeline that records the live StrapCheck AI application, synthesizes timed English narration and royalty-free futuristic ambient audio, generates synchronized `Subtitles.srt`, and renders:

- `output/StrapCheck_AI_Demo_1080p.mp4` (120 seconds, `1920×1080 @ 30fps`)
- `output/StrapCheck_AI_Trailer_30sec.mp4` (30 seconds, `1920×1080 @ 30fps`)
- `output/StrapCheck_AI_Thumbnail.png` (`1920×1080`)
- `output/Voiceover.mp3`
- `output/Subtitles.srt`

## Render Pipeline

```powershell
# 1. Install Remotion dependencies
cd video-production
npm install

# 2. Record live application screens (starts FastAPI + Vite automatically)
python scripts/record_app.py

# 3. Generate timed Edge-TTS narration, futuristic BGM, and Subtitles.srt
python scripts/generate_audio.py

# 4. Render 120s Full HD demo, 30s trailer, and thumbnail via Remotion
npm run render:demo
npm run render:trailer
npm run render:thumb
```

## Interactive Preview
```powershell
npm run studio
```
