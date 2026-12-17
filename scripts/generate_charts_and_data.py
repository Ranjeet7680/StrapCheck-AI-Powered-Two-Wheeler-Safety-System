"""
StrapCheck AI — Prototype Benchmark Data & Visualization Generator
Generates synthetic/prototype benchmark CSV/JSON datasets and high-resolution
Matplotlib pie charts, bar charts, confusion matrix, and IoT telemetry plots.

NOTE: All generated metrics represent controlled prototype/synthetic evaluation
benchmarks for architectural validation, NOT real-world clinical or road-trial statistics.
"""

import csv
import json
from pathlib import Path
import shutil
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "docs" / "data"
CHART_DIR = ROOT / "docs" / "assets" / "charts"
WIKI_DATA_DIR = ROOT / "wiki" / "data"
WIKI_CHART_DIR = ROOT / "wiki" / "assets" / "charts"

for d in (DATA_DIR, CHART_DIR, WIKI_DATA_DIR, WIKI_CHART_DIR):
    d.mkdir(parents=True, exist_ok=True)

# Dark automotive styling matching StrapCheck UI tokens
plt.rcParams.update({
    "figure.facecolor": "#080D17",
    "axes.facecolor": "#111827",
    "axes.edgecolor": "#334155",
    "axes.labelcolor": "#F8FAFC",
    "xtick.color": "#CBD5E1",
    "ytick.color": "#CBD5E1",
    "text.color": "#F8FAFC",
    "font.size": 10,
})

GREEN = "#22C55E"
BLUE = "#2563EB"
AMBER = "#F59E0B"
RED = "#EF4444"
SLATE = "#64748B"


def generate_prototype_eval_dataset(n_samples: int = 1200) -> list[dict]:
    rng = np.random.default_rng(2026)
    classes = [
        "Strap appears fastened",
        "Strap appears unfastened",
        "Strap not visible",
        "Verification uncertain",
    ]
    true_probs = [0.44, 0.28, 0.16, 0.12]
    lighting_opts = ["daylight", "overcast", "indoor", "low_light"]
    lighting_probs = [0.42, 0.24, 0.18, 0.16]
    helmet_opts = ["full_face", "open_face", "half_shell"]
    helmet_probs = [0.55, 0.30, 0.15]

    rows: list[dict] = []
    for idx in range(n_samples):
        y_true = str(rng.choice(classes, p=true_probs))
        lighting = str(rng.choice(lighting_opts, p=lighting_probs))
        helmet = str(rng.choice(helmet_opts, p=helmet_probs))
        rider_group = f"rider_{(idx // 6) + 1:03d}"

        # Simulate asymmetric safety-weighted prediction behavior
        if lighting == "low_light" and rng.random() < 0.38:
            y_pred = "Verification uncertain"
        elif y_true == "Strap appears unfastened":
            # Safety-weighted loss keeps FAR low (~3.5%)
            r = rng.random()
            if r < 0.87:
                y_pred = "Strap appears unfastened"
            elif r < 0.965:
                y_pred = "Verification uncertain"
            else:
                y_pred = "Strap appears fastened"
        elif y_true == "Strap appears fastened":
            r = rng.random()
            if r < 0.91:
                y_pred = "Strap appears fastened"
            elif r < 0.97:
                y_pred = "Verification uncertain"
            else:
                y_pred = "Strap appears unfastened"
        elif y_true == "Strap not visible":
            r = rng.random()
            if r < 0.84:
                y_pred = "Strap not visible"
            else:
                y_pred = "Verification uncertain"
        else:
            y_pred = "Verification uncertain" if rng.random() < 0.85 else "Strap not visible"

        latency = round(float(rng.normal(24.5, 4.2)), 2)
        rows.append({
            "sample_id": f"SC-{idx + 1:04d}",
            "rider_group_id": rider_group,
            "lighting": lighting,
            "helmet_type": helmet,
            "y_true": y_true,
            "y_pred": y_pred,
            "latency_ms": max(11.0, latency),
            "dataset_note": "synthetic_prototype_benchmark",
        })

    csv_path = DATA_DIR / "strapcheck_prototype_eval_dataset.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    return rows


def generate_weekly_and_iot_data() -> tuple[list[dict], list[dict]]:
    weekly = [
        {"day": "Mon", "solo_checks": 42, "pillion_checks": 14, "checks_completed": 48, "attention_required": 5, "unable_to_verify": 3},
        {"day": "Tue", "solo_checks": 46, "pillion_checks": 18, "checks_completed": 55, "attention_required": 6, "unable_to_verify": 3},
        {"day": "Wed", "solo_checks": 51, "pillion_checks": 16, "checks_completed": 59, "attention_required": 4, "unable_to_verify": 4},
        {"day": "Thu", "solo_checks": 49, "pillion_checks": 20, "checks_completed": 61, "attention_required": 5, "unable_to_verify": 3},
        {"day": "Fri", "solo_checks": 58, "pillion_checks": 24, "checks_completed": 71, "attention_required": 7, "unable_to_verify": 4},
        {"day": "Sat", "solo_checks": 64, "pillion_checks": 31, "checks_completed": 82, "attention_required": 8, "unable_to_verify": 5},
        {"day": "Sun", "solo_checks": 55, "pillion_checks": 29, "checks_completed": 74, "attention_required": 6, "unable_to_verify": 4},
    ]
    with (DATA_DIR / "compliance_weekly_benchmark.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(weekly[0].keys()))
        writer.writeheader()
        writer.writerows(weekly)

    rng = np.random.default_rng(77)
    iot_rows = []
    for sec in range(0, 60):
        buckle_closed = 1 if sec >= 8 else 0
        tension_n = 0.0 if not buckle_closed else round(float(14.0 + rng.normal(0, 0.6)), 2)
        accel_g = round(float(1.0 + rng.normal(0, 0.08)), 2)
        if sec == 46:
            accel_g = 4.95  # Simulated high-G possible crash anomaly
        battery = max(84, 92 - (sec // 10))
        iot_rows.append({
            "second": sec,
            "buckle_closed": buckle_closed,
            "strap_tension_n": tension_n,
            "accel_g": accel_g,
            "battery_percent": battery,
        })
    with (DATA_DIR / "iot_telemetry_sample_stream.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(iot_rows[0].keys()))
        writer.writeheader()
        writer.writerows(iot_rows)

    return weekly, iot_rows


def plot_charts(eval_rows: list[dict], weekly: list[dict], iot_rows: list[dict]) -> dict:
    classes = [
        "Strap appears fastened",
        "Strap appears unfastened",
        "Strap not visible",
        "Verification uncertain",
    ]
    short_labels = ["Fastened", "Unfastened", "Not Visible", "Uncertain"]
    colors = [GREEN, RED, BLUE, AMBER]

    # 1. Pie Chart: Chin-Strap Class Distribution
    counts = [sum(1 for r in eval_rows if r["y_true"] == c) for c in classes]
    fig, ax = plt.subplots(figsize=(7.5, 5.2), dpi=300)
    wedges, texts, autotexts = ax.pie(
        counts,
        labels=short_labels,
        autopct="%1.1f%%",
        startangle=135,
        colors=colors,
        pctdistance=0.72,
        wedgeprops={"edgecolor": "#080D17", "linewidth": 2},
    )
    for t in autotexts:
        t.set_color("#080D17")
        t.set_fontweight("bold")
    ax.set_title("Prototype Dataset: Chin-Strap Class Distribution (N = 1,200)", fontsize=12, fontweight="bold", pad=14)
    fig.savefig(CHART_DIR / "pie_strap_class_distribution.png", bbox_inches="tight")
    plt.close(fig)

    # 2. Dual Pie Chart: Lighting & Helmet Type Breakdown
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.8), dpi=300)
    light_labels = ["daylight", "overcast", "indoor", "low_light"]
    light_counts = [sum(1 for r in eval_rows if r["lighting"] == l) for l in light_labels]
    ax1.pie(
        light_counts,
        labels=["Daylight", "Overcast", "Indoor", "Low Light"],
        autopct="%1.1f%%",
        colors=[GREEN, BLUE, "#38BDF8", AMBER],
        wedgeprops={"edgecolor": "#080D17", "linewidth": 2},
    )
    ax1.set_title("Lighting Condition Split", fontweight="bold")

    helm_labels = ["full_face", "open_face", "half_shell"]
    helm_counts = [sum(1 for r in eval_rows if r["helmet_type"] == h) for h in helm_labels]
    ax2.pie(
        helm_counts,
        labels=["Full-Face", "Open-Face", "Half-Shell"],
        autopct="%1.1f%%",
        colors=[BLUE, GREEN, AMBER],
        wedgeprops={"edgecolor": "#080D17", "linewidth": 2},
    )
    ax2.set_title("Helmet Style Distribution", fontweight="bold")
    fig.suptitle("Prototype Benchmark Split by Environment & Helmet Geometry", fontsize=12, fontweight="bold")
    fig.savefig(CHART_DIR / "pie_lighting_helmet_breakdown.png", bbox_inches="tight")
    plt.close(fig)

    # Compute real confusion matrix & metrics from eval_rows
    cm = np.zeros((4, 4), dtype=int)
    for r in eval_rows:
        i = classes.index(r["y_true"])
        j = classes.index(r["y_pred"])
        cm[i, j] += 1

    tp_fast = cm[0, 0]
    fp_fast = int(cm[:, 0].sum() - tp_fast)
    fn_fast = int(cm[0, :].sum() - tp_fast)
    prec = tp_fast / (tp_fast + fp_fast)
    rec = tp_fast / (tp_fast + fn_fast)
    f1 = 2 * prec * rec / (prec + rec)
    far_unfastened = cm[1, 0] / cm[1, :].sum()

    # 3. Bar Chart: Standard CE vs Safety-Weighted Asymmetric Loss Comparison
    fig, ax = plt.subplots(figsize=(8.5, 5), dpi=300)
    metrics_names = ["Precision\n(Fastened)", "Recall\n(Fastened)", "F1 Score", "False Acceptance Rate\n(Unfastened -> Fastened, Lower=Safer)"]
    standard_vals = [0.87, 0.89, 0.88, 0.112]
    weighted_vals = [round(prec, 3), round(rec, 3), round(f1, 3), round(far_unfastened, 3)]

    x = np.arange(len(metrics_names))
    w = 0.35
    b1 = ax.bar(x - w / 2, [v * 100 for v in standard_vals], w, label="Standard Cross-Entropy", color=SLATE)
    b2 = ax.bar(x + w / 2, [v * 100 for v in weighted_vals], w, label="Safety-Weighted Asymmetric Loss (StrapCheck)", color=GREEN)
    ax.set_ylabel("Percentage (%)")
    ax.set_ylim(0, 112)
    ax.set_xticks(x)
    ax.set_xticklabels(metrics_names, fontsize=9)
    ax.set_title("Stage-2 Chin-Strap Classifier: Safety-Weighted Loss vs Baseline", fontweight="bold", pad=12)
    ax.legend(frameon=False)
    for bar in list(b1) + list(b2):
        h = bar.get_height()
        ax.annotate(f"{h:.1f}%", (bar.get_x() + bar.get_width() / 2, h + 1.5), ha="center", fontsize=8)
    fig.savefig(CHART_DIR / "bar_model_comparison.png", bbox_inches="tight")
    plt.close(fig)

    # 4. Bar Chart: Weekly Pre-Ride Verification Outcomes
    fig, ax = plt.subplots(figsize=(9, 4.8), dpi=300)
    days = [d["day"] for d in weekly]
    comp = [d["checks_completed"] for d in weekly]
    attn = [d["attention_required"] for d in weekly]
    unc = [d["unable_to_verify"] for d in weekly]
    x = np.arange(len(days))
    ax.bar(x, comp, label="Checks Completed", color=GREEN)
    ax.bar(x, attn, bottom=comp, label="Attention Required", color=RED)
    ax.bar(x, unc, bottom=np.array(comp) + np.array(attn), label="Unable to Verify", color=AMBER)
    ax.set_xticks(x)
    ax.set_xticklabels(days)
    ax.set_ylabel("Verification Sessions")
    ax.set_title("Weekly Prototype Safety Verification Outcomes (Solo + Pillion)", fontweight="bold", pad=12)
    ax.legend(frameon=False)
    fig.savefig(CHART_DIR / "bar_checklist_outcomes.png", bbox_inches="tight")
    plt.close(fig)

    # 5. Bar Chart: Inference Latency Comparison
    fig, ax = plt.subplots(figsize=(8, 4.6), dpi=300)
    targets = ["ONNX Runtime\n(Laptop CPU)", "PyTorch CUDA\n(GPU Server)", "TFLite INT8\n(Android Edge)"]
    p50 = [24.1, 7.8, 31.4]
    p95 = [32.5, 11.2, 42.8]
    x = np.arange(len(targets))
    w = 0.34
    b1 = ax.bar(x - w / 2, p50, w, label="p50 Median Latency (ms)", color=BLUE)
    b2 = ax.bar(x + w / 2, p95, w, label="p95 Tail Latency (ms)", color=AMBER)
    ax.set_xticks(x)
    ax.set_xticklabels(targets)
    ax.set_ylabel("Latency (ms)")
    ax.set_ylim(0, 55)
    ax.set_title("Dual-Stage Pipeline Target Inference Latency Budget", fontweight="bold", pad=12)
    ax.legend(frameon=False)
    for bar in list(b1) + list(b2):
        h = bar.get_height()
        ax.annotate(f"{h:.1f}ms", (bar.get_x() + bar.get_width() / 2, h + 1.0), ha="center", fontsize=8)
    fig.savefig(CHART_DIR / "bar_inference_latency.png", bbox_inches="tight")
    plt.close(fig)

    # 6. Confusion Matrix Heatmap
    cm_norm = cm.astype(float) / cm.sum(axis=1, keepdims=True)
    fig, ax = plt.subplots(figsize=(7.2, 5.8), dpi=300)
    im = ax.imshow(cm_norm, cmap="Greens", vmin=0, vmax=1)
    ax.set_xticks(range(4))
    ax.set_yticks(range(4))
    ax.set_xticklabels(short_labels, rotation=20, ha="right")
    ax.set_yticklabels(short_labels)
    ax.set_xlabel("Predicted Class")
    ax.set_ylabel("Ground Truth Class")
    ax.set_title("Normalized Chin-Strap Confusion Matrix (N = 1,200)", fontweight="bold", pad=12)
    for i in range(4):
        for j in range(4):
            val = cm_norm[i, j]
            ax.text(
                j,
                i,
                f"{val * 100:.1f}%\n({cm[i, j]})",
                ha="center",
                va="center",
                color="#080D17" if val > 0.5 else "#F8FAFC",
                fontsize=8.5,
                fontweight="bold",
            )
    fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    fig.savefig(CHART_DIR / "confusion_matrix_strap.png", bbox_inches="tight")
    plt.close(fig)

    # 7. IoT ESP32 Telemetry Time-Series
    secs = [r["second"] for r in iot_rows]
    buckle = [r["buckle_closed"] for r in iot_rows]
    tension = [r["strap_tension_n"] for r in iot_rows]
    accel = [r["accel_g"] for r in iot_rows]

    fig, axes = plt.subplots(3, 1, figsize=(9.5, 6.8), dpi=300, sharex=True)
    axes[0].step(secs, buckle, where="post", color=GREEN, linewidth=2)
    axes[0].set_ylabel("Buckle (0/1)")
    axes[0].set_yticks([0, 1])
    axes[0].set_yticklabels(["Open", "Closed"])
    axes[0].set_title("Simulated ESP32 Smart Helmet Telemetry Stream (BLE 1 Hz)", fontweight="bold")

    axes[1].plot(secs, tension, color=BLUE, linewidth=2)
    axes[1].set_ylabel("Tension (N)")

    axes[2].plot(secs, accel, color=AMBER, linewidth=1.8, label="IMU Acceleration (G)")
    axes[2].axhline(4.0, color=RED, linestyle="--", linewidth=1.2, label="Possible Crash Threshold (4.0G)")
    axes[2].set_ylabel("Accel (G)")
    axes[2].set_xlabel("Time (seconds)")
    axes[2].legend(frameon=False, loc="upper left")
    fig.savefig(CHART_DIR / "line_iot_buckle_telemetry.png", bbox_inches="tight")
    plt.close(fig)

    summary = {
        "total_eval_samples": len(eval_rows),
        "precision_fastened": round(prec, 4),
        "recall_fastened": round(rec, 4),
        "f1_fastened": round(f1, 4),
        "false_acceptance_rate_unfastened": round(far_unfastened, 4),
        "mean_latency_ms": round(float(np.mean([r["latency_ms"] for r in eval_rows])), 2),
        "note": "Synthetic/prototype benchmark evaluation metrics; not real-world clinical validation.",
    }
    (DATA_DIR / "metrics_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")

    # Mirror data & charts into wiki/
    for src in CHART_DIR.glob("*.png"):
        shutil.copy2(src, WIKI_CHART_DIR / src.name)
    for src in DATA_DIR.glob("*"):
        shutil.copy2(src, WIKI_DATA_DIR / src.name)

    return summary


if __name__ == "__main__":
    eval_rows = generate_prototype_eval_dataset()
    weekly, iot_rows = generate_weekly_and_iot_data()
    summary = plot_charts(eval_rows, weekly, iot_rows)
    print("Generated charts & data summary:", json.dumps(summary))
