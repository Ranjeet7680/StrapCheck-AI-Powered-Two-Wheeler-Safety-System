import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  Navigation,
  ShieldAlert,
} from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { AnalyticsSummary, IoTDevice, LearningModule, RideRecord, SafetyCheck } from "../types";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [checks, setChecks] = useState<SafetyCheck[]>([]);
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [rides, setRides] = useState<RideRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [chk, dev, rds, ana, mods] = await Promise.all([
          apiRequest<SafetyCheck[]>("/api/safety/history?limit=5"),
          apiRequest<IoTDevice[]>("/api/devices/status"),
          apiRequest<RideRecord[]>("/api/rides/history?limit=4"),
          apiRequest<AnalyticsSummary>("/api/analytics/summary"),
          apiRequest<LearningModule[]>("/api/academy/modules"),
        ]);
        setChecks(chk);
        setDevices(dev);
        setRides(rds);
        setAnalytics(ana);
        setModules(mods.slice(0, 2));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const latestCheck = checks[0] || null;
  const primaryDevice = devices[0] || null;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827] sm:flex-row sm:items-center">
          <div>
            <h1 className="font-heading text-2xl font-bold">
              Welcome back, {user?.profile?.full_name || "Rider"}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Vehicle: {user?.profile?.vehicle_type || "motorcycle"} • Pre-ride readiness overview
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-3 text-sm font-bold text-[#080D17] shadow-md shadow-[#22C55E]/20 hover:bg-emerald-400"
            >
              <Camera className="h-4 w-4" />
              Start AI Safety Scan
            </Link>
            <Link
              to="/sos"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#EF4444]/15 px-4 py-3 text-sm font-bold text-[#EF4444] ring-1 ring-[#EF4444]/30 hover:bg-[#EF4444]/25"
            >
              <AlertOctagon className="h-4 w-4" />
              Emergency SOS
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-[20px] bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <>
            {/* Status Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Latest Checklist Score
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="font-heading text-3xl font-bold text-[#22C55E]">
                    {latestCheck ? `${latestCheck.safety_score}/100` : "—"}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      latestCheck?.outcome === "checks_completed"
                        ? "bg-[#22C55E]/15 text-[#22C55E]"
                        : latestCheck?.outcome === "attention_required"
                        ? "bg-[#EF4444]/15 text-[#EF4444]"
                        : "bg-[#F59E0B]/15 text-[#F59E0B]"
                    }`}
                  >
                    {latestCheck ? latestCheck.outcome.replace(/_/g, " ") : "No check yet"}
                  </span>
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Rider Helmet & Strap
                </div>
                <div className="mt-2 text-sm font-semibold">
                  Helmet: <span className="text-[#22C55E]">{latestCheck?.rider_helmet_status || "Pending"}</span>
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Strap: {latestCheck?.rider_strap_status.replace(/_/g, " ") || "Pending"}
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Passenger Helmet Status
                </div>
                <div className="mt-2 text-sm font-semibold">
                  {latestCheck?.passenger_present
                    ? latestCheck.passenger_helmet_status.replace(/_/g, " ")
                    : "Solo Ride / Not Applicable"}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {latestCheck?.passenger_present
                    ? `Strap: ${latestCheck.passenger_strap_status.replace(/_/g, " ")}`
                    : "Toggle passenger mode in Scanner"}
                </div>
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Helmet IoT Device</span>
                  <Cpu className="h-4 w-4 text-[#2563EB]" />
                </div>
                <div className="mt-2 text-sm font-semibold">
                  {primaryDevice ? primaryDevice.device_name : "No device paired"}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {primaryDevice
                    ? `${primaryDevice.connection_status.toUpperCase()} • Battery ${primaryDevice.battery_percent}%`
                    : "Pair real or simulated ESP32"}
                </div>
              </div>
            </div>

            {/* Highlight Incomplete or Uncertain Checks */}
            {latestCheck && latestCheck.outcome !== "checks_completed" && (
              <div className="flex items-start gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-sm text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
                <div className="flex-1">
                  <div className="font-semibold">
                    Latest Pre-Ride Check Status: {latestCheck.outcome.replace(/_/g, " ").toUpperCase()}
                  </div>
                  <p className="mt-1 text-xs">
                    One or more helmet, chin strap, or manual inspection checks were incomplete or
                    uncertain. Please rescan or inspect manually before riding.
                  </p>
                </div>
                <Link
                  to="/scanner"
                  className="shrink-0 rounded-xl bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-[#080D17]"
                >
                  Resolve Now
                </Link>
              </div>
            )}

            {/* Chart + Recent Rides */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold">Weekly Safety Compliance</h2>
                  <Link to="/analytics" className="text-xs font-semibold text-[#2563EB] hover:underline">
                    Full Analytics
                  </Link>
                </div>
                {analytics && analytics.trends.length > 0 ? (
                  <div className="mt-5 flex h-40 items-end gap-3">
                    {analytics.trends.slice(-7).map((pt) => (
                      <div key={pt.date} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#22C55E]">
                          {Math.round(pt.compliance_rate)}%
                        </span>
                        <div className="flex h-24 w-full items-end rounded-xl bg-slate-100 p-1 dark:bg-[#080D17]">
                          <div
                            className="w-full rounded-lg bg-[#22C55E] transition-all"
                            style={{ height: `${Math.max(pt.compliance_rate, 8)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500">{pt.date.slice(5)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700">
                    Complete your first pre-ride scan to see compliance trends.
                  </div>
                )}
              </div>

              <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold">Recent Rides</h2>
                  <Link to="/rides" className="text-xs font-semibold text-[#2563EB] hover:underline">
                    Open Ride Tracker
                  </Link>
                </div>
                {rides.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {rides.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#080D17]/60"
                      >
                        <div className="flex items-center gap-2.5">
                          <Navigation className="h-4 w-4 text-[#2563EB]" />
                          <div>
                            <div className="font-semibold">
                              {new Date(r.start_time).toLocaleDateString()} • {r.status.toUpperCase()}
                            </div>
                            <div className="text-slate-500">
                              {r.distance_km} km • {Math.round(r.duration_seconds / 60)} min
                            </div>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#22C55E]/15 px-2.5 py-0.5 font-semibold text-[#22C55E]">
                          {r.passenger_onboard ? "With Pillion" : "Solo"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700">
                    No rides recorded yet. Start a ride after completing your pre-ride check.
                  </div>
                )}
              </div>
            </div>

            {/* Learning Recommendations */}
            <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#22C55E]" />
                  <h2 className="font-heading text-lg font-bold">Safety Academy Recommendations</h2>
                </div>
                <Link to="/academy" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                  Browse All Modules <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {modules.map((m) => (
                  <Link
                    key={m.id}
                    to="/academy"
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-[#22C55E]/50 dark:border-slate-800 dark:bg-[#080D17]/50"
                  >
                    <div className="text-xs font-semibold text-[#22C55E]">{m.duration_minutes} min module</div>
                    <div className="mt-1 font-heading text-base font-bold">{m.title}</div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.summary}</p>
                  </Link>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5" />
                Notice: Pre-ride checks verify visible gear and checklist awareness; StrapCheck never guarantees ride safety.
              </p>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};
