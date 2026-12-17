import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, RotateCcw, ShieldAlert } from "lucide-react";

export const PreRideSimulator: React.FC = () => {
  const [riderHelmet, setRiderHelmet] = useState(false);
  const [riderStrap, setRiderStrap] = useState(false);
  const [manualFit, setManualFit] = useState(false);
  const [passengerTravelling, setPassengerTravelling] = useState(false);
  const [passengerHelmet, setPassengerHelmet] = useState(false);
  const [passengerStrap, setPassengerStrap] = useState(false);

  const riderReady = riderHelmet && riderStrap && manualFit;
  const passengerReady = !passengerTravelling || (passengerHelmet && passengerStrap);
  const allComplete = riderReady && passengerReady;

  const totalItems = passengerTravelling ? 5 : 3;
  const completedCount =
    (riderHelmet ? 1 : 0) +
    (riderStrap ? 1 : 0) +
    (manualFit ? 1 : 0) +
    (passengerTravelling ? (passengerHelmet ? 1 : 0) + (passengerStrap ? 1 : 0) : 0);
  const score = Math.round((completedCount / totalItems) * 100);

  const reset = () => {
    setRiderHelmet(false);
    setRiderStrap(false);
    setManualFit(false);
    setPassengerTravelling(false);
    setPassengerHelmet(false);
    setPassengerStrap(false);
  };

  return (
    <div className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-[#111827]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB]/15 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
            <Info className="h-3.5 w-3.5" />
            Interactive Prototype Simulator
          </span>
          <h3 className="mt-2 font-heading text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            Pre-Ride Verification Simulator
          </h3>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Checklist Score</div>
          <div className="font-heading text-2xl font-bold text-[#22C55E]">{score}/100</div>
        </div>
      </div>

      <p className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-300">
        This is a demonstration of the proposed safety checklist, not actual AI detection.
      </p>

      <div className="space-y-2.5">
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition hover:border-[#22C55E]/60 dark:border-slate-800 dark:bg-[#080D17]/60">
          <span className="text-sm font-medium">Rider wearing helmet</span>
          <input
            type="checkbox"
            checked={riderHelmet}
            onChange={(e) => setRiderHelmet(e.target.checked)}
            className="h-4 w-4 accent-[#22C55E]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition hover:border-[#22C55E]/60 dark:border-slate-800 dark:bg-[#080D17]/60">
          <span className="text-sm font-medium">Rider chin strap checked</span>
          <input
            type="checkbox"
            checked={riderStrap}
            onChange={(e) => setRiderStrap(e.target.checked)}
            className="h-4 w-4 accent-[#22C55E]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition hover:border-[#22C55E]/60 dark:border-slate-800 dark:bg-[#080D17]/60">
          <span className="text-sm font-medium">Manual helmet fit inspected (Two-Finger Rule)</span>
          <input
            type="checkbox"
            checked={manualFit}
            onChange={(e) => setManualFit(e.target.checked)}
            className="h-4 w-4 accent-[#22C55E]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition hover:border-[#2563EB]/60 dark:border-slate-800 dark:bg-[#080D17]/60">
          <span className="text-sm font-medium text-[#2563EB] dark:text-blue-400">
            Passenger travelling (Pillion)
          </span>
          <input
            type="checkbox"
            checked={passengerTravelling}
            onChange={(e) => setPassengerTravelling(e.target.checked)}
            className="h-4 w-4 accent-[#2563EB]"
          />
        </label>

        {passengerTravelling && (
          <div className="space-y-2.5 pl-4 border-l-2 border-[#2563EB]/40">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800 dark:bg-[#080D17]/60">
              <span className="text-sm font-medium">Passenger wearing helmet</span>
              <input
                type="checkbox"
                checked={passengerHelmet}
                onChange={(e) => setPassengerHelmet(e.target.checked)}
                className="h-4 w-4 accent-[#22C55E]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800 dark:bg-[#080D17]/60">
              <span className="text-sm font-medium">Passenger chin strap checked</span>
              <input
                type="checkbox"
                checked={passengerStrap}
                onChange={(e) => setPassengerStrap(e.target.checked)}
                className="h-4 w-4 accent-[#22C55E]"
              />
            </label>
          </div>
        )}
      </div>

      <div
        className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${
          allComplete
            ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-emerald-800 dark:text-emerald-300"
            : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-amber-800 dark:text-amber-300"
        }`}
      >
        {allComplete ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
        )}
        <div className="text-sm">
          <div className="font-semibold">
            {allComplete ? "Checks completed" : "Safety checks incomplete"}
          </div>
          <div className="mt-0.5 text-xs opacity-90">
            {allComplete
              ? "Pre-ride helmet and strap checks are marked complete. Always ride defensively."
              : "Complete the remaining checks before riding."}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldAlert className="h-3.5 w-3.5" />
          Checklist assists awareness; never guarantees ride safety.
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset safety check
        </button>
      </div>
    </div>
  );
};
