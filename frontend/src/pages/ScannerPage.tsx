import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LANGUAGE_LABELS, useVoiceAssistant } from "../hooks/useVoiceAssistant";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { LanguageCode, SafetyCheck, SafetyScanResponse } from "../types";

export const ScannerPage: React.FC = () => {
  const { user, notify } = useAuth();
  const voice = useVoiceAssistant((user?.profile?.preferred_language as LanguageCode) || "en");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraPaused, setCameraPaused] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [passengerExpected, setPassengerExpected] = useState(false);
  const [demoScenario, setDemoScenario] = useState<string>("compliant_rider");
  const [scanResult, setScanResult] = useState<SafetyScanResponse | null>(null);
  const [scanning, setScanning] = useState(false);

  // Guided checklist state
  const [manualFit, setManualFit] = useState(false);
  const [vehicleChecked, setVehicleChecked] = useState(true);
  const [emergencyReady, setEmergencyReady] = useState((user?.emergency_contacts?.length || 0) > 0);
  const [savedCheck, setSavedCheck] = useState<SafetyCheck | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
    setCameraPaused(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser camera API is unavailable. You can upload a photo or run Demo Mode scan.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCameraPaused(false);
    } catch {
      setCameraError("Camera permission denied or no camera device detected. Upload an image or use Demo Mode.");
    }
  };

  const togglePause = () => {
    if (!videoRef.current) return;
    if (cameraPaused) {
      videoRef.current.play();
      setCameraPaused(false);
    } else {
      videoRef.current.pause();
      setCameraPaused(true);
    }
  };

  const runScan = async (uploadedFile?: File) => {
    setScanning(true);
    setSavedCheck(null);
    try {
      let res: SafetyScanResponse;
      if (uploadedFile) {
        const form = new FormData();
        form.append("file", uploadedFile);
        form.append(
          "metadata",
          JSON.stringify({
            passenger_expected: passengerExpected,
            demo_scenario: demoScenario,
          })
        );
        res = await apiRequest<SafetyScanResponse>("/api/safety/scan", {
          method: "POST",
          body: form,
        });
      } else if (cameraActive && videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(videoRef.current, 0, 0, 640, 480);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
        if (blob) {
          const form = new FormData();
          form.append("file", blob, "frame.jpg");
          form.append(
            "metadata",
            JSON.stringify({
              passenger_expected: passengerExpected,
              demo_scenario: demoScenario,
            })
          );
          res = await apiRequest<SafetyScanResponse>("/api/safety/scan", {
            method: "POST",
            body: form,
          });
        } else {
          res = await apiRequest<SafetyScanResponse>("/api/safety/scan", {
            method: "POST",
            body: JSON.stringify({
              passenger_expected: passengerExpected,
              demo_scenario: demoScenario,
            }),
          });
        }
      } else {
        res = await apiRequest<SafetyScanResponse>("/api/safety/scan", {
          method: "POST",
          body: JSON.stringify({
            passenger_expected: passengerExpected,
            demo_scenario: demoScenario,
          }),
        });
      }

      setScanResult(res);

      // Speak localized guidance
      const riderDet = res.detections.find((d) => d.subject_role === "rider");
      const passengerDet = res.detections.find((d) => d.subject_role === "passenger");
      if (riderDet?.strap_class === "Strap appears unfastened") {
        voice.speak("fasten_strap", true);
      } else if (riderDet?.strap_class === "Verification uncertain" || riderDet?.strap_class === "Strap not visible") {
        voice.speak("manual_check", true);
      } else if (passengerDet && passengerDet.helmet_class === "Helmet not detected") {
        voice.speak("passenger_incomplete", true);
      } else {
        voice.speak(res.guidance_message);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Safety scan failed.", "error");
    } finally {
      setScanning(false);
    }
  };

  const mapHelmetStatus = (cls?: string): "detected" | "not_detected" | "uncertain" | "pending" => {
    if (cls === "Helmet detected") return "detected";
    if (cls === "Helmet not detected") return "not_detected";
    return "pending";
  };

  const mapStrapStatus = (
    cls?: string
  ): "appears_fastened" | "appears_unfastened" | "not_visible" | "uncertain" | "pending" => {
    if (cls === "Strap appears fastened") return "appears_fastened";
    if (cls === "Strap appears unfastened") return "appears_unfastened";
    if (cls === "Strap not visible") return "not_visible";
    if (cls === "Verification uncertain") return "uncertain";
    return "pending";
  };

  const completeChecklist = async () => {
    const riderDet = scanResult?.detections.find((d) => d.subject_role === "rider");
    const passengerDet = scanResult?.detections.find((d) => d.subject_role === "passenger");

    try {
      const saved = await apiRequest<SafetyCheck>("/api/safety/verify", {
        method: "POST",
        body: JSON.stringify({
          rider_helmet_status: mapHelmetStatus(riderDet?.helmet_class),
          rider_strap_status: mapStrapStatus(riderDet?.strap_class),
          manual_fit_inspected: manualFit,
          passenger_present: passengerExpected,
          passenger_helmet_status: passengerExpected
            ? mapHelmetStatus(passengerDet?.helmet_class)
            : "not_applicable",
          passenger_strap_status: passengerExpected
            ? mapStrapStatus(passengerDet?.strap_class)
            : "not_applicable",
          vehicle_condition_checked: vehicleChecked,
          emergency_contact_ready: emergencyReady,
          is_demo_mode: scanResult?.is_demo_mode ?? true,
        }),
      });
      setSavedCheck(saved);
      notify(`Verification saved (${saved.outcome.replace(/_/g, " ")})`, "success");
      if (saved.outcome === "checks_completed") {
        voice.speak("checks_completed", true);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save checklist.", "error");
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">AI Helmet & Chin Strap Scanner</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Position your face and chin strap inside the frame in even lighting. Raw video is never stored.
            </p>
          </div>

          {/* Multilingual Voice Controls */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#111827]">
            <select
              value={voice.language}
              onChange={(e) => voice.setLanguage(e.target.value as LanguageCode)}
              aria-label="Voice assistant language"
              className="rounded-lg bg-transparent text-xs font-medium dark:bg-[#111827]"
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => voice.setMuted(!voice.muted)}
              className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={voice.muted ? "Unmute voice assistant" : "Mute voice assistant"}
            >
              {voice.muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-[#22C55E]" />}
            </button>
            <button
              type="button"
              onClick={() =>
                voice.startVoiceCommand((txt) => {
                  notify(`Voice heard: "${txt}"`, "info");
                  if (txt.toLowerCase().includes("scan")) runScan();
                })
              }
              className={`rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 ${
                voice.listening ? "text-[#EF4444]" : "text-[#2563EB]"
              }`}
              aria-label="Voice command"
              title='Say "Start scan"'
            >
              <Mic className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Demo Mode Transparency Banner */}
        <div className="rounded-2xl border border-[#2563EB]/40 bg-[#2563EB]/10 px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
          <strong>Inference Mode Notice:</strong> When trained YOLO/strap weights are not loaded on the
          server, StrapCheck runs in <strong>Demonstration Mode</strong> (`is_demo_mode: true`) and never
          fabricates real neural-network predictions.
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Camera Preview & Bounding Boxes */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] border border-slate-200 bg-[#080D17] dark:border-slate-800">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {!cameraActive && (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-300">
                  <Camera className="h-12 w-12 text-[#22C55E]" />
                  <p className="mt-3 text-sm font-semibold">Camera Preview Inactive</p>
                  <p className="mt-1 max-w-sm text-xs text-slate-400">
                    {cameraError ||
                      "Click Start Camera to use your live webcam, upload a test frame, or run a Demonstration Mode scan."}
                  </p>
                </div>
              )}

              {/* Bounding Box Overlay */}
              {scanResult && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {scanResult.detections.map((d, i) => {
                    const ok =
                      d.helmet_class === "Helmet detected" &&
                      d.strap_class === "Strap appears fastened";
                    const color = ok ? "#22C55E" : d.strap_class === "Verification uncertain" ? "#F59E0B" : "#EF4444";
                    return (
                      <g key={i}>
                        <rect
                          x={d.x * 100}
                          y={d.y * 100}
                          width={d.width * 100}
                          height={d.height * 100}
                          rx="2"
                          fill="none"
                          stroke={color}
                          strokeWidth="0.9"
                        />
                        <rect x={d.x * 100} y={Math.max(0, d.y * 100 - 6)} width="46" height="5.5" fill={color} rx="1" />
                        <text
                          x={d.x * 100 + 1}
                          y={Math.max(3.5, d.y * 100 - 2)}
                          fill="#080D17"
                          fontSize="3"
                          fontWeight="bold"
                        >
                          {d.subject_role.toUpperCase()}: {d.strap_class}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            {/* Camera & Demo Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  <Camera className="h-4 w-4" />
                  Start Camera
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={togglePause}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold dark:border-slate-700"
                  >
                    {cameraPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {cameraPaused ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold dark:border-slate-700"
                  >
                    Stop Camera
                  </button>
                </>
              )}

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                <Upload className="h-3.5 w-3.5" />
                Upload Frame
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) runScan(f);
                  }}
                />
              </label>

              <button
                type="button"
                disabled={scanning}
                onClick={() => runScan()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-5 py-2.5 text-xs font-bold text-[#080D17] hover:bg-emerald-400 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${scanning ? "animate-spin" : ""}`} />
                {scanning ? "Scanning..." : scanResult ? "Retry Scan" : "Run AI Scan"}
              </button>
            </div>

            {/* Demo Scenario Selector */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-xs font-semibold">
                  Demo Mode Scenario (when weights absent):
                </label>
                <select
                  value={demoScenario}
                  onChange={(e) => setDemoScenario(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                >
                  <option value="compliant_rider">Rider Helmet + Strap Appears Fastened</option>
                  <option value="unfastened_strap">Rider Strap Appears Unfastened</option>
                  <option value="no_helmet">Helmet Not Detected</option>
                  <option value="low_light_uncertain">Low Light / Verification Uncertain</option>
                  <option value="rider_and_passenger_compliant">Rider + Pillion Compliant</option>
                  <option value="passenger_missing_helmet">Pillion Missing Helmet</option>
                </select>
              </div>
            </div>
          </div>

          {/* Scan Output & Guided Checklist */}
          <div className="space-y-4 lg:col-span-5">
            {scanResult && (
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
                    {scanResult.is_demo_mode ? "Demo Inference Result" : "Model Inference Result"}
                  </span>
                  <span className="text-xs text-slate-500">
                    Lighting: <strong>{scanResult.lighting_quality}</strong> • {scanResult.inference_latency_ms} ms
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium">{scanResult.guidance_message}</p>

                <div className="mt-3 space-y-2">
                  {scanResult.detections.map((d, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800 dark:bg-[#080D17]/60"
                    >
                      <div className="flex justify-between font-semibold">
                        <span className="uppercase">{d.subject_role}</span>
                        <span>
                          Helmet {(d.helmet_confidence * 100).toFixed(0)}% • Strap {(d.strap_confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="mt-1 text-slate-600 dark:text-slate-300">
                        {d.helmet_class} • {d.strap_class}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                  {scanResult.safety_disclaimer}
                </p>
              </div>
            )}

            {/* Guided Pre-Ride Checklist */}
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="font-heading text-lg font-bold">Pre-Ride Safety Checklist</h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
                  <span>Manual two-finger chin strap tension check</span>
                  <input
                    type="checkbox"
                    checked={manualFit}
                    onChange={(e) => setManualFit(e.target.checked)}
                    className="h-4 w-4 accent-[#22C55E]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
                  <span>Pillion passenger riding today</span>
                  <input
                    type="checkbox"
                    checked={passengerExpected}
                    onChange={(e) => setPassengerExpected(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
                  <span>Vehicle brakes, tires & lights checked (optional)</span>
                  <input
                    type="checkbox"
                    checked={vehicleChecked}
                    onChange={(e) => setVehicleChecked(e.target.checked)}
                    className="h-4 w-4 accent-[#22C55E]"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
                  <span>Emergency contact verified</span>
                  <input
                    type="checkbox"
                    checked={emergencyReady}
                    onChange={(e) => setEmergencyReady(e.target.checked)}
                    className="h-4 w-4 accent-[#22C55E]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={completeChecklist}
                className="mt-4 w-full rounded-xl bg-[#22C55E] py-3 text-sm font-bold text-[#080D17] hover:bg-emerald-400"
              >
                Complete & Record Verification
              </button>

              {savedCheck && (
                <div
                  className={`mt-4 rounded-2xl border p-4 text-xs ${
                    savedCheck.outcome === "checks_completed"
                      ? "border-[#22C55E]/40 bg-[#22C55E]/10"
                      : savedCheck.outcome === "attention_required"
                      ? "border-[#EF4444]/40 bg-[#EF4444]/10"
                      : "border-[#F59E0B]/40 bg-[#F59E0B]/10"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {savedCheck.outcome === "checks_completed" ? (
                      <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                    )}
                    Outcome: {savedCheck.outcome.replace(/_/g, " ").toUpperCase()} (Score: {savedCheck.safety_score}/100)
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    {savedCheck.guidance_items.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                  <p className="mt-2 flex items-center gap-1 opacity-80">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    {savedCheck.advisory_notice}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
