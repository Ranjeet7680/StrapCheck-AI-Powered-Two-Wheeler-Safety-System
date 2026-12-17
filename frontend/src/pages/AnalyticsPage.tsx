import React, { useCallback, useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest, getStoredToken } from "../services/api";
import type { AnalyticsSummary } from "../types";

export const AnalyticsPage: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const loadSummary = useCallback(async () => {
    const params = new URLSearchParams();
    if (startDate) params.set("start_date", `${startDate}T00:00:00+00:00`);
    if (endDate) params.set("end_date", `${endDate}T23:59:59+00:00`);
    const q = params.toString() ? `?${params.toString()}` : "";
    const data = await apiRequest<AnalyticsSummary>(`/api/analytics/summary${q}`);
    setSummary(data);
  }, [startDate, endDate]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const exportCsv = async () => {
    const token = getStoredToken();
    const res = await fetch("/api/analytics/export", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "strapcheck-analytics-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">Safety Analytics</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Live compliance rates and checklist history computed directly from database records.
            </p>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 py-2 text-xs font-bold text-[#080D17]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Date Filter */}
        <div className="no-print flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-[#111827]">
          <label className="flex items-center gap-2">
            <span>From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-transparent px-2.5 py-1.5 dark:border-slate-700"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-transparent px-2.5 py-1.5 dark:border-slate-700"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
          >
            Clear Filters
          </button>
        </div>

        {summary && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Total Safety Checks", value: summary.total_checks },
                { label: "Helmet Compliance Rate", value: `${summary.helmet_compliance_rate}%` },
                { label: "Strap Verification Rate", value: `${summary.strap_verification_rate}%` },
                { label: "Uncertain Detection Rate", value: `${summary.uncertain_detection_rate}%` },
                { label: "Passenger Compliance Rate", value: `${summary.passenger_compliance_rate}%` },
                { label: "IoT Device Reliability", value: `${summary.connected_device_reliability}%` },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
                  <div className="mt-2 font-heading text-3xl font-bold text-[#22C55E]">{kpi.value}</div>
                </div>
              ))}
            </div>

            <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="font-heading text-lg font-bold">Checklist History</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Rider Helmet</th>
                      <th className="py-2.5 pr-4">Chin Strap</th>
                      <th className="py-2.5 pr-4">Score</th>
                      <th className="py-2.5">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {summary.recent_checks.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-4">{new Date(c.created_at).toLocaleString()}</td>
                        <td className="py-2.5 pr-4">{c.rider_helmet_status}</td>
                        <td className="py-2.5 pr-4">{c.rider_strap_status.replace(/_/g, " ")}</td>
                        <td className="py-2.5 pr-4 font-bold">{c.safety_score}</td>
                        <td className="py-2.5">{c.outcome.replace(/_/g, " ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};
