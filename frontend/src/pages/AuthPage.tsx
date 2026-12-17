import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, ShieldCheck, UserPlus } from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { ThemeToggle } from "../components/ThemeToggle";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";

export const AuthPage: React.FC = () => {
  const { login, register, loginWithGoogleDemo, notify } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"rider" | "fleet_manager">("rider");
  const [language, setLanguage] = useState("en");
  const [vehicleType, setVehicleType] = useState("motorcycle");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const user = await login(email, password);
        notify("Welcome back to StrapCheck AI!", "success");
        navigate(user.role === "admin" ? "/admin" : user.role === "fleet_manager" ? "/fleet" : "/dashboard");
      } else if (mode === "register") {
        await register({
          email,
          password,
          full_name: fullName,
          role,
          preferred_language: language,
          vehicle_type: vehicleType,
        });
        notify("Account created! Review your privacy preferences anytime.", "success");
        navigate("/dashboard");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Authentication failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setLoading(true);
    try {
      const user = await login(demoEmail, "StrapCheckDemo123!");
      notify(`Signed in as demo ${user.role.replace("_", " ")}`, "success");
      navigate(user.role === "admin" ? "/admin" : user.role === "fleet_manager" ? "/fleet" : "/dashboard");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Demo login failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogleDemo("google.rider@strapcheck.demo", "Google Demo Rider");
      notify("Signed in with Google OAuth bridge.", "success");
      navigate("/dashboard");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Google sign-in failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordResetRequest = async () => {
    try {
      const res = await apiRequest<{ message: string; dev_reset_token?: string }>(
        "/api/auth/password-reset/request",
        { method: "POST", body: JSON.stringify({ email }) }
      );
      if (res.dev_reset_token) setResetToken(res.dev_reset_token);
      notify(res.message, "info");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Reset request failed.", "error");
    }
  };

  const handlePasswordResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/api/auth/password-reset/confirm", {
        method: "POST",
        body: JSON.stringify({ token: resetToken, new_password: newPassword }),
      });
      notify("Password updated. You can now sign in.", "success");
      setMode("login");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not reset password.", "error");
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8FAFC] px-4 py-8 dark:bg-[#080D17]">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link to="/">
          <BrandLogo size={34} />
        </Link>
        <ThemeToggle />
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-[20px] border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#111827]">
        <div className="mb-5 flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-[#080D17]">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === "login" ? "bg-[#22C55E] text-[#080D17]" : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === "register" ? "bg-[#22C55E] text-[#080D17]" : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => setMode("reset")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === "reset" ? "bg-[#22C55E] text-[#080D17]" : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Reset Password
          </button>
        </div>

        {mode !== "reset" ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as "rider" | "fleet_manager")}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                  >
                    <option value="rider">Individual Rider</option>
                    <option value="fleet_manager">Fleet Manager</option>
                  </select>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                  >
                    <option value="motorcycle">Motorcycle</option>
                    <option value="scooter">Scooter</option>
                    <option value="electric_two_wheeler">Electric Two-Wheeler</option>
                  </select>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#080D17]"
                >
                  <option value="en">Preferred Voice Language: English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </select>
              </>
            )}

            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#22C55E] py-2.5 text-sm font-bold text-[#080D17] hover:bg-emerald-400 disabled:opacity-50"
            >
              {mode === "login" ? <KeyRound className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full rounded-xl border border-slate-300 py-2.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Continue with Google (Demo OAuth Bridge)
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasswordResetConfirm} className="space-y-3">
            <input
              type="email"
              required
              placeholder="Account email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
            <button
              type="button"
              onClick={handlePasswordResetRequest}
              className="w-full rounded-xl bg-[#2563EB] py-2 text-xs font-semibold text-white"
            >
              Generate Reset Token
            </button>
            <input
              type="text"
              required
              placeholder="Reset token"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#22C55E] py-2.5 text-sm font-bold text-[#080D17]"
            >
              Confirm Password Reset
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" />
            Hackathon Quick Demo Accounts
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin("rider@strapcheck.demo")}
              className="rounded-xl border border-slate-200 py-2 text-[11px] font-semibold hover:border-[#22C55E] dark:border-slate-700"
            >
              Demo Rider
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin("fleet@strapcheck.demo")}
              className="rounded-xl border border-slate-200 py-2 text-[11px] font-semibold hover:border-[#2563EB] dark:border-slate-700"
            >
              Fleet Manager
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin("admin@strapcheck.demo")}
              className="rounded-xl border border-slate-200 py-2 text-[11px] font-semibold hover:border-[#F59E0B] dark:border-slate-700"
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        StrapCheck AI • Developed by Ranjeet Kumar
      </p>
    </div>
  );
};
