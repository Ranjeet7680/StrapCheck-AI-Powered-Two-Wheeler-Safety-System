import React, { useEffect, useState } from "react";
import { Download, UserPlus, Users } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest, getStoredToken } from "../services/api";
import { useAuth } from "../store/AuthContext";

interface FleetOverview {
  fleet_name: string;
  organization_code: string;
  total_riders: number;
  consented_riders: number;
  average_compliance_rate: number;
  riders: Array<{
    rider_id: string;
    full_name: string;
    email: string;
    monitoring_consent_granted: boolean;
    training_completed: boolean;
    assigned_device_name?: string | null;
    total_checks: number;
    compliance_rate: number;
    last_check_outcome?: string | null;
  }>;
}

export const FleetPage: React.FC = () => {
  const { notify } = useAuth();
  const [fleet, setFleet] = useState<FleetOverview | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [consent, setConsent] = useState(true);

  const load = async () => {
    const data = await apiRequest<FleetOverview>("/api/fleet/riders");
    setFleet(data);
  };

  useEffect(() => {
    load();
  }, []);

  const addRider = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/fleet/riders", {
        method: "POST",
        body: JSON.stringify({
          email,
          full_name: fullName,
          monitoring_consent_granted: consent,
        }),
      });
      setEmail("");
      setFullName("");
      notify("Fleet rider registered.", "success");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not add rider.", "error");
    }
  };

  const exportCsv = async () => {
    const token = getStoredToken();
    const res = await fetch("/api/fleet/export", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "strapcheck-fleet-compliance.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">Fleet Safety Management</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Consent-based commercial rider compliance monitoring and device assignment.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 py-2 text-xs font-bold text-[#080D17]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Compliance CSV
          </button>
        </div>

        {fleet && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs text-slate-500">Organization</div>
                <div className="mt-1 font-heading text-lg font-bold">{fleet.fleet_name}</div>
                <div className="text-xs text-[#2563EB]">{fleet.organization_code}</div>
              </div>
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs text-slate-500">Consented Riders</div>
                <div className="mt-1 font-heading text-3xl font-bold text-[#22C55E]">
                  {fleet.consented_riders}/{fleet.total_riders}
                </div>
              </div>
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs text-slate-500">Fleet Compliance Rate</div>
                <div className="mt-1 font-heading text-3xl font-bold text-[#2563EB]">
                  {fleet.average_compliance_rate}%
                </div>
              </div>
            </div>

            <form
              onSubmit={addRider}
              className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
            >
              <div className="flex items-center gap-2 font-heading text-base font-bold">
                <UserPlus className="h-4 w-4 text-[#22C55E]" />
                Register Fleet Rider
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  placeholder="Rider Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
                />
                <input
                  type="email"
                  required
                  placeholder="Rider Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
                />
                <label className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="accent-[#22C55E]"
                  />
                  Monitoring Consent
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Rider
                </button>
              </div>
            </form>

            <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center gap-2 font-heading text-lg font-bold">
                <Users className="h-5 w-5 text-[#22C55E]" />
                Fleet Riders
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 pr-4">Rider</th>
                      <th className="py-2.5 pr-4">Consent</th>
                      <th className="py-2.5 pr-4">Training</th>
                      <th className="py-2.5 pr-4">Checks</th>
                      <th className="py-2.5 pr-4">Compliance</th>
                      <th className="py-2.5">Latest Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {fleet.riders.map((r) => (
                      <tr key={r.rider_id}>
                        <td className="py-2.5 pr-4">
                          <div className="font-semibold">{r.full_name}</div>
                          <div className="text-slate-500">{r.email}</div>
                        </td>
                        <td className="py-2.5 pr-4">
                          {r.monitoring_consent_granted ? "Granted" : "Withheld"}
                        </td>
                        <td className="py-2.5 pr-4">
                          {r.training_completed ? "Completed" : "Pending"}
                        </td>
                        <td className="py-2.5 pr-4">{r.total_checks}</td>
                        <td className="py-2.5 pr-4 font-bold">{r.compliance_rate}%</td>
                        <td className="py-2.5">{r.last_check_outcome?.replace(/_/g, " ") || "—"}</td>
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
