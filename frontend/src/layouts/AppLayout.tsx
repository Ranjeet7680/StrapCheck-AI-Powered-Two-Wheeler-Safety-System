import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertOctagon,
  BarChart3,
  BookOpen,
  Camera,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Navigation,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../store/AuthContext";

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/scanner", label: "AI Scanner & Check", icon: Camera, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/devices", label: "Smart Helmet IoT", icon: Cpu, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/rides", label: "Ride Tracker", icon: Navigation, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/sos", label: "Emergency SOS", icon: AlertOctagon, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/analytics", label: "Analytics", icon: BarChart3, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/academy", label: "Safety Academy", icon: BookOpen, roles: ["rider", "fleet_manager", "admin"] },
    { to: "/fleet", label: "Fleet Portal", icon: Users, roles: ["fleet_manager", "admin"] },
    { to: "/admin", label: "Admin Console", icon: ShieldCheck, roles: ["admin"] },
    { to: "/profile", label: "Profile & Privacy", icon: Settings, roles: ["rider", "fleet_manager", "admin"] },
  ].filter((item) => !user || item.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#080D17] dark:text-[#F8FAFC]">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-[#080D17]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/">
              <BrandLogo size={34} />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/sos"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-red-600"
            >
              <AlertOctagon className="h-3.5 w-3.5" />
              SOS / 112
            </Link>
            <ThemeToggle />
            {user && (
              <div className="hidden items-center gap-2 sm:flex">
                <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium dark:bg-[#111827]">
                  {user.profile?.full_name || user.email} ({user.role.replace("_", " ")})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside
          className={`no-print ${
            mobileOpen ? "fixed inset-y-16 left-0 z-20 block w-64 bg-white p-4 shadow-2xl dark:bg-[#111827]" : "hidden"
          } lg:block lg:w-60 lg:shrink-0`}
        >
          <nav className="space-y-1" aria-label="Application navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#22C55E]/15 text-[#22C55E] ring-1 ring-[#22C55E]/30"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#111827] dark:hover:text-white"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center gap-2 font-semibold text-[#22C55E]">
              <Activity className="h-4 w-4" />
              Safety Reminder
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-500 dark:text-slate-400">
              Visual AI checks complement—never replace—manual chin strap tension checks.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
};
