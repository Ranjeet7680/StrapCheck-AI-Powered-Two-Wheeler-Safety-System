import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Lock,
  Mic,
  Navigation,
  Shield,
  Users,
} from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { PreRideSimulator } from "../components/PreRideSimulator";
import { ThemeToggle } from "../components/ThemeToggle";
import { apiRequest } from "../services/api";
import { useAuth } from "../store/AuthContext";

const FAQS = [
  {
    q: "Does StrapCheck verify exact chin strap tension from the camera?",
    a: "No. Computer vision checks visible helmet presence and visible strap cues only. It cannot measure mechanical strap tension or helmet certification standards, so StrapCheck always prompts a manual two-finger check.",
  },
  {
    q: "Does StrapCheck store my camera photos or video?",
    a: "No. Camera frames are processed locally in the browser or transiently in memory during a scan and are not retained by default.",
  },
  {
    q: "Can StrapCheck turn off or lock my motorcycle engine?",
    a: "Never. StrapCheck is strictly a preventive safety awareness and verification platform. It never interferes with motorcycle ignition, throttle, or braking controls.",
  },
  {
    q: "Is an IoT smart helmet required to use StrapCheck?",
    a: "No. The smart ESP32 buckle sensor is optional. Riders can complete pre-ride verification using the camera scanner and guided checklist, or test the simulated ESP32 device.",
  },
];

export const LandingPage: React.FC = () => {
  const { user, notify } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | null>(null);
  const [feedback, setFeedback] = useState({
    name: "",
    email: "",
    category: "general",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/api/feedback", {
        method: "POST",
        body: JSON.stringify(feedback),
      });
      notify("Thank you! Your feedback has been submitted.", "success");
      setFeedback({ name: "", email: "", category: "general", message: "" });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not submit feedback.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#080D17] dark:text-[#F8FAFC]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-[#080D17]/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
          <Link to="/">
            <BrandLogo size={36} />
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#problem" className="hover:text-[#22C55E]">Why StrapCheck</a>
            <a href="#how-it-works" className="hover:text-[#22C55E]">How It Works</a>
            <a href="#features" className="hover:text-[#22C55E]">Features</a>
            <a href="#faq" className="hover:text-[#22C55E]">FAQ</a>
            <a href="#contact" className="hover:text-[#22C55E]">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to={user ? "/dashboard" : "/auth"}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {user ? "Dashboard" : "Sign In"}
            </Link>
            <Link
              to={user ? "/scanner" : "/auth"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#22C55E] px-4 py-2 text-xs font-bold text-[#080D17] shadow-md shadow-[#22C55E]/20 hover:bg-emerald-400"
            >
              Start Safety Check
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-3.5 py-1 text-xs font-semibold text-[#22C55E]">
              <Shield className="h-3.5 w-3.5" />
              AI + IoT Two-Wheeler Pre-Ride Safety Platform
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Strap Before You Start.{" "}
              <span className="text-[#22C55E]">Ride Safe.</span>{" "}
              <span className="text-[#2563EB]">Save Lives.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              StrapCheck AI helps motorcycle and scooter riders verify that both rider and pillion
              passenger are wearing helmets with properly fastened chin straps before every ride—combining
              computer vision, manual fit guidance, optional ESP32 buckle sensors, and SOS readiness.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? "/scanner" : "/auth"}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-6 py-3.5 text-sm font-bold text-[#080D17] shadow-lg shadow-[#22C55E]/25 hover:bg-emerald-400"
              >
                Start Safety Check
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-[#111827] dark:hover:bg-slate-800"
              >
                Try Interactive Simulator
              </a>
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Developed by Ranjeet Kumar • Privacy-first local camera processing • Non-intrusive safety guidance
            </p>
          </motion.div>

          {/* Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="relative overflow-hidden rounded-2xl bg-[#080D17] p-6 text-white">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>AI Pre-Ride Scanner Preview</span>
                <span className="rounded-full bg-[#22C55E]/20 px-2.5 py-0.5 text-[#22C55E]">
                  Rider + Pillion Ready
                </span>
              </div>
              <div className="my-6 flex items-center justify-center">
                <svg viewBox="0 0 360 190" className="w-full max-w-sm" aria-label="Helmet fastening illustration">
                  <rect x="8" y="8" width="344" height="174" rx="16" fill="#0F172A" stroke="#1E293B" />
                  {/* Rider helmet box */}
                  <rect x="44" y="28" width="118" height="122" rx="10" stroke="#22C55E" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <circle cx="103" cy="78" r="32" fill="#1E293B" stroke="#22C55E" strokeWidth="2.5" />
                  <path d="M80 74C80 58 92 48 103 48C118 48 128 58 130 74H80Z" fill="#2563EB" fillOpacity="0.8" />
                  <path d="M90 106L103 122L116 106" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
                  <text x="50" y="164" fill="#22C55E" fontSize="10" fontFamily="Inter">
                    Rider: Helmet + Strap OK
                  </text>
                  {/* Passenger helmet box */}
                  <rect x="198" y="34" width="118" height="116" rx="10" stroke="#2563EB" strokeWidth="2" strokeDasharray="5 4" fill="none" />
                  <circle cx="257" cy="82" r="28" fill="#1E293B" stroke="#2563EB" strokeWidth="2.5" />
                  <path d="M236 78C236 64 246 56 257 56C270 56 278 64 280 78H236Z" fill="#22C55E" fillOpacity="0.7" />
                  <path d="M245 106L257 120L269 106" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                  <text x="204" y="164" fill="#93C5FD" fontSize="10" fontFamily="Inter">
                    Pillion: Check Chin Strap
                  </text>
                </svg>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-900/90 p-2.5">
                  <div className="text-slate-400">Helmet AI</div>
                  <div className="mt-0.5 font-semibold text-[#22C55E]">YOLO + Classifier</div>
                </div>
                <div className="rounded-xl bg-slate-900/90 p-2.5">
                  <div className="text-slate-400">IoT Buckle</div>
                  <div className="mt-0.5 font-semibold text-[#2563EB]">ESP32 BLE / MQTT</div>
                </div>
                <div className="rounded-xl bg-slate-900/90 p-2.5">
                  <div className="text-slate-400">Voice Guide</div>
                  <div className="mt-0.5 font-semibold text-white">6 Indian Languages</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Product Demo */}
      <section id="demo" className="border-y border-slate-200 bg-slate-100/60 px-4 py-16 dark:border-slate-800 dark:bg-[#0B1220]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl font-bold">
              Interactive Pre-Ride Verification Demo
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Conventional helmet detectors stop at spotting a helmet shell—missing unfastened chin
              straps and pillion passengers. Test StrapCheck&apos;s guided pre-ride checklist flow right
              here before opening the full AI camera scanner.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>Explicitly includes manual two-finger strap tension confirmation.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>Adapts dynamically when a pillion passenger is travelling.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>Flags incomplete or uncertain checks rather than assuming safety.</span>
              </li>
            </ul>
          </div>
          <PreRideSimulator />
        </div>
      </section>

      {/* Problem & How It Works */}
      <section id="problem" className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-[20px] border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="font-heading text-2xl font-bold">The Safety Gap We Address</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Wearing a helmet with an unfastened chin strap significantly reduces head protection
                because the helmet can shift or come off during sudden braking or impact. Many
                pillion riders also ride without proper helmet checks before departure. StrapCheck AI
                shifts focus from post-violation enforcement to proactive, rider-friendly pre-ride
                habits.
              </p>
            </div>
            <div className="rounded-[20px] border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="font-heading text-2xl font-bold">AI + Smart Helmet Synergy</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Our dual-stage AI pipeline uses YOLO object detection to locate rider and passenger
                head regions and a custom chin-strap classifier to assess visible strap indicators.
                When lighting or camera angles limit visibility, StrapCheck requests manual
                inspection—or pairs with an optional ESP32 magnetic buckle sensor for hardware
                corroboration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="how-it-works" className="bg-slate-100/60 px-4 py-16 dark:bg-[#0B1220]">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center font-heading text-3xl font-bold">How StrapCheck Works</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Open StrapCheck App", desc: "Start a pre-ride safety check solo or with a pillion passenger." },
              { step: "02", title: "Camera & Sensor Scan", desc: "Assess helmet presence, visible chin strap, and optional ESP32 buckle state." },
              { step: "03", title: "Resolve & Inspect", desc: "Get voice-guided prompts in 6 languages if a strap looks unfastened or uncertain." },
              { step: "04", title: "Ride & Stay Protected", desc: "Log verification history, track rides with consent, and keep SOS / 112 one tap away." },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-[20px] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
              >
                <span className="font-heading text-sm font-bold text-[#22C55E]">STEP {item.step}</span>
                <h3 className="mt-2 font-heading text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Features */}
      <section id="features" className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center font-heading text-3xl font-bold">Platform Capabilities</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Camera, title: "AI Helmet & Strap Scanner", desc: "Bounding-box preview with lighting check and confidence gating." },
              { icon: Users, title: "Pillion Passenger Checks", desc: "Verifies both primary rider and passenger helmet compliance." },
              { icon: Cpu, title: "ESP32 Smart Helmet IoT", desc: "BLE/MQTT buckle closure, tension, battery & simulated device mode." },
              { icon: Mic, title: "Multilingual Voice Guide", desc: "Spoken prompts in English, Hindi, Bengali, Tamil, Telugu & Marathi." },
              { icon: Navigation, title: "Consent-First Ride Tracker", desc: "Duration, route history, and distraction-free moving mode." },
              { icon: AlertTriangle, title: "SOS & Crash Alert", desc: "Countdown cancellation, contact alert message, and India 112 shortcut." },
              { icon: BookOpen, title: "Road Safety Academy", desc: "Interactive helmet fitting lessons, quizzes & educational certificates." },
              { icon: Lock, title: "Fleet & Admin Governance", desc: "Role-based portals, consent controls, audit logs & CSV exports." },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-[20px] border border-slate-200 bg-white p-5 transition hover:border-[#22C55E]/50 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="inline-flex rounded-xl bg-[#22C55E]/15 p-2.5 text-[#22C55E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold">{feat.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-100/60 px-4 py-16 dark:bg-[#0B1220]">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-heading text-3xl font-bold">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${openFaq === idx ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Feedback */}
      <section id="contact" className="px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-[20px] border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="font-heading text-2xl font-bold">Contact & Safety Feedback</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Share product feedback, report an issue, or submit a data privacy request.
          </p>
          <form onSubmit={handleFeedbackSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={feedback.name}
                onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                className="rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={feedback.email}
                onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
                className="rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
            </div>
            <select
              value={feedback.category}
              onChange={(e) => setFeedback({ ...feedback, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-[#080D17]"
            >
              <option value="general">General Feedback</option>
              <option value="safety_suggestion">Road Safety Suggestion</option>
              <option value="bug">Bug Report</option>
              <option value="privacy_request">Privacy / Data Request</option>
              <option value="fleet_inquiry">Fleet Pilot Inquiry</option>
            </select>
            <textarea
              required
              minLength={10}
              rows={4}
              placeholder="Write your message..."
              value={feedback.message}
              onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Send Feedback"}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 px-4 py-8 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <span className="font-semibold text-slate-900 dark:text-white">StrapCheck AI</span> — Strap Before You Start. Ride Safe. Save Lives.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="hover:text-[#22C55E]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="hover:text-[#22C55E]"
            >
              Terms of Use
            </button>
            <span>Developed by Ranjeet Kumar</span>
          </div>
        </div>
      </footer>

      {policyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-w-lg rounded-[20px] border border-slate-700 bg-white p-6 dark:bg-[#111827]">
            <h3 className="font-heading text-xl font-bold">
              {policyModal === "privacy" ? "Privacy Policy (DPDP-Aligned)" : "Terms & Safety Disclaimer"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {policyModal === "privacy"
                ? "StrapCheck AI processes camera frames locally or transiently in memory and never retains raw camera footage by default. Location sharing and fleet monitoring require explicit opt-in consent. You may export or delete your account data at any time from Profile & Privacy."
                : "StrapCheck AI is a pre-ride safety awareness tool. Visual AI assessment and simulated IoT checks do not certify helmet safety standards, strap tension, or crash protection, and never guarantee that a ride is safe. Riders remain solely responsible for following traffic laws and performing manual safety checks."}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-5 rounded-xl bg-[#22C55E] px-4 py-2 text-sm font-semibold text-[#080D17]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
