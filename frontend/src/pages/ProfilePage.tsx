import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, Shield, Trash2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { LanguageCode, UserProfile } from "../types";

export const ProfilePage: React.FC = () => {
  const { user, refreshUser, logout, notify } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.profile?.full_name || "");
  const [language, setLanguage] = useState<LanguageCode>(
    (user?.profile?.preferred_language as LanguageCode) || "en"
  );
  const [vehicleType, setVehicleType] = useState(user?.profile?.vehicle_type || "motorcycle");
  const [consentCamera, setConsentCamera] = useState(user?.consent_camera_processing ?? false);
  const [consentLocation, setConsentLocation] = useState(user?.consent_location_sharing ?? false);
  const [consentFleet, setConsentFleet] = useState(user?.consent_fleet_monitoring ?? false);
  const [notifyPreRide, setNotifyPreRide] = useState(user?.profile?.notify_pre_ride ?? true);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName,
          preferred_language: language,
          vehicle_type: vehicleType,
          notify_pre_ride: notifyPreRide,
          consent_camera_processing: consentCamera,
          consent_location_sharing: consentLocation,
          consent_fleet_monitoring: consentFleet,
        }),
      });
      await refreshUser();
      notify("Profile & privacy settings saved.", "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save profile.", "error");
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Delete your StrapCheck account and all associated ride/safety data?")) return;
    await apiRequest("/api/users/me", { method: "DELETE" });
    logout();
    navigate("/");
  };

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Profile & Data Privacy</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your language, vehicle profile, and explicit DPDP-aligned data consents.
          </p>
        </div>

        <form
          onSubmit={saveProfile}
          className="space-y-4 rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
        >
          <div>
            <label className="text-xs font-semibold">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold">Preferred Voice Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#080D17]"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold">Primary Two-Wheeler</label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as UserProfile["vehicle_type"])}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#080D17]"
              >
                <option value="motorcycle">Motorcycle</option>
                <option value="scooter">Scooter</option>
                <option value="moped">Moped</option>
                <option value="electric_two_wheeler">Electric Two-Wheeler</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
            <div className="flex items-center gap-2 font-heading text-base font-bold">
              <Shield className="h-4 w-4 text-[#22C55E]" />
              Consent & Notifications
            </div>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
              <span>Allow local/transient AI camera frame processing (no video retention)</span>
              <input
                type="checkbox"
                checked={consentCamera}
                onChange={(e) => setConsentCamera(e.target.checked)}
                className="accent-[#22C55E]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
              <span>Allow GPS sharing during Rides & Emergency SOS</span>
              <input
                type="checkbox"
                checked={consentLocation}
                onChange={(e) => setConsentLocation(e.target.checked)}
                className="accent-[#22C55E]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
              <span>Allow authorized Fleet Manager to view safety check history</span>
              <input
                type="checkbox"
                checked={consentFleet}
                onChange={(e) => setConsentFleet(e.target.checked)}
                className="accent-[#22C55E]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
              <span>Enable pre-ride safety reminder notifications</span>
              <input
                type="checkbox"
                checked={notifyPreRide}
                onChange={(e) => setNotifyPreRide(e.target.checked)}
                className="accent-[#22C55E]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-5 py-2.5 text-sm font-bold text-[#080D17]"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </form>

        <div className="rounded-[20px] border border-[#EF4444]/40 bg-[#EF4444]/5 p-6">
          <h2 className="font-heading text-base font-bold text-[#EF4444]">Delete Account & Personal Data</h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Permanently erases your profile, safety verification records, ride logs, and emergency contacts.
          </p>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-bold text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete My Account
          </button>
        </div>
      </div>
    </AppLayout>
  );
};
