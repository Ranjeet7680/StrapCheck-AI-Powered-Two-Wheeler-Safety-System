import React, { useEffect, useState } from "react";
import { Battery, Bluetooth, Cpu, Radio, ShieldCheck, Zap } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";
import type { IoTDevice } from "../types";

export const DevicesPage: React.FC = () => {
  const { notify } = useAuth();
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [deviceUid, setDeviceUid] = useState("ESP32-STRAP-SIM-02");
  const [deviceName, setDeviceName] = useState("Smart Helmet Buckle Sensor");
  const [protocol, setProtocol] = useState<"BLE" | "MQTT">("BLE");
  const [isSimulated, setIsSimulated] = useState(true);

  const [simBuckle, setSimBuckle] = useState(true);
  const [simTension, setSimTension] = useState(14.5);
  const [simBattery, setSimBattery] = useState(86);
  const [simAccel, setSimAccel] = useState(1.0);

  const loadDevices = async () => {
    const data = await apiRequest<IoTDevice[]>("/api/devices/status");
    setDevices(data);
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handlePair = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest<IoTDevice>("/api/devices/pair", {
        method: "POST",
        body: JSON.stringify({
          device_uid: deviceUid,
          device_name: deviceName,
          protocol,
          is_simulated: isSimulated,
        }),
      });
      notify("Helmet IoT device paired.", "success");
      await loadDevices();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Pairing failed.", "error");
    }
  };

  const sendSimulatedTelemetry = async (deviceId: string) => {
    try {
      await apiRequest(`/api/devices/${deviceId}/telemetry`, {
        method: "POST",
        body: JSON.stringify({
          buckle_closed: simBuckle,
          strap_tension_n: simTension,
          battery_percent: simBattery,
          accel_g: simAccel,
        }),
      });
      notify("Telemetry reading pushed from ESP32 simulator.", "success");
      await loadDevices();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Telemetry failed.", "error");
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Smart Helmet IoT Integration</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pair an ESP32 buckle closure & strap tension sensor via BLE/MQTT, or test with the hackathon simulator.
            StrapCheck never blocks ignition or interferes with motorcycle controls.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Pair Form */}
          <form
            onSubmit={handlePair}
            className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
          >
            <h2 className="font-heading text-lg font-bold">Pair Helmet Sensor Module</h2>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={deviceUid}
                onChange={(e) => setDeviceUid(e.target.value)}
                placeholder="Device UID (e.g. ESP32-STRAP-01)"
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              <input
                type="text"
                required
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="Friendly Name"
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={protocol}
                  onChange={(e) => setProtocol(e.target.value as "BLE" | "MQTT")}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                >
                  <option value="BLE">Bluetooth Low Energy (BLE)</option>
                  <option value="MQTT">MQTT Telemetry</option>
                </select>
                <label className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700">
                  <input
                    type="checkbox"
                    checked={isSimulated}
                    onChange={(e) => setIsSimulated(e.target.checked)}
                    className="accent-[#22C55E]"
                  />
                  Simulated ESP32 Mode
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] py-2.5 text-sm font-bold text-[#080D17]"
              >
                <Bluetooth className="h-4 w-4" />
                Pair Device
              </button>
            </div>
          </form>

          {/* ESP32 Hackathon Simulator */}
          <div className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold">ESP32 Telemetry Simulator</h2>
              <span className="rounded-full bg-[#2563EB]/15 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB]">
                Demo Hardware Twin
              </span>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
                <span className="font-semibold">Buckle Closure Hall Sensor</span>
                <input
                  type="checkbox"
                  checked={simBuckle}
                  onChange={(e) => setSimBuckle(e.target.checked)}
                  className="h-4 w-4 accent-[#22C55E]"
                />
              </label>
              <div>
                <div className="flex justify-between">
                  <span>Strap Tension (Newtons)</span>
                  <strong>{simTension} N</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={0.5}
                  value={simTension}
                  onChange={(e) => setSimTension(Number(e.target.value))}
                  className="w-full accent-[#22C55E]"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <span>Battery Level</span>
                  <strong>{simBattery}%</strong>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={simBattery}
                  onChange={(e) => setSimBattery(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <span>IMU Acceleration (G-force)</span>
                  <strong>{simAccel} G</strong>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={8.0}
                  step={0.5}
                  value={simAccel}
                  onChange={(e) => setSimAccel(Number(e.target.value))}
                  className="w-full accent-[#F59E0B]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Paired Devices List */}
        <div className="grid gap-4 md:grid-cols-2">
          {devices.map((d) => (
            <div
              key={d.id}
              className="rounded-[20px] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-5 w-5 text-[#22C55E]" />
                  <div>
                    <div className="font-heading text-base font-bold">{d.device_name}</div>
                    <div className="text-xs text-slate-500">
                      {d.device_uid} • {d.protocol} • FW {d.firmware_version}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-[#22C55E]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#22C55E]">
                  {d.connection_status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-[#080D17]">
                  <Battery className="mx-auto h-4 w-4 text-[#22C55E]" />
                  <div className="mt-1 font-bold">{d.battery_percent}%</div>
                </div>
                <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-[#080D17]">
                  <ShieldCheck className="mx-auto h-4 w-4 text-[#2563EB]" />
                  <div className="mt-1 font-bold">
                    {d.latest_reading?.buckle_closed ? "Buckle Closed" : "Buckle Open"}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-[#080D17]">
                  <Radio className="mx-auto h-4 w-4 text-[#F59E0B]" />
                  <div className="mt-1 font-bold">{d.latest_reading?.strap_tension_n ?? 0} N</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => sendSimulatedTelemetry(d.id)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB]/20"
              >
                <Zap className="h-3.5 w-3.5" />
                Push Simulated Sensor Reading
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};
