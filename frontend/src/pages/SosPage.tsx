import React, { useEffect, useState } from "react";
import { AlertOctagon, PhoneCall, Plus, ShieldAlert, Trash2, XCircle } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { EmergencyContact, EmergencyEvent } from "../types";

export const SosPage: React.FC = () => {
  const { notify } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [events, setEvents] = useState<EmergencyEvent[]>([]);
  const [newContact, setNewContact] = useState({ name: "", phone: "", relationship_label: "Family" });
  const [countdownEvent, setCountdownEvent] = useState<EmergencyEvent | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [locationConsent, setLocationConsent] = useState(true);

  const loadData = async () => {
    const [c, e] = await Promise.all([
      apiRequest<EmergencyContact[]>("/api/users/me/emergency-contacts"),
      apiRequest<EmergencyEvent[]>("/api/emergency/events"),
    ]);
    setContacts(c);
    setEvents(e);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!countdownEvent || secondsLeft <= 0) return;
    const t = setTimeout(async () => {
      if (secondsLeft === 1) {
        try {
          await apiRequest(`/api/emergency/sos/${countdownEvent.id}/confirm`, { method: "POST" });
          notify("Countdown elapsed: emergency contact alert logged.", "warning");
          setCountdownEvent(null);
          await loadData();
        } catch {
          setCountdownEvent(null);
        }
      } else {
        setSecondsLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [countdownEvent, secondsLeft, notify]);

  const triggerManualSos = async () => {
    try {
      const ev = await apiRequest<EmergencyEvent>("/api/emergency/sos", {
        method: "POST",
        body: JSON.stringify({
          trigger_type: "manual_sos",
          latitude: 12.9716,
          longitude: 77.5946,
          location_consent: locationConsent,
        }),
      });
      notify("Manual SOS alert message generated for your emergency contacts.", "error");
      setEvents((prev) => [ev, ...prev]);
    } catch (err) {
      notify(err instanceof Error ? err.message : "SOS failed.", "error");
    }
  };

  const simulateCrashSensor = async () => {
    try {
      const ev = await apiRequest<EmergencyEvent>("/api/emergency/sos", {
        method: "POST",
        body: JSON.stringify({
          trigger_type: "possible_crash_sensor",
          impact_g_force: 4.8,
          latitude: 12.9716,
          longitude: 77.5946,
          location_consent: locationConsent,
        }),
      });
      setCountdownEvent(ev);
      setSecondsLeft(10);
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Simulation failed.", "error");
    }
  };

  const cancelCountdown = async () => {
    if (!countdownEvent) return;
    try {
      await apiRequest(`/api/emergency/sos/${countdownEvent.id}/cancel`, { method: "POST" });
      setCountdownEvent(null);
      setSecondsLeft(0);
      notify("Possible crash alert cancelled safely.", "success");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not cancel.", "error");
    }
  };

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/users/me/emergency-contacts", {
        method: "POST",
        body: JSON.stringify(newContact),
      });
      setNewContact({ name: "", phone: "", relationship_label: "Family" });
      notify("Emergency contact added.", "success");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not add contact.", "error");
    }
  };

  const deleteContact = async (id: string) => {
    await apiRequest(`/api/users/me/emergency-contacts/${id}`, { method: "DELETE" });
    await loadData();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">Emergency SOS & Crash Alert</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Instant SOS message generation, consent-based location sharing, and India 112 shortcut.
            </p>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#EF4444] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#EF4444]/30 hover:bg-red-600"
          >
            <PhoneCall className="h-4 w-4" />
            Call India Emergency 112
          </a>
        </div>

        <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-xs text-amber-900 dark:text-amber-200">
          <strong className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
            Important Distinction:
          </strong>{" "}
          Accelerometer/gyroscope triggers detect a <em>possible crash anomaly</em>, not a confirmed
          accident. No direct emergency service dispatch API is connected—use the 112 dial shortcut
          for urgent emergency services.
        </div>

        {/* Countdown Banner */}
        {countdownEvent && (
          <div className="rounded-[20px] border-2 border-[#EF4444] bg-[#EF4444]/15 p-6 text-center">
            <div className="font-heading text-2xl font-bold text-[#EF4444]">
              Possible Crash Sensor Anomaly Detected ({countdownEvent.impact_g_force}G)
            </div>
            <p className="mt-2 text-sm">
              Alerting emergency contacts in <strong>{secondsLeft} seconds</strong> unless cancelled.
            </p>
            <button
              type="button"
              onClick={cancelCountdown}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-6 py-3 text-sm font-bold text-[#080D17]"
            >
              <XCircle className="h-4 w-4" />
              I&apos;m Safe — Cancel Alert
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* SOS Controls */}
          <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-heading text-lg font-bold">Emergency Triggers</h2>
            <label className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={locationConsent}
                onChange={(e) => setLocationConsent(e.target.checked)}
                className="accent-[#22C55E]"
              />
              Include GPS coordinates in SOS message (with consent)
            </label>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={triggerManualSos}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#EF4444] py-4 text-sm font-bold text-white hover:bg-red-600"
              >
                <AlertOctagon className="h-5 w-5" />
                Trigger Manual SOS
              </button>
              <button
                type="button"
                onClick={simulateCrashSensor}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#F59E0B] bg-[#F59E0B]/10 py-4 text-sm font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20"
              >
                Simulate Crash Sensor (10s)
              </button>
            </div>
          </div>

          {/* Emergency Contacts */}
          <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="font-heading text-lg font-bold">Emergency Contacts</h2>
            <form onSubmit={addContact} className="mt-3 grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
              />
              <input
                type="text"
                required
                placeholder="Phone (+91...)"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs dark:border-slate-700"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>

            <div className="mt-4 space-y-2">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-slate-800"
                >
                  <div>
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-slate-500">
                      {c.phone} • {c.relationship_label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteContact(c.id)}
                    aria-label={`Remove ${c.name}`}
                    className="text-slate-400 hover:text-[#EF4444]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Event Log */}
        <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-heading text-lg font-bold">Emergency Event Log</h2>
          <div className="mt-3 space-y-2.5">
            {events.length === 0 ? (
              <p className="text-sm text-slate-500">No SOS events recorded.</p>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800"
                >
                  <div className="flex flex-wrap justify-between gap-2 font-semibold">
                    <span>
                      {ev.trigger_type.replace(/_/g, " ").toUpperCase()} •{" "}
                      <span className="text-[#F59E0B]">{ev.status.toUpperCase()}</span>
                    </span>
                    <span className="text-slate-500">{new Date(ev.created_at).toLocaleString()}</span>
                  </div>
                  {ev.alert_message && <p className="mt-1.5 text-slate-600 dark:text-slate-300">{ev.alert_message}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
