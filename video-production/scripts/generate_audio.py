"""
Generates timed Edge-TTS voice-over narration, synthesized futuristic ambient BGM,
mixed master audio (with ducking + fade-in/out), Subtitles.srt, and TypeScript
caption timings for Remotion.
"""

import asyncio
from dataclasses import dataclass
import json
from pathlib import Path
import shutil
import subprocess
import wave
import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "audio"
SUB_DIR = ROOT / "subtitles"
OUTPUT_DIR = ROOT / "output"
PUBLIC_AUDIO_DIR = ROOT / "public" / "audio"
SRC_DIR = ROOT / "src"

for d in (AUDIO_DIR, SUB_DIR, OUTPUT_DIR, PUBLIC_AUDIO_DIR, SRC_DIR):
    d.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
VOICE = "en-US-AndrewNeural"  # Natural confident narrator; fallback handled if offline


@dataclass
class SceneCue:
    scene_id: int
    start_sec: float
    end_sec: float
    text: str


CUES = [
    SceneCue(
        1,
        0.4,
        11.6,
        "Every journey begins with a decision. For two-wheeler riders, that decision can make a difference between safety and serious injury.",
    ),
    SceneCue(
        2,
        12.4,
        24.6,
        "Introducing StrapCheck AI, an intelligent road safety platform designed to protect riders and passengers before their journey begins.",
    ),
    SceneCue(
        3,
        25.4,
        39.5,
        "Our intuitive dashboard brings helmet verification, personalized safety scores and preventive safety recommendations into one seamless experience.",
    ),
    SceneCue(
        4,
        40.4,
        57.5,
        "Using computer vision and machine learning, StrapCheck AI is designed to detect helmets and assess visible chin strap fastening, helping riders identify potential safety issues before starting their journey.",
    ),
    SceneCue(
        5,
        58.4,
        71.5,
        "Our guided pre-ride checklist supports both rider and passenger protection, encouraging responsible riding through simple and accessible safety checks.",
    ),
    SceneCue(
        6,
        72.4,
        85.5,
        "Optional smart helmet integration combines IoT sensors and wireless connectivity to provide additional buckle status information and device monitoring.",
    ),
    SceneCue(
        7,
        86.4,
        99.5,
        "Emergency assistance combines GPS-based location sharing, SOS alerts and potential accident detection to help riders access support when needed.",
    ),
    SceneCue(
        8,
        100.4,
        111.5,
        "Intelligent safety analytics help riders and fleet operators understand compliance trends and encourage safer transportation.",
    ),
    SceneCue(
        9,
        112.2,
        119.6,
        "StrapCheck AI. Strap before you start. Ride safe. Save lives. Developed by Ranjeet Kumar.",
    ),
]


def _probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [FFMPEG, "-i", str(path)],
        stderr=subprocess.STDOUT,
        text=True,
    ) if False else None
    proc = subprocess.run(
        [FFMPEG, "-i", str(path)],
        capture_output=True,
        text=True,
    )
    for line in proc.stderr.splitlines():
        if "Duration:" in line:
            t_str = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t_str.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 0.0


async def _synth_edge_tts(text: str, out_mp3: Path, rate: str = "+0%") -> None:
    import edge_tts

    comm = edge_tts.Communicate(text, VOICE, rate=rate)
    await comm.save(str(out_mp3))


def _synth_pyttsx3_fallback(text: str, out_wav: Path) -> None:
    import pyttsx3

    engine = pyttsx3.init()
    engine.setProperty("rate", 168)
    engine.save_to_file(text, str(out_wav))
    engine.runAndWait()


def generate_narration_segments() -> list[dict]:
    temp_dir = AUDIO_DIR / "segments"
    temp_dir.mkdir(parents=True, exist_ok=True)
    metadata: list[dict] = []

    for cue in CUES:
        max_window = cue.end_sec - cue.start_sec
        seg_mp3 = temp_dir / f"scene_{cue.scene_id:02d}.mp3"
        seg_wav = temp_dir / f"scene_{cue.scene_id:02d}.wav"

        tts_ok = False
        for rate in ("+0%", "+8%", "+16%"):
            try:
                asyncio.run(_synth_edge_tts(cue.text, seg_mp3, rate=rate))
                dur = _probe_duration(seg_mp3)
                if dur <= max_window or rate == "+16%":
                    subprocess.run(
                        [FFMPEG, "-y", "-i", str(seg_mp3), "-ar", "44100", "-ac", "2", str(seg_wav)],
                        check=True,
                        capture_output=True,
                    )
                    tts_ok = True
                    break
            except Exception:
                break

        if not tts_ok:
            raw_wav = temp_dir / f"scene_{cue.scene_id:02d}_raw.wav"
            _synth_pyttsx3_fallback(cue.text, raw_wav)
            subprocess.run(
                [FFMPEG, "-y", "-i", str(raw_wav), "-ar", "44100", "-ac", "2", str(seg_wav)],
                check=True,
                capture_output=True,
            )

        dur = _probe_duration(seg_wav)
        if dur > max_window:
            speed = min(1.35, dur / max_window)
            sped_wav = temp_dir / f"scene_{cue.scene_id:02d}_fit.wav"
            subprocess.run(
                [
                    FFMPEG,
                    "-y",
                    "-i",
                    str(seg_wav),
                    "-filter:a",
                    f"atempo={speed:.3f}",
                    "-ar",
                    "44100",
                    "-ac",
                    "2",
                    str(sped_wav),
                ],
                check=True,
                capture_output=True,
            )
            shutil.move(str(sped_wav), str(seg_wav))
            dur = _probe_duration(seg_wav)

        metadata.append({
            "scene_id": cue.scene_id,
            "start_sec": cue.start_sec,
            "end_sec": min(cue.end_sec, round(cue.start_sec + dur + 0.15, 3)),
            "text": cue.text,
            "wav_path": str(seg_wav),
        })
    return metadata


def synthesize_futuristic_bgm(duration_sec: float = 120.0, sr: int = 44100) -> Path:
    """Create a royalty-free soft futuristic ambient instrumental pad + subtle pulse."""
    n = int(duration_sec * sr)
    t = np.linspace(0, duration_sec, n, endpoint=False, dtype=np.float32)

    # Warm ambient chord progression (Cm9 -> Abmaj7 -> Eb -> Bb) cycling every 16s
    chords = [
        (130.81, 196.00, 233.08, 293.66),  # Cm9
        (103.83, 155.56, 196.00, 261.63),  # Abmaj7
        (155.56, 233.08, 293.66, 392.00),  # Ebmaj7
        (116.54, 174.61, 233.08, 293.66),  # Bbadd9
    ]
    pad = np.zeros(n, dtype=np.float32)
    chord_len = 4.0  # seconds per chord
    for idx in range(int(duration_sec // chord_len)):
        s_i = int(idx * chord_len * sr)
        e_i = min(n, int((idx + 1) * chord_len * sr))
        tt = t[s_i:e_i] - (idx * chord_len)
        freqs = chords[idx % len(chords)]
        env = np.sin(np.pi * tt / chord_len) ** 0.45
        layer = sum(np.sin(2 * np.pi * f * tt) * (0.24 / (k + 1)) for k, f in enumerate(freqs))
        pad[s_i:e_i] = layer * env

    # Gentle futuristic arpeggiated pulse every 0.5s
    pulse_env = np.exp(-6.5 * (t % 0.5))
    pulse = 0.05 * np.sin(2 * np.pi * 523.25 * t) * pulse_env

    # Stereo subtle shimmer + master fade-in (2s) and fade-out (3s)
    mix = pad + pulse
    fade_in = np.minimum(1.0, t / 2.0)
    fade_out = np.minimum(1.0, (duration_sec - t) / 3.0)
    mix = mix * fade_in * fade_out * 0.22

    left = np.clip(mix, -0.95, 0.95)
    right = np.clip(np.roll(mix, 240), -0.95, 0.95)
    stereo = np.stack([left, right], axis=1)
    pcm = (stereo * 32767).astype(np.int16)

    bgm_wav = AUDIO_DIR / "futuristic_bgm.wav"
    with wave.open(str(bgm_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    return bgm_wav


def build_master_audio_and_srt(segments: list[dict], bgm_wav: Path) -> None:
    sr = 44100
    total_samples = int(120.0 * sr)
    voice_buf = np.zeros((total_samples, 2), dtype=np.float32)

    for seg in segments:
        with wave.open(seg["wav_path"], "rb") as wf:
            frames = wf.readframes(wf.getnframes())
            arr = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32767.0
            arr = arr.reshape(-1, wf.getnchannels())
            if arr.shape[1] == 1:
                arr = np.repeat(arr, 2, axis=1)
        start_idx = int(seg["start_sec"] * sr)
        end_idx = min(total_samples, start_idx + len(arr))
        voice_buf[start_idx:end_idx] += arr[: end_idx - start_idx]

    # Save pure Voiceover.wav -> Voiceover.mp3
    voice_wav = AUDIO_DIR / "Voiceover.wav"
    with wave.open(str(voice_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((np.clip(voice_buf, -0.98, 0.98) * 32767).astype(np.int16).tobytes())

    voice_mp3 = AUDIO_DIR / "Voiceover.mp3"
    subprocess.run(
        [FFMPEG, "-y", "-i", str(voice_wav), "-b:a", "192k", str(voice_mp3)],
        check=True,
        capture_output=True,
    )
    shutil.copy2(voice_mp3, OUTPUT_DIR / "Voiceover.mp3")
    shutil.copy2(voice_mp3, PUBLIC_AUDIO_DIR / "Voiceover.mp3")

    # Mix Voiceover + ducked futuristic BGM -> mixed_master.mp3
    with wave.open(str(bgm_wav), "rb") as wf:
        bgm_arr = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32767.0
        bgm_arr = bgm_arr.reshape(-1, 2)[:total_samples]

    # Duck BGM slightly where voice is active
    voice_energy = np.abs(voice_buf).mean(axis=1)
    duck_mask = np.where(voice_energy > 0.015, 0.45, 0.90).astype(np.float32)[:, None]
    master = np.clip(voice_buf * 0.95 + bgm_arr * duck_mask, -0.98, 0.98)

    master_wav = AUDIO_DIR / "mixed_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((master * 32767).astype(np.int16).tobytes())

    master_mp3 = AUDIO_DIR / "mixed_master.mp3"
    subprocess.run(
        [FFMPEG, "-y", "-i", str(master_wav), "-b:a", "192k", str(master_mp3)],
        check=True,
        capture_output=True,
    )
    shutil.copy2(master_mp3, PUBLIC_AUDIO_DIR / "mixed_master.mp3")

    # Build Subtitles.srt and src/subtitlesData.ts
    def fmt_srt(sec: float) -> str:
        ms = int(round((sec % 1) * 1000))
        total_s = int(sec)
        h = total_s // 3600
        m = (total_s % 3600) // 60
        s = total_s % 60
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    srt_lines: list[str] = []
    ts_entries: list[dict] = []
    for idx, seg in enumerate(segments, start=1):
        srt_lines.append(f"{idx}\n{fmt_srt(seg['start_sec'])} --> {fmt_srt(seg['end_sec'])}\n{seg['text']}\n")
        ts_entries.append({
            "id": idx,
            "startFrame": int(round(seg["start_sec"] * 30)),
            "endFrame": int(round(seg["end_sec"] * 30)),
            "text": seg["text"],
        })

    srt_content = "\n".join(srt_lines)
    (SUB_DIR / "Subtitles.srt").write_text(srt_content, encoding="utf-8")
    (OUTPUT_DIR / "Subtitles.srt").write_text(srt_content, encoding="utf-8")

    ts_code = (
        "// Auto-generated synchronized caption cues from generate_audio.py\n"
        "export interface SubtitleCue { id: number; startFrame: number; endFrame: number; text: string; }\n"
        f"export const SUBTITLE_CUES: SubtitleCue[] = {json.dumps(ts_entries, indent=2)};\n"
    )
    (SRC_DIR / "subtitlesData.ts").write_text(ts_code, encoding="utf-8")


if __name__ == "__main__":
    print("Synthesizing 9 timed narration cues...")
    segs = generate_narration_segments()
    print("Synthesizing royalty-free futuristic ambient BGM...")
    bgm = synthesize_futuristic_bgm()
    print("Mixing Voiceover.mp3, mixed_master.mp3, and Subtitles.srt...")
    build_master_audio_and_srt(segs, bgm)
    print("Audio & subtitle generation complete.")
