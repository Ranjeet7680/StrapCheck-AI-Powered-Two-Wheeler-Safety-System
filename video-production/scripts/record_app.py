"""
Launches StrapCheck FastAPI backend + Vite frontend locally, drives Playwright Chromium
at 1920x1080 with smooth animated cursor & realistic interactions, captures live screen
recordings of every requested module, and transcodes them to 1920x1080 @ 30fps MP4s.
"""

import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import urllib.request
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parents[2]
VP_ROOT = WORKSPACE / "video-production"
RAW_DIR = VP_ROOT / "recordings" / "raw"
MP4_DIR = VP_ROOT / "recordings"
PUBLIC_REC_DIR = VP_ROOT / "public" / "recordings"

for d in (RAW_DIR, MP4_DIR, PUBLIC_REC_DIR):
    d.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

CURSOR_INJECT_JS = """
(() => {
  if (document.getElementById('sc-demo-cursor')) return;
  const cursor = document.createElement('div');
  cursor.id = 'sc-demo-cursor';
  cursor.style.cssText = [
    'position: fixed',
    'left: 960px',
    'top: 540px',
    'width: 22px',
    'height: 22px',
    'border-radius: 50%',
    'border: 3px solid #22C55E',
    'background: rgba(34, 197, 94, 0.25)',
    'box-shadow: 0 0 18px rgba(34, 197, 94, 0.75)',
    'pointer-events: none',
    'z-index: 999999',
    'transform: translate(-50%, -50%)',
    'transition: left 0.45s cubic-bezier(0.22, 1, 0.36, 1), top 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.15s ease'
  ].join(';');
  document.body.appendChild(cursor);
  window.__moveDemoCursor = (x, y, click = false) => {
    const el = document.getElementById('sc-demo-cursor');
    if (!el) return;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    if (click) {
      el.style.transform = 'translate(-50%, -50%) scale(0.75)';
      setTimeout(() => { el.style.transform = 'translate(-50%, -50%) scale(1)'; }, 180);
    }
  };
})();
"""


def _wait_http(url: str, timeout: float = 35.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status < 400:
                    return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"Timed out waiting for {url}")


def _smooth_click(page, locator, pause: float = 0.65) -> None:
    page.evaluate(CURSOR_INJECT_JS)
    locator.scroll_into_view_if_needed()
    box = locator.bounding_box()
    if box:
        cx = box["x"] + box["width"] / 2
        cy = box["y"] + box["height"] / 2
        page.evaluate(f"window.__moveDemoCursor({cx:.1f}, {cy:.1f}, true)")
        time.sleep(0.45)
    locator.click()
    time.sleep(pause)


def _transcode_clip(webm_path: Path, out_name: str) -> None:
    out_mp4 = MP4_DIR / out_name
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-i",
            str(webm_path),
            "-vf",
            "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=30",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            "-an",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )
    shutil.copy2(out_mp4, PUBLIC_REC_DIR / out_name)


def record_scenes() -> None:
    env = os.environ.copy()
    env["DATABASE_URL"] = "sqlite+aiosqlite:///./strapcheck_demo_rec.db"
    env["AI_MODEL_MODE"] = "demo"

    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"],
        cwd=str(WORKSPACE / "backend"),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    frontend_proc = subprocess.Popen(
        ["npm.cmd", "run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"],
        cwd=str(WORKSPACE / "frontend"),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        _wait_http("http://127.0.0.1:8000/health")
        _wait_http("http://127.0.0.1:5173")

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            def new_ctx():
                return browser.new_context(
                    viewport={"width": 1920, "height": 1080},
                    record_video_dir=str(RAW_DIR),
                    record_video_size={"width": 1920, "height": 1080},
                )

            # 1. Landing Page + Interactive Simulator
            ctx = new_ctx()
            page = ctx.new_page()
            page.goto("http://127.0.0.1:5173", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(1.5)
            page.evaluate("window.scrollTo({top: 680, behavior: 'smooth'})")
            time.sleep(1.2)
            _smooth_click(page, page.get_by_label("Rider wearing helmet"), 0.5)
            _smooth_click(page, page.get_by_label("Rider chin strap checked"), 0.5)
            _smooth_click(page, page.get_by_label("Manual helmet fit inspected (Two-Finger Rule)"), 1.2)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene02_landing.mp4")

            # Helper for authenticated scenes
            def logged_in_context(demo_btn_label: str = "Demo Rider"):
                c = new_ctx()
                pg = c.new_page()
                pg.goto("http://127.0.0.1:5173/auth", wait_until="networkidle")
                pg.evaluate(CURSOR_INJECT_JS)
                pg.get_by_role("button", name=demo_btn_label).click()
                pg.wait_for_url("**/dashboard", timeout=10000)
                time.sleep(0.8)
                return c, pg

            # 2. Rider Dashboard
            ctx, page = logged_in_context("Demo Rider")
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(1.6)
            page.evaluate("window.scrollTo({top: 320, behavior: 'smooth'})")
            time.sleep(1.6)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene03_dashboard.mp4")

            # 3. AI Helmet Scanner (Unfastened -> Fastened)
            ctx, page = logged_in_context("Demo Rider")
            page.goto("http://127.0.0.1:5173/scanner", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            select = page.locator("select").nth(1)
            select.select_option("unfastened_strap")
            _smooth_click(page, page.get_by_role("button", name="Run AI Scan"), 2.0)
            select.select_option("compliant_rider")
            _smooth_click(page, page.get_by_role("button", name="Retry Scan"), 2.0)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene04_scanner.mp4")

            # 4. Passenger Verification & Checklist Completion
            ctx, page = logged_in_context("Demo Rider")
            page.goto("http://127.0.0.1:5173/scanner", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            _smooth_click(page, page.get_by_label("Pillion passenger riding today"), 0.5)
            page.locator("select").nth(1).select_option("rider_and_passenger_compliant")
            _smooth_click(page, page.get_by_role("button", name="Run AI Scan"), 1.2)
            _smooth_click(page, page.get_by_label("Manual two-finger chin strap tension check"), 0.5)
            _smooth_click(page, page.get_by_role("button", name="Complete & Record Verification"), 1.8)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene05_passenger.mp4")

            # 5. Smart Helmet IoT Connectivity
            ctx, page = logged_in_context("Demo Rider")
            page.goto("http://127.0.0.1:5173/devices", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(1.2)
            _smooth_click(page, page.get_by_role("button", name="Push Simulated Sensor Reading").first, 2.2)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene06_iot.mp4")

            # 6. Emergency SOS & Possible Crash Countdown
            ctx, page = logged_in_context("Demo Rider")
            page.goto("http://127.0.0.1:5173/sos", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(0.9)
            _smooth_click(page, page.get_by_role("button", name="Simulate Crash Sensor (10s)"), 2.4)
            _smooth_click(page, page.get_by_role("button", name="I'm Safe — Cancel Alert"), 1.2)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene07_sos.mp4")

            # 7. Safety Analytics & Fleet Management Portal
            ctx = new_ctx()
            page = ctx.new_page()
            page.goto("http://127.0.0.1:5173/auth", wait_until="networkidle")
            page.get_by_role("button", name="Fleet Manager").click()
            page.wait_for_url("**/fleet", timeout=10000)
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(2.2)
            page.goto("http://127.0.0.1:5173/analytics", wait_until="networkidle")
            page.evaluate(CURSOR_INJECT_JS)
            time.sleep(2.2)
            vid_path = Path(page.video.path())
            ctx.close()
            _transcode_clip(vid_path, "scene08_analytics_fleet.mp4")

            browser.close()
    finally:
        backend_proc.terminate()
        frontend_proc.terminate()
        demo_db = WORKSPACE / "backend" / "strapcheck_demo_rec.db"
        if demo_db.exists():
            try:
                demo_db.unlink()
            except OSError:
                pass


if __name__ == "__main__":
    record_scenes()
    print("All 7 live application recordings captured and transcoded to 1920x1080 @ 30fps.")
