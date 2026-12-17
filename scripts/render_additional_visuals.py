"""
StrapCheck AI — Programmatic 16:9 Technical Diagrams, UI Mockup Plates & Annotated Dataset Visuals
Renders crisp 1600x900 dark-automotive visual figures using Matplotlib + Pillow
to complement the AI-generated gallery and Matplotlib benchmark charts.
"""

from pathlib import Path
import shutil
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ARTIFACT_DIR = Path(r"C:\Users\Victus\.gemini\antigravity\brain\0f26d882-57dc-4265-b2b4-2d9a9c02c099")
GALLERY_DIR = ROOT / "docs" / "assets" / "gallery"
WIKI_GALLERY_DIR = ROOT / "wiki" / "assets" / "gallery"

for d in (GALLERY_DIR, WIKI_GALLERY_DIR):
    d.mkdir(parents=True, exist_ok=True)

BG = "#080D17"
SURFACE = "#111827"
BORDER = "#1E293B"
GREEN = "#22C55E"
BLUE = "#2563EB"
AMBER = "#F59E0B"
RED = "#EF4444"
TEXT = "#F8FAFC"
MUTED = "#94A3B8"


def _new_canvas(title: str, subtitle: str):
    fig = plt.figure(figsize=(16, 9), dpi=100, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 160)
    ax.set_ylim(0, 90)
    ax.axis("off")
    # Header bar
    ax.add_patch(patches.Rectangle((0, 79), 160, 11, facecolor=SURFACE, edgecolor=BORDER, linewidth=1.2))
    ax.text(5, 85, title, color=TEXT, fontsize=20, fontweight="bold", va="center")
    ax.text(5, 81.2, subtitle, color=MUTED, fontsize=11.5, va="center")
    ax.add_patch(patches.FancyBboxPatch((131, 82), 24, 5, boxstyle="round,pad=0.4,rounding_size=1.2", facecolor="#14532D", edgecolor=GREEN, linewidth=1.2))
    ax.text(143, 84.5, "StrapCheck AI", color=GREEN, fontsize=12, fontweight="bold", ha="center", va="center")
    return fig, ax


def _card(ax, x, y, w, h, edge=BORDER, fill=SURFACE):
    ax.add_patch(patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.3,rounding_size=1.8", facecolor=fill, edgecolor=edge, linewidth=1.5))


def render_sos_countdown():
    fig, ax = _new_canvas("Emergency SOS & Possible-Crash Countdown", "Automated sensor anomaly vs confirmed accident distinction • India 112 shortcut")
    _card(ax, 8, 12, 68, 61, edge=RED)
    circle = patches.Circle((42, 46), 16, facecolor="#1F1218", edgecolor=RED, linewidth=5)
    ax.add_patch(circle)
    ax.text(42, 49, "08s", color=RED, fontsize=38, fontweight="bold", ha="center", va="center")
    ax.text(42, 39, "Countdown Active", color=TEXT, fontsize=13, ha="center", va="center")
    ax.text(42, 25, "High-G Sensor Anomaly (4.8G) Detected", color=AMBER, fontsize=13, fontweight="bold", ha="center")
    _card(ax, 18, 15, 48, 6.5, edge=GREEN, fill="#14532D")
    ax.text(42, 18.2, "I'm Safe — Cancel Alert", color=TEXT, fontsize=13, fontweight="bold", ha="center", va="center")

    _card(ax, 82, 44, 70, 29, edge=BLUE)
    ax.text(86, 68, "Consent-Based Location & Contact Payload", color=TEXT, fontsize=14, fontweight="bold")
    ax.text(86, 61, "• Trigger: possible_crash_sensor (Not confirmed accident)", color=MUTED, fontsize=11.5)
    ax.text(86, 55.5, "• Coordinates: 12.9716 N, 77.5946 E (OpenStreetMap Pin)", color=BLUE, fontsize=11.5)
    ax.text(86, 50, "• Contacts Ready: Meera Sharma (+91-9876543210)", color=GREEN, fontsize=11.5)

    _card(ax, 82, 12, 70, 26, edge=RED, fill="#1E1014")
    ax.text(117, 29, "India Unified Emergency Helpline", color=TEXT, fontsize=14, fontweight="bold", ha="center")
    ax.text(117, 20.5, "DIAL 112 (Direct Shortcut)", color=RED, fontsize=22, fontweight="bold", ha="center")
    fig.savefig(GALLERY_DIR / "11_sos_crash_countdown_ui.png", facecolor=BG)
    plt.close(fig)


def render_fleet_portal():
    fig, ax = _new_canvas("Fleet Safety Management Portal", "Consent-based commercial two-wheeler compliance monitoring & CSV reporting")
    kpis = [
        ("Organization", "MetroSafe Demo Fleet", BLUE),
        ("Consented Riders", "18 / 20 Active", GREEN),
        ("Avg Compliance", "91.4%", GREEN),
        ("IoT Helmets", "16 Connected", AMBER),
    ]
    for i, (lbl, val, col) in enumerate(kpis):
        x = 6 + i * 37.5
        _card(ax, x, 57, 34, 16, edge=col)
        ax.text(x + 3, 68.5, lbl, color=MUTED, fontsize=11)
        ax.text(x + 3, 62, val, color=col, fontsize=15, fontweight="bold")

    _card(ax, 6, 10, 147, 42, edge=BORDER)
    ax.text(10, 47, "Consented Fleet Rider Compliance Roster", color=TEXT, fontsize=14, fontweight="bold")
    rows = [
        ("Aarav Sharma", "Granted", "Academy Passed", "ESP32-STRAP-01", "96.0%", "Checks Completed"),
        ("Vikram Rao", "Granted", "Academy Passed", "ESP32-STRAP-02", "92.5%", "Checks Completed"),
        ("Neha Verma", "Granted", "Pending Module 3", "ESP32-STRAP-03", "84.0%", "Attention Required"),
        ("Rohan Das", "Withheld", "Academy Passed", "Manual Check", "Hidden (Consent)", "Private"),
    ]
    for idx, (name, con, trn, dev, rate, out) in enumerate(rows):
        y = 39 - idx * 7.2
        ax.add_patch(patches.Rectangle((9, y - 2.2), 140, 5.5, facecolor="#0B1220", edgecolor=BORDER, linewidth=0.8))
        ax.text(11, y, name, color=TEXT, fontsize=11, fontweight="bold")
        ax.text(38, y, f"Consent: {con}", color=GREEN if con == "Granted" else AMBER, fontsize=10.5)
        ax.text(65, y, trn, color=MUTED, fontsize=10.5)
        ax.text(94, y, dev, color=BLUE, fontsize=10.5)
        ax.text(122, y, rate, color=TEXT, fontsize=10.5, fontweight="bold")
        ax.text(135, y, out, color=GREEN if "Completed" in out else AMBER, fontsize=10)
    fig.savefig(GALLERY_DIR / "13_fleet_portal_ui.png", facecolor=BG)
    plt.close(fig)


def render_safety_academy():
    fig, ax = _new_canvas("Road Safety Academy & Educational Certificates", "Interactive helmet fit, two-finger rule, pillion safety & India 112 modules")
    mods = [
        ("Module 01", "Proper Helmet Fitting & Sizing", "5 min • Completed", GREEN),
        ("Module 02", "Chin Strap & Two-Finger Rule", "4 min • Completed", GREEN),
        ("Module 03", "Pillion Passenger Safety", "5 min • Active", BLUE),
        ("Module 04", "Defensive Riding & Blind Spots", "6 min • Pending", MUTED),
        ("Module 05", "Post-Crash Response & India 112", "5 min • Pending", MUTED),
    ]
    for i, (tag, title, meta, col) in enumerate(mods):
        y = 63 - i * 11.2
        _card(ax, 6, y, 54, 9.2, edge=col)
        ax.text(9, y + 5.8, f"{tag} • {meta}", color=col, fontsize=10, fontweight="bold")
        ax.text(9, y + 2.2, title, color=TEXT, fontsize=11.5, fontweight="bold")

    _card(ax, 66, 15, 88, 57, edge=GREEN)
    ax.text(70, 66, "Knowledge Check & Educational Certificate", color=TEXT, fontsize=16, fontweight="bold")
    ax.text(70, 59, "Q1: How many fingers should fit snugly between chin and strap?", color=TEXT, fontsize=12)
    _card(ax, 70, 49, 78, 6.5, edge=GREEN, fill="#14532D")
    ax.text(73, 52, "✓  Two fingers flat (snug resistance, no slack)", color=TEXT, fontsize=11.5, fontweight="bold")
    _card(ax, 70, 40.5, 78, 6.5, edge=BORDER, fill=BG)
    ax.text(73, 43.5, "○  Four fingers stacked", color=MUTED, fontsize=11.5)

    _card(ax, 70, 19, 78, 17, edge=BLUE, fill="#0B1528")
    ax.text(109, 31, "CERTIFICATE ID: SC-EDU-84F2A1C9", color=GREEN, fontsize=13, fontweight="bold", ha="center")
    ax.text(109, 24.5, "Educational completion record only — not an official driving qualification.", color=MUTED, fontsize=10.5, ha="center")
    fig.savefig(GALLERY_DIR / "14_safety_academy_ui.png", facecolor=BG)
    plt.close(fig)


def render_admin_console():
    fig, ax = _new_canvas("Administration & Governance Console", "System health, AI inference telemetry, RBAC role control & audit logs")
    cards = [
        ("System Health", "HEALTHY", GREEN),
        ("AI Inference Mode", "DEMO / ONNX Ready", BLUE),
        ("Mean Latency", "24.64 ms", GREEN),
        ("Uncertain Rate", "14.2%", AMBER),
    ]
    for i, (lbl, val, col) in enumerate(cards):
        x = 6 + i * 37.5
        _card(ax, x, 57, 34, 16, edge=col)
        ax.text(x + 3, 68.5, lbl, color=MUTED, fontsize=11)
        ax.text(x + 3, 61.5, val, color=col, fontsize=15, fontweight="bold")

    _card(ax, 6, 12, 72, 40, edge=BORDER)
    ax.text(10, 47, "Role-Based Access Control (RBAC)", color=TEXT, fontsize=13.5, fontweight="bold")
    users = [
        ("Aarav Sharma", "rider@strapcheck.demo", "rider", GREEN),
        ("Priya Nair", "fleet@strapcheck.demo", "fleet_manager", BLUE),
        ("Ranjeet Kumar", "admin@strapcheck.demo", "admin", AMBER),
    ]
    for i, (n, e, r, c) in enumerate(users):
        y = 38 - i * 9
        ax.text(10, y, f"{n}  ({e})", color=TEXT, fontsize=11)
        ax.text(60, y, r, color=c, fontsize=11, fontweight="bold")

    _card(ax, 84, 12, 69, 40, edge=BORDER)
    ax.text(88, 47, "Security Audit Log Stream", color=TEXT, fontsize=13.5, fontweight="bold")
    logs = [
        "auth.login            user=rider   200 OK",
        "safety.verify         score=100    checks_completed",
        "emergency.sos         countdown    cancelled_by_user",
        "admin.update_role     actor=admin  audited",
    ]
    for i, line in enumerate(logs):
        ax.text(88, 38 - i * 7.5, line, color=GREEN, fontsize=10.5, family="monospace")
    fig.savefig(GALLERY_DIR / "15_admin_console_ui.png", facecolor=BG)
    plt.close(fig)


def render_multilingual_voice():
    fig, ax = _new_canvas("Multilingual AI Voice Safety Assistant", "Short, non-distracting spoken guidance in 6 Indian languages via Web Speech API")
    langs = [
        ("English (en-IN)", '"Please fasten your helmet chin strap."', GREEN),
        ("Hindi (hi-IN)", '"Kripaya apne helmet ki thodi ki patti bandh lein."', BLUE),
        ("Bengali (bn-IN)", '"Anugraha kore apnar helmet chin strap bendhe nin."', GREEN),
        ("Tamil (ta-IN)", '"Dayavuseythu ungal helmet chin strap-ai kattavum."', BLUE),
        ("Telugu (te-IN)", '"Dayachesi mee helmet chin strap-nu biginchandi."', AMBER),
        ("Marathi (mr-IN)", '"Krupaya tumchya helmetcha patta neet bandha."', GREEN),
    ]
    for idx, (lang, phrase, col) in enumerate(langs):
        col_i = idx % 2
        row_i = idx // 2
        x = 7 + col_i * 74
        y = 54 - row_i * 21
        _card(ax, x, y, 70, 17, edge=col)
        ax.text(x + 3, y + 11.5, lang, color=col, fontsize=13, fontweight="bold")
        ax.text(x + 3, y + 5, phrase, color=TEXT, fontsize=11)
    fig.savefig(GALLERY_DIR / "16_multilingual_voice_ui.png", facecolor=BG)
    plt.close(fig)


def render_privacy_shield():
    fig, ax = _new_canvas("Privacy-by-Default & DPDP-Aligned Architecture", "Local/transient camera processing • Zero default video storage • Explicit opt-in consents")
    pillars = [
        ("1. Ephemeral Frame Processing", "Camera frames are processed in-memory\nand discarded immediately after scan.\nRaw video is never written to disk.", GREEN),
        ("2. Granular Opt-In Consents", "Separate toggles for Camera AI,\nGPS Ride/SOS Location, and\nFleet Manager Compliance Visibility.", BLUE),
        ("3. Right to Erasure & Audit", "One-click account & cascade data\ndeletion (DELETE /api/users/me) plus\nimmutable RBAC audit logs.", AMBER),
    ]
    for i, (head, body, col) in enumerate(pillars):
        x = 7 + i * 50
        _card(ax, x, 20, 46, 52, edge=col)
        ax.text(x + 23, 63, head, color=col, fontsize=13.5, fontweight="bold", ha="center")
        ax.text(x + 23, 44, body, color=TEXT, fontsize=11.5, ha="center", va="center", linespacing=1.6)
    fig.savefig(GALLERY_DIR / "17_edge_privacy_shield.png", facecolor=BG)
    plt.close(fig)


def render_dual_stage_pipeline():
    fig, ax = _new_canvas("Dual-Stage AI Architecture & Confidence Gating", "YOLOv8n Head/Strap-ROI Detector + Asymmetric-Loss MobileNetV3 Chin-Strap Classifier")
    stages = [
        (5, "Input Frame", "640x640 RGB\nLuma Quality Check\n(Y < 55 => Poor)", BLUE),
        (37, "Stage 1: YOLOv8n", "Detects Rider &\nPillion Head +\nchin_strap_roi", GREEN),
        (69, "Stage 2: MobileNetV3", "Asymmetric Loss\nw=[1.0, 2.8, 1.5, 1.3]\nFAR-Minimized", AMBER),
        (101, "Confidence Gate", "Threshold tau=0.72\nPoor Light / Low Conf\n=> Uncertain", BLUE),
        (132, "4 Output Classes", "Fastened / Unfastened\nNot Visible / Uncertain\n+ Manual Check", GREEN),
    ]
    for x, head, body, col in stages:
        _card(ax, x, 28, 25, 36, edge=col)
        ax.text(x + 12.5, 57, head, color=col, fontsize=12, fontweight="bold", ha="center")
        ax.text(x + 12.5, 42, body, color=TEXT, fontsize=10.5, ha="center", va="center", linespacing=1.5)
    for x in (30.5, 62.5, 94.5, 126.5):
        ax.annotate("", xy=(x + 5.8, 46), xytext=(x, 46), arrowprops=dict(arrowstyle="->", color=GREEN, lw=2.5))
    fig.savefig(GALLERY_DIR / "18_dual_stage_ai_pipeline.png", facecolor=BG)
    plt.close(fig)


def render_dataset_annotation_plate():
    # Uses our real AI-generated rider+pillion image and overlays explicit annotation bounding boxes!
    hero_src = ARTIFACT_DIR / "strapcheck_hero_riders_1797497869729.jpg"
    fig, ax = _new_canvas("Dataset Annotation Schema (YOLO + Chin-Strap ROI)", "Rider-grouped hashing prevents frame leakage across Train (70%) / Val (15%) / Test (15%)")
    if hero_src.exists():
        img = Image.open(hero_src)
        ax.imshow(img, extent=[8, 108, 12, 74], aspect="auto")
        # Overlay annotation boxes precisely on rider helmet, chin strap, and pillion helmet
        ax.add_patch(patches.Rectangle((53.5, 49.5), 12.5, 20.0, fill=False, edgecolor=GREEN, linewidth=2.5))
        ax.text(53.5, 70.7, "0: rider_head_helmet (0.95)", color=BG, fontsize=9.5, fontweight="bold", bbox=dict(facecolor=GREEN, edgecolor="none", pad=2))
        ax.add_patch(patches.Rectangle((67.5, 49.0), 11.5, 19.0, fill=False, edgecolor=BLUE, linewidth=2.5))
        ax.text(67.5, 69.2, "2: passenger_head_helmet (0.92)", color=TEXT, fontsize=9.5, fontweight="bold", bbox=dict(facecolor=BLUE, edgecolor="none", pad=2))
        ax.add_patch(patches.Rectangle((55.5, 47.0), 9.5, 6.5, fill=False, edgecolor=AMBER, linewidth=2.2, linestyle="--"))
        ax.text(55.5, 43.2, "4: chin_strap_roi", color=BG, fontsize=9, fontweight="bold", bbox=dict(facecolor=AMBER, edgecolor="none", pad=1.5))

    _card(ax, 113, 12, 41, 62, edge=BORDER)
    ax.text(116, 68, "Annotation Classes", color=TEXT, fontsize=13.5, fontweight="bold")
    classes = [
        ("0: rider_head_helmet", GREEN),
        ("1: rider_head_no_helmet", RED),
        ("2: passenger_head_helmet", BLUE),
        ("3: passenger_head_no_helmet", RED),
        ("4: chin_strap_roi", AMBER),
    ]
    for i, (cls_name, col) in enumerate(classes):
        ax.text(116, 60 - i * 6.5, cls_name, color=col, fontsize=10.5, family="monospace", fontweight="bold")
    ax.text(116, 23, "Split Policy:\nSHA-256(rider_group_id)\n0% Rider Identity Leakage", color=MUTED, fontsize=10.5, linespacing=1.5)
    fig.savefig(GALLERY_DIR / "20_dataset_annotation_schema.png", facecolor=BG)
    plt.close(fig)


def render_showcase_summary():
    fig, ax = _new_canvas("StrapCheck AI — Protecting Two-Wheeler Riders", "Tagline: Strap Before You Start. Ride Safe. Save Lives. • Developed by Ranjeet Kumar")
    pillars = [
        ("AI Vision", "YOLOv8n + MobileNetV3\nChin-Strap Verification\n& Confidence Gating", GREEN),
        ("Smart IoT", "ESP32 Hall Buckle +\nFSR Tension + IMU\nPassive BLE Telemetry", BLUE),
        ("SOS & Voice", "10s Crash Countdown\nIndia 112 Shortcut\n6-Language Guidance", RED),
        ("Analytics & Fleet", "PostgreSQL + RLS\nCSV/PDF Exports\nConsent-First Portal", AMBER),
    ]
    for i, (head, body, col) in enumerate(pillars):
        x = 6 + i * 37.5
        _card(ax, x, 24, 34, 46, edge=col)
        ax.text(x + 17, 62, head, color=col, fontsize=15, fontweight="bold", ha="center")
        ax.text(x + 17, 42, body, color=TEXT, fontsize=11.5, ha="center", va="center", linespacing=1.6)
    ax.text(80, 12, "Full-Stack Prototype: React + TypeScript + FastAPI + PostgreSQL + ESP32 + Android Compose", color=MUTED, fontsize=12, ha="center")
    fig.savefig(GALLERY_DIR / "21_strapcheck_showcase_poster.png", facecolor=BG)
    plt.close(fig)


def copy_ai_generated_images():
    mapping = {
        "strapcheck_ai_readme_banner_1797497731762.jpg": "00_strapcheck_header_banner.jpg",
        "strapcheck_hero_riders_1797497869729.jpg": "01_hero_rider_pillion.jpg",
        "strapcheck_ai_scanner_ui_1797497866771.jpg": "02_ai_scanner_hud.jpg",
        "strapcheck_ai_alert_ui_1797497874730.jpg": "03_unfastened_alert_ui.jpg",
        "strapcheck_ai_rider_dashboard_1797497865074.jpg": "04_rider_dashboard_ui.jpg",
        "strapcheck_low_light_ui_1797497864721.jpg": "05_low_light_uncertain_ui.jpg",
        "strapcheck_buckle_cutaway_v2_1797497932030.jpg": "06_esp32_smart_buckle.jpg",
        "strapcheck_hardware_architecture_1797497915819.jpg": "07_esp32_wiring_architecture.jpg",
        "strapcheck_android_mockup_1797497930760.jpg": "08_android_compose_app.jpg",
        "two_finger_chin_strap_rule_1797497931575.jpg": "09_two_finger_rule_guide.jpg",
        "helmet_safety_comparison_1797497919259.jpg": "10_helmet_rolloff_comparison.jpg",
        "strapcheck_ride_tracker_ui_1797497937277.jpg": "12_osm_ride_tracker_ui.jpg",
        "strapcheck_buckle_cutaway_1797497908321.jpg": "19_esp32_buckle_variant_cad.jpg",
    }
    copied = 0
    for src_name, dst_name in mapping.items():
        src = ARTIFACT_DIR / src_name
        if src.exists():
            shutil.copy2(src, GALLERY_DIR / dst_name)
            copied += 1

    # Mirror entire gallery into wiki/assets/gallery/
    for f in GALLERY_DIR.iterdir():
        if f.is_file():
            shutil.copy2(f, WIKI_GALLERY_DIR / f.name)
    return copied


if __name__ == "__main__":
    render_sos_countdown()
    render_fleet_portal()
    render_safety_academy()
    render_admin_console()
    render_multilingual_voice()
    render_privacy_shield()
    render_dual_stage_pipeline()
    render_dataset_annotation_plate()
    render_showcase_summary()
    n_ai = copy_ai_generated_images()
    total = len(list(GALLERY_DIR.iterdir()))
    print(f"Gallery complete: {n_ai} AI-generated images + {total - n_ai} schematic UI/diagram plates = {total} gallery files.")
