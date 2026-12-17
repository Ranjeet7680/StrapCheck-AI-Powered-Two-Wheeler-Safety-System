import React, { useEffect, useState } from "react";
import { Activity, Cpu, ShieldCheck, Users } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";

interface SystemHealth {
  status: string;
  ai_inference_mode: string;
  ai_model_version: string;
  weights_loaded: boolean;
  counts: Record<string, number>;
}

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: "rider" | "fleet_manager" | "admin";
  is_active: boolean;
}

interface ModelPerf {
  inference_mode: string;
  model_version: string;
  total_logged_detections: number;
  avg_helmet_confidence: number;
  avg_strap_confidence: number;
  avg_latency_ms: number;
  uncertain_rate_percent: number;
}

export const AdminPage: React.FC = () => {
  const { notify } = useAuth();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [modelPerf, setModelPerf] = useState<ModelPerf | null>(null);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; action: string; resource_type: string; created_at: string }>>([]);
  const [feedback, setFeedback] = useState<Array<{ id: string; name: string; email: string; category: string; message: string }>>([]);

  const loadAll = async () => {
    const [h, u, mp, al, fb] = await Promise.all([
      apiRequest<SystemHealth>("/api/admin/system-health"),
      apiRequest<AdminUser[]>("/api/admin/users"),
      apiRequest<ModelPerf>("/api/admin/model-performance"),
      apiRequest<Array<{ id: string; action: string; resource_type: string; created_at: string }>>("/api/admin/audit-logs"),
      apiRequest<Array<{ id: string; name: string; email: string; category: string; message: string }>>("/api/admin/feedback"),
    ]);
    setHealth(h);
    setUsers(u);
    setModelPerf(mp);
    setAuditLogs(al.slice(0, 12));
    setFeedback(fb);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const changeRole = async (userId: string, role: string) => {
    await apiRequest(`/api/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    notify("User role updated.", "success");
    await loadAll();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-[#22C55E]" />
          <h1 className="font-heading text-2xl font-bold">Administration Console</h1>
        </div>

        {health && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>System Status</span>
                <Activity className="h-4 w-4 text-[#22C55E]" />
              </div>
              <div className="mt-2 font-heading text-2xl font-bold text-[#22C55E]">
                {health.status.toUpperCase()}
              </div>
              <div className="text-xs text-slate-500">AI Mode: {health.ai_inference_mode}</div>
            </div>
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Registered Users</span>
                <Users className="h-4 w-4 text-[#2563EB]" />
              </div>
              <div className="mt-2 font-heading text-2xl font-bold">{health.counts.users}</div>
              <div className="text-xs text-slate-500">Safety checks: {health.counts.safety_checks}</div>
            </div>
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>IoT Devices</span>
                <Cpu className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div className="mt-2 font-heading text-2xl font-bold">{health.counts.iot_devices}</div>
              <div className="text-xs text-slate-500">SOS events: {health.counts.emergency_events}</div>
            </div>
            {modelPerf && (
              <div className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs text-slate-500">AI Model Telemetry</div>
                <div className="mt-2 font-heading text-2xl font-bold">
                  {modelPerf.avg_latency_ms} ms
                </div>
                <div className="text-xs text-slate-500">
                  Logged scans: {modelPerf.total_logged_detections} • Uncertain: {modelPerf.uncertain_rate_percent}%
                </div>
              </div>
            )}
          </div>
        )}

        {/* User & Role Management */}
        <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-heading text-lg font-bold">User & Role Management</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-4 font-semibold">{u.full_name}</td>
                    <td className="py-2.5 pr-4">{u.email}</td>
                    <td className="py-2.5">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                      >
                        <option value="rider">rider</option>
                        <option value="fleet_manager">fleet_manager</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs & Feedback */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-heading text-lg font-bold">Recent Audit Logs</h2>
            <div className="mt-3 space-y-2 text-xs">
              {auditLogs.map((l) => (
                <div key={l.id} className="flex justify-between rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <span className="font-mono font-semibold text-[#22C55E]">{l.action}</span>
                  <span className="text-slate-500">{new Date(l.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-heading text-lg font-bold">Feedback & Privacy Requests</h2>
            <div className="mt-3 space-y-2 text-xs">
              {feedback.length === 0 ? (
                <p className="text-slate-500">No feedback submissions yet.</p>
              ) : (
                feedback.map((f) => (
                  <div key={f.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="font-semibold">
                      {f.name} ({f.category})
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{f.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
