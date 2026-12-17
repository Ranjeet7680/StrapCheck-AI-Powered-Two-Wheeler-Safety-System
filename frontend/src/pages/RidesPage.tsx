import React, { useEffect, useState } from "react";
import { Download, MapPin, Navigation, Play, Square } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest, getStoredToken } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { RideRecord } from "../types";

export const RidesPage: React.FC = () => {
  const { notify } = useAuth();
  const [rides, setRides] = useState<RideRecord[]>([]);
  const [activeRide, setActiveRide] = useState<RideRecord | null>(null);
  const [passengerOnboard, setPassengerOnboard] = useState(false);
  const [locationConsent, setLocationConsent] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isMovingLock, setIsMovingLock] = useState(false);

  const loadRides = async () => {
    const data = await apiRequest<RideRecord[]>("/api/rides/history");
    setRides(data);
    const active = data.find((r) => r.status === "active") || null;
    setActiveRide(active);
  };

  useEffect(() => {
    loadRides();
  }, []);

  useEffect(() => {
    if (!activeRide) {
      setElapsedSec(0);
      return;
    }
    const timer = setInterval(() => {
      const diff = Math.max(
        0,
        Math.floor((Date.now() - new Date(activeRide.start_time).getTime()) / 1000)
      );
      setElapsedSec(diff);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeRide]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      notify("Geolocation is unavailable in this browser.", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationConsent(true);
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        notify("Location permission granted for this ride.", "success");
      },
      () => {
        notify("Location permission denied; ride will log without GPS.", "warning");
      }
    );
  };

  const handleStartRide = async () => {
    try {
      const ride = await apiRequest<RideRecord>("/api/rides/start", {
        method: "POST",
        body: JSON.stringify({
          passenger_onboard: passengerOnboard,
          location_consent: locationConsent,
          start_lat: coords?.lat ?? null,
          start_lng: coords?.lng ?? null,
        }),
      });
      setActiveRide(ride);
      notify("Ride started. Stay focused on the road.", "success");
      await loadRides();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to start ride.", "error");
    }
  };

  const handleEndRide = async () => {
    if (!activeRide) return;
    try {
      await apiRequest<RideRecord>("/api/rides/end", {
        method: "POST",
        body: JSON.stringify({
          ride_id: activeRide.id,
          distance_km: Number(Math.max(0.4, elapsedSec * 0.008).toFixed(2)),
          end_lat: coords?.lat ?? null,
          end_lng: coords?.lng ?? null,
        }),
      });
      setActiveRide(null);
      setIsMovingLock(false);
      notify("Ride completed and saved.", "success");
      await loadRides();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not end ride.", "error");
    }
  };

  const downloadReport = async (rideId: string) => {
    const token = getStoredToken();
    const res = await fetch(`/api/rides/${rideId}/report`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `strapcheck-ride-${rideId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Ride Tracking & History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track ride duration and optional OpenStreetMap GPS coordinates with explicit consent.
          </p>
        </div>

        {/* Active Ride Card */}
        <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
          {activeRide ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#22C55E]/15 px-3 py-1 text-xs font-bold text-[#22C55E]">
                    RIDE IN PROGRESS
                  </span>
                  <div className="mt-2 font-heading text-3xl font-bold">
                    {Math.floor(elapsedSec / 60)}m {elapsedSec % 60}s
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700">
                    <input
                      type="checkbox"
                      checked={isMovingLock}
                      onChange={(e) => setIsMovingLock(e.target.checked)}
                      className="accent-[#F59E0B]"
                    />
                    Simulate Vehicle Moving (Distraction Lock)
                  </label>
                  <button
                    type="button"
                    disabled={isMovingLock}
                    onClick={handleEndRide}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
                  >
                    <Square className="h-4 w-4" />
                    End Ride
                  </button>
                </div>
              </div>
              {isMovingLock && (
                <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                  Distraction-free Riding Mode active: interactive controls are paused while the vehicle is moving.
                  Stop safely and uncheck moving simulation to end the ride.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={passengerOnboard}
                    onChange={(e) => setPassengerOnboard(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Pillion passenger onboard
                </label>
                <button
                  type="button"
                  onClick={requestLocation}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                  {coords ? `GPS Ready (${coords.lat}, ${coords.lng})` : "Enable Optional GPS"}
                </button>
              </div>
              <button
                type="button"
                onClick={handleStartRide}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-6 py-3 text-sm font-bold text-[#080D17] hover:bg-emerald-400"
              >
                <Play className="h-4 w-4" />
                Start Ride
              </button>
            </div>
          )}
        </div>

        {/* Ride History */}
        <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-heading text-lg font-bold">Ride History</h2>
          <div className="mt-4 space-y-3">
            {rides.length === 0 ? (
              <p className="text-sm text-slate-500">No rides logged yet.</p>
            ) : (
              rides.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <Navigation className="h-4 w-4 text-[#2563EB]" />
                    <div>
                      <div className="font-semibold">
                        {new Date(r.start_time).toLocaleString()} •{" "}
                        <span className="text-[#22C55E]">{r.status.toUpperCase()}</span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Duration: {r.duration_seconds}s • Distance: {r.distance_km} km
                        {r.start_lat && r.start_lng && (
                          <>
                            {" "}
                            •{" "}
                            <a
                              href={`https://www.openstreetmap.org/?mlat=${r.start_lat}&mlon=${r.start_lng}#map=15/${r.start_lat}/${r.start_lng}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#2563EB] underline"
                            >
                              OpenStreetMap Pin
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadReport(r.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Report
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
