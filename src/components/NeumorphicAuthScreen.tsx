"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Check,
  Moon,
  Sun,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle2,
  Tag,
  Building2,
  Briefcase,
  MapPin,
  FileText,
  ShieldCheck,
} from "lucide-react";

export type AuthMode = "LOGIN" | "REGISTER" | "REFEREE" | "FORGOT";

const BUSINESS_OPPORTUNITIES = [
  {
    id: "Xtreme Cardz",
    title: "XTREME CARDZ",
    badge: "Card Product Partnership",
    desc: "Premium card products, metal cards, employee identification and smart NFC solutions.",
    logoLight: "/xtreme-cardz-icon.webp",
    logoDark: "/xtreme-cardz-icon.webp",
  },
  {
    id: "Identifine",
    title: "IDENTIFINE",
    badge: "Identity Solutions Partnership",
    desc: "Identity strategy, consultation, design and organisational identity solutions.",
    logoLight: "/identifine-icon.webp",
    logoDark: "/identifine-icon.webp",
  },
  {
    id: "Xtreme Cr8tivity (CR8)",
    title: "XTREME CR8TIVITY (CR8)",
    badge: "Design & Corporate Solutions",
    desc: "Corporate memorabilia, bespoke diaries, journals, notebooks, creative design and customised brand experiences.",
    logoLight: "/cr8-logo-dark.svg",
    logoDark: "/cr8-logo-white.svg",
  },
];

const PARTNER_TYPES = [
  "Independent professional",
  "Business owner",
  "Consultant or agency",
  "Corporate professional",
  "Other",
];

interface NeumorphicAuthScreenProps {
  initialMode?: AuthMode;
  syncUrlWithTab?: boolean;
}

export function NeumorphicAuthScreen({
  initialMode = "LOGIN",
  syncUrlWithTab = false,
}: NeumorphicAuthScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  // Synced with global app theme ("light" default on auth/dashboards, synced via localStorage + theme-change)
  const [darkSurface, setDarkSurface] = useState<boolean>(false);

  useEffect(() => {
    const syncTheme = () => {
      const stored = localStorage.getItem("theme");
      setDarkSurface(stored === "dark");
    };
    syncTheme();
    window.addEventListener("theme-change", syncTheme);
    return () => window.removeEventListener("theme-change", syncTheme);
  }, []);

  const toggleSurfaceTheme = () => {
    const nextDark = !darkSurface;
    setDarkSurface(nextDark);
    const nextTheme = nextDark ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    const root = document.documentElement;
    if (nextDark) {
      root.classList.remove("light");
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
    window.dispatchEvent(new Event("theme-change"));
  };

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [infoNotice, setInfoNotice] = useState<string>("");

  // Auth Fields
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  // 2-Step Partner Application Fields
  const [partnerStep, setPartnerStep] = useState<1 | 2>(1);
  const [selectedBusinesses, setSelectedBusinesses] = useState<string[]>([]);
  const [partnerType, setPartnerType] = useState<string>("Business owner");
  const [organization, setOrganization] = useState<string>("");
  const [profession, setProfession] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [networkDescription, setNetworkDescription] = useState<string>("");
  const [applicationPending, setApplicationPending] = useState<boolean>(false);
  const [submittedPartnerCode, setSubmittedPartnerCode] = useState<string>("");
  const [signupOtpStep, setSignupOtpStep] = useState<boolean>(false);
  const [signupOtp, setSignupOtp] = useState<string>("");

  // Forgot Password Fields (2-Step 6-Digit Email OTP)
  const [resetEmail, setResetEmail] = useState<string>("");
  const [resetOtp, setResetOtp] = useState<string>("");
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetNewPassword, setResetNewPassword] = useState<string>("");

  const toggleBusinessInterest = (id: string) => {
    setSelectedBusinesses((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Optional Referee Code Flow (preserved for /portal?tab=referee or ?code=...)
  const [refCodeInput, setRefCodeInput] = useState<string>("");
  const [clientBusiness, setClientBusiness] = useState<string>("");
  const [refereeSubmitted, setRefereeSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (!searchParams) return;
    const tab = searchParams.get("tab");
    if (tab === "register") setMode("REGISTER");
    else if (tab === "referee") setMode("REFEREE");
    else if (tab === "login") setMode("LOGIN");

    const preName = searchParams.get("name");
    const preEmail = searchParams.get("email");
    const prePhone = searchParams.get("phone");
    if (preName) setName(preName);
    if (preEmail) setEmail(preEmail);
    if (prePhone) setPhone(prePhone);

    const code = searchParams.get("code");
    if (code) {
      setRefCodeInput(code);
      setMode("REFEREE");
    }
  }, [searchParams]);

  const switchMode = (next: AuthMode) => {
    setError("");
    setInfoNotice("");
    if (next === "REGISTER") {
      setPartnerStep(1);
    }
    if (next === "FORGOT") {
      setResetEmail(email);
      setMode("FORGOT");
      return;
    }
    if (syncUrlWithTab) {
      setMode(next);
    } else if (next === "LOGIN") {
      router.push("/login");
    } else if (next === "REGISTER") {
      router.push("/register");
    } else {
      router.push("/portal?tab=referee");
    }
  };

  const signInAndRedirect = (user: any, isNew = false) => {
    localStorage.setItem("xtrem_user_id", user.id);
    localStorage.setItem("xtrem_user_name", user.name);
    localStorage.setItem("xtrem_user_role", user.role);
    localStorage.setItem("xtrem_user_code", user.referralCode);
    window.dispatchEvent(new Event("xtrem-auth-change"));
    if (user.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push(isNew ? "/dashboard?welcome=1" : "/dashboard");
    }
  };

  const handleRequestSignupOtp = async () => {
    setError("");
    setInfoNotice("");
    setLoading(true);
    try {
      const otpRes = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_SIGNUP_OTP",
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const otpData = await otpRes.json();
      if (!otpRes.ok) {
        setError(otpData.error || "Could not send verification code.");
        setLoading(false);
        return false;
      }
      if (otpData.skippedEmail) {
        return "SKIPPED";
      }
      setSignupOtpStep(true);
      setInfoNotice(
        otpData.message ||
          `A 6-digit verification code has been sent to ${email.trim()}. Check your inbox (and spam folder).`
      );
      setLoading(false);
      return true;
    } catch {
      setError("Network error while sending verification code. Please try again.");
      setLoading(false);
      return false;
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoNotice("");

    // For new partner signup, send & verify 6-digit Email OTP first
    if (mode === "REGISTER" && !signupOtpStep) {
      const otpOutcome = await handleRequestSignupOtp();
      if (otpOutcome !== "SKIPPED") {
        return;
      }
    }

    setLoading(true);

    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "LOGIN"
            ? { action: "LOGIN", email: email.trim(), password }
            : {
                action: "REGISTER_AFFILIATE",
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password: password || "password123",
                signupOtp: signupOtp.replace(/\D/g, "").trim(),
                organization: organization.trim(),
                profession: profession.trim(),
                location: location.trim(),
                partnerType,
                businessInterests: selectedBusinesses,
                networkDescription: networkDescription.trim(),
                accountName: name.trim().toUpperCase(),
              },
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed. Please check details.");
        setLoading(false);
        return;
      }

      if (mode === "REGISTER" && data.user) {
        setSignupOtpStep(false);
        setSignupOtp("");
        if (data.pendingApproval) {
          setSubmittedPartnerCode(
            String(data.user.referralCode || "").toUpperCase(),
          );
          setApplicationPending(true);
          setLoading(false);
          return;
        }
      }

      signInAndRedirect(data.user, mode === "REGISTER");
    } catch {
      setError("Network error while connecting. Please try again.");
      setLoading(false);
    }
  };

  const handleRefereeWhatsapp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanCode = refCodeInput.trim().toLowerCase();
    if (!cleanCode) {
      setError("Please enter the referral code given to you.");
      return;
    }
    if (!clientBusiness.trim()) {
      setError("Please enter your name or business name.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_REFERRAL_CODE",
          referralCode: cleanCode,
          businessName: clientBusiness,
          contactName: clientBusiness,
          contactPhone: "",
          contactEmail: "",
          notes:
            "Client entered referral code on portal and clicked WhatsApp chat.",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid referral code. Please check the code.");
        setLoading(false);
        return;
      }

      const companyPhone = "2349030001851";
      const msg = `Hello IDENTIFINE,\n\nI was referred with code *${cleanCode.toUpperCase()}*.\n• Name / Business: ${clientBusiness}`;
      const whatsappUrl = `https://wa.me/${companyPhone}?text=${encodeURIComponent(msg)}`;
      const newWin = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!newWin || newWin.closed || typeof newWin.closed === "undefined") {
        window.location.href = whatsappUrl;
      }
      setRefereeSubmitted(true);
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setError("");
    setInfoNotice("");
    setResetEmail(email);
    setResetOtp("");
    setResetNewPassword("");
    setResetStep(1);
    setMode("FORGOT");
  };

  const handleRequestPasswordOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setInfoNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_PASSWORD_OTP",
          email: resetEmail.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send verification code.");
        setLoading(false);
        return;
      }
      setResetStep(2);
      setInfoNotice(
        data.message ||
          "A 6-digit verification code has been sent to your email. Check your inbox (and spam folder)."
      );
    } catch {
      setError("Network error while sending code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPasswordOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_PASSWORD_OTP",
          email: resetEmail.trim(),
          otp: resetOtp.replace(/\D/g, "").trim(),
          newPassword: resetNewPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to verify code.");
        setLoading(false);
        return;
      }
      setEmail(resetEmail.trim());
      setPassword("");
      setResetOtp("");
      setResetNewPassword("");
      setResetStep(1);
      setMode("LOGIN");
      setInfoNotice("Password updated! Sign in below with your new password.");
    } catch {
      setError("Network error while resetting password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleContinueToStep2 = () => {
    setError("");
    if (selectedBusinesses.length === 0) {
      setError(
        "Please select at least one business opportunity that interests you.",
      );
      return;
    }
    setPartnerStep(2);
  };

  const handleQuickSocialClick = (provider: string) => {
    setError("");
    if (provider === "REFEREE") {
      setMode("REFEREE");
      return;
    }
    setInfoNotice(
      `${provider} quick sign-in uses your registered email above. Enter your email & password to continue.`,
    );
  };

  // Shared tactile input pill style (crisp pearl-gray vs obsidian-gray)
  const inputPillStyle: React.CSSProperties = darkSurface
    ? {
        background: "linear-gradient(145deg, #222429 0%, #191B1F 100%)",
        border: "1.5px solid rgba(255, 255, 255, 0.12)",
        boxShadow:
          "0 12px 26px -8px rgba(0, 0, 0, 0.75), inset 0 1px 2px rgba(255, 255, 255, 0.06)",
      }
    : {
        background: "linear-gradient(145deg, #F7F8FA 0%, #ECEDF0 100%)",
        border: "1.5px solid rgba(255, 255, 255, 0.96)",
        boxShadow:
          "0 12px 26px -8px rgba(0, 0, 0, 0.10), -6px -6px 18px rgba(255, 255, 255, 0.95), inset 0 2px 4px rgba(255, 255, 255, 0.9)",
      };

  const squircleTileStyle: React.CSSProperties = darkSurface
    ? {
        background: "linear-gradient(145deg, #25272C 0%, #1B1C20 100%)",
        border: "1.5px solid rgba(255, 255, 255, 0.12)",
        boxShadow:
          "0 12px 24px -6px rgba(0, 0, 0, 0.75), inset 0 1px 1px rgba(255, 255, 255, 0.08)",
      }
    : {
        background: "linear-gradient(145deg, #FAFAFB 0%, #EAECEF 100%)",
        border: "1.5px solid rgba(255, 255, 255, 0.96)",
        boxShadow:
          "0 14px 26px -8px rgba(0, 0, 0, 0.12), -6px -6px 16px rgba(255, 255, 255, 0.96)",
      };

  // Sculpted 3D Dark-Gray CTA Pill Style
  const ctaPillStyle: React.CSSProperties = darkSurface
    ? {
        background:
          "linear-gradient(95deg, #4B5563 0%, #374151 55%, #1F2937 100%)",
        boxShadow:
          "0 14px 28px -8px rgba(0, 0, 0, 0.75), 0 3px 0 #111827, inset 0 2px 2px rgba(255, 255, 255, 0.22)",
      }
    : {
        background:
          "linear-gradient(95deg, #4B5563 0%, #374151 55%, #1F2937 100%)",
        boxShadow:
          "0 14px 28px -8px rgba(31, 41, 55, 0.48), 0 3px 0 #111827, inset 0 2px 2px rgba(255, 255, 255, 0.24)",
      };

  return (
    <div
      className={`neumorphic-auth ${
        darkSurface ? "neumorphic-auth-dark" : "neumorphic-auth-light"
      } relative min-h-[100dvh] w-full max-w-full overflow-x-hidden overflow-y-auto flex flex-col items-center justify-start sm:justify-center px-5 sm:px-6 pt-4 pb-[max(2.25rem,env(safe-area-inset-bottom))] sm:py-12 select-none`}
      style={{
        background: darkSurface ? "#141519" : "#F3F4F6",
      }}
    >
      {/* Clean lightweight top-left Identifine emblem (no heavy blur shadows) */}
      <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 z-10">
        <img
          src="/identifine-icon.webp"
          alt="Identifine"
          className="h-8 sm:h-10 w-auto object-contain opacity-90"
        />
      </div>

      {/* =====================================================================
          TOP BAR: THEME TOGGLE ONLY (TOP-LEFT LEFT CLEAR FOR LOGO)
         ===================================================================== */}
      <div className="relative z-30 w-full max-w-[600px] flex items-center justify-end gap-3 mb-2 px-1">
        <button
          type="button"
          onClick={toggleSurfaceTheme}
          aria-label={
            darkSurface ? "Switch to Light Mode" : "Switch to Dark Mode"
          }
          title={darkSurface ? "Switch to Light Mode" : "Switch to Dark Mode"}
          style={squircleTileStyle}
          className={`h-10 sm:h-11 px-3.5 shrink-0 whitespace-nowrap rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
            darkSurface ? "text-neutral-100" : "text-neutral-800"
          }`}
        >
          {darkSurface ? (
            <>
              <Sun className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 shrink-0 text-neutral-700" />
              <span>Dark</span>
            </>
          )}
        </button>
      </div>

      {/* =====================================================================
          MAIN CENTER COLUMN
         ===================================================================== */}
      <div
        className={`relative z-20 w-full flex flex-col items-center my-auto py-4 sm:py-6 ${
          mode === "REGISTER" ? "max-w-[600px]" : "max-w-[400px]"
        }`}
      >
        {/* HEADLINE & SPACED SUBTITLE */}
        <div className="mt-1 sm:mt-2 text-center w-full">
          <div className="flex items-center justify-start gap-2.5 sm:gap-3 text-left">
            <Link
              href="/"
              aria-label="Back to website"
              title="Back to website"
              style={squircleTileStyle}
              className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 ${
                darkSurface ? "text-white" : "text-neutral-900"
              }`}
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
            </Link>
            <h1
              className={`text-[24px] sm:text-[32px] font-extrabold tracking-tight leading-tight ${
                darkSurface ? "text-white" : "text-neutral-900"
              }`}
            >
              {mode === "LOGIN"
                ? "Partner Login"
                : mode === "REGISTER"
                  ? "LET'S CREATE VALUE TOGETHER."
                  : mode === "FORGOT"
                    ? "Reset Password"
                    : "Apply Referral"}
            </h1>
          </div>
          <p
            className={`mt-1.5 text-xs sm:text-[13px] font-medium leading-relaxed ${
              mode === "REGISTER"
                ? "tracking-normal max-w-md mx-auto"
                : "tracking-[0.22em]"
            } ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
          >
            {mode === "LOGIN"
              ? "Sign in to your partner dashboard"
              : mode === "REGISTER"
                ? "Join the Identifine Partner Network across Xtreme Cardz, Identifine & Xtreme Cr8tivity."
                : mode === "FORGOT"
                  ? "Verify your registered email & phone"
                  : "Enter your partner code"}
          </p>

          {mode === "REGISTER" && !applicationPending && (
            <div className="mt-4 w-full flex items-center justify-center gap-2.5">
              {partnerStep === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setPartnerStep(1);
                  }}
                  aria-label="Back to Step 1"
                  title="Back to Step 1"
                  style={squircleTileStyle}
                  className={`h-8 w-8 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                    darkSurface ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.3]" />
                </button>
              )}
              <div
                style={{ backgroundColor: "#F59E0B", color: "#000000" }}
                className="inline-flex items-center rounded-full px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] bg-[#F59E0B] text-black shadow-sm"
              >
                <span>Step {partnerStep}</span>
              </div>
            </div>
          )}
        </div>

        {/* Error / Info Alert Banner */}
        {error && (
          <div className="mt-5 w-full rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-600 dark:text-red-300 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {infoNotice && (
          <div
            className={`mt-5 w-full rounded-2xl border px-4 py-3 text-xs font-medium flex items-center gap-2.5 ${
              darkSurface
                ? "border-neutral-600 bg-neutral-800/90 text-neutral-200"
                : "border-neutral-300 bg-neutral-100 text-neutral-800"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-neutral-600 dark:text-neutral-300" />
            <span>{infoNotice}</span>
          </div>
        )}

        {/* =================================================================
            3. FORM INPUT PILLS & SCULPTED LIGHT-GRAY CTA
           ================================================================= */}
        {mode === "REFEREE" ? (
          refereeSubmitted ? (
            <div
              style={inputPillStyle}
              className="mt-6 w-full rounded-3xl p-6 text-center space-y-3"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-200 text-neutral-800">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2
                className={`text-lg font-extrabold ${
                  darkSurface ? "text-white" : "text-neutral-900"
                }`}
              >
                Code Verified!
              </h2>
              <p
                className={`text-xs leading-relaxed ${
                  darkSurface ? "text-neutral-300" : "text-neutral-600"
                }`}
              >
                Code{" "}
                <strong className="font-mono">
                  {refCodeInput.trim().toUpperCase()}
                </strong>{" "}
                has been linked to <strong>{clientBusiness}</strong>. Continue
                your order on WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setRefereeSubmitted(false)}
                className={`text-xs font-bold hover:underline ${
                  darkSurface ? "text-neutral-200" : "text-neutral-700"
                }`}
              >
                Enter another code
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleRefereeWhatsapp}
              className="mt-6 w-full space-y-3.5"
            >
              <div
                style={inputPillStyle}
                className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
              >
                <Tag
                  className={`w-5 h-5 shrink-0 ${
                    darkSurface ? "text-neutral-400" : "text-neutral-500"
                  }`}
                />
                <input
                  type="text"
                  required
                  placeholder="Referral Code (e.g. LOVEOLAO-114)"
                  value={refCodeInput}
                  onChange={(e) => setRefCodeInput(e.target.value)}
                  className={`w-full bg-transparent text-sm font-mono uppercase focus:outline-none ${
                    darkSurface
                      ? "text-white placeholder-neutral-400"
                      : "text-neutral-900 placeholder-neutral-500"
                  }`}
                />
              </div>

              <div
                style={inputPillStyle}
                className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
              >
                <User
                  className={`w-5 h-5 shrink-0 ${
                    darkSurface ? "text-neutral-400" : "text-neutral-500"
                  }`}
                />
                <input
                  type="text"
                  required
                  placeholder="Your Name or Business Name"
                  value={clientBusiness}
                  onChange={(e) => setClientBusiness(e.target.value)}
                  className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                    darkSurface
                      ? "text-white placeholder-neutral-400"
                      : "text-neutral-900 placeholder-neutral-500"
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={ctaPillStyle}
                className="relative mt-2 flex h-[52px] sm:h-[58px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-base font-bold text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <span>{loading ? "Connecting..." : "Apply & Chat"}</span>
                <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                  <ArrowRight className="w-4 h-4 text-white stroke-[2.5]" />
                </span>
              </button>
            </form>
          )
        ) : mode === "FORGOT" ? (
          <form
            onSubmit={
              resetStep === 1 ? handleRequestPasswordOtp : handleVerifyPasswordOtp
            }
            className="mt-6 w-full space-y-3.5"
          >
            {/* Step 1: Enter Email to receive 6-digit OTP */}
            <div
              style={inputPillStyle}
              className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
            >
              <Mail
                className={`w-5 h-5 shrink-0 stroke-[1.9] ${
                  darkSurface ? "text-neutral-400" : "text-neutral-500"
                }`}
              />
              <input
                type="email"
                required
                readOnly={resetStep === 2}
                placeholder="Registered Email Address"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                  resetStep === 2 ? "opacity-75" : ""
                } ${
                  darkSurface
                    ? "text-white placeholder-neutral-400"
                    : "text-neutral-900 placeholder-neutral-500"
                }`}
              />
            </div>

            {resetStep === 2 && (
              <>
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
                >
                  <ShieldCheck
                    className={`w-5 h-5 shrink-0 stroke-[1.9] ${
                      darkSurface ? "text-[#F59E0B]" : "text-[#D97706]"
                    }`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    placeholder="Enter 6-Digit Email Code"
                    value={resetOtp}
                    onChange={(e) =>
                      setResetOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className={`w-full bg-transparent text-sm font-mono font-bold tracking-[0.25em] focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
                >
                  <Lock
                    className={`w-5 h-5 shrink-0 stroke-[1.9] ${
                      darkSurface ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={4}
                    placeholder="New Password"
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className={`shrink-0 transition cursor-pointer ${
                      darkSurface
                        ? "text-neutral-400 hover:text-white"
                        : "text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    {showPassword ? (
                      <Eye className="w-5 h-5 stroke-[1.9]" />
                    ) : (
                      <EyeOff className="w-5 h-5 stroke-[1.9]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between px-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setResetStep(1);
                      setResetOtp("");
                      setError("");
                      setInfoNotice("");
                    }}
                    className={`hover:underline cursor-pointer ${
                      darkSurface ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    Change Email
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleRequestPasswordOtp()}
                    className="text-[#D97706] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Resend 6-Digit Code
                  </button>
                </div>
              </>
            )}

            <div className="pt-1.5">
              <button
                type="submit"
                disabled={loading}
                style={ctaPillStyle}
                className="relative flex h-[54px] sm:h-[58px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-base font-bold tracking-wide text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {loading
                    ? resetStep === 1
                      ? "Sending Code..."
                      : "Verifying..."
                    : resetStep === 1
                    ? "Send 6-Digit Code"
                    : "Verify & Update Password"}
                </span>
                <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                  <ArrowRight className="w-4 h-4 text-white stroke-[2.4]" />
                </span>
              </button>
            </div>

            <div
              className={`rounded-2xl border p-3.5 text-center text-xs space-y-1.5 ${
                darkSurface
                  ? "border-white/10 bg-white/5 text-neutral-300"
                  : "border-neutral-300/80 bg-white/60 text-neutral-600"
              }`}
            >
              <div>Need help accessing your registered email?</div>
              <a
                href={`https://wa.me/2349030001851?text=${encodeURIComponent(
                  "Hello Identifine Support, I need help recovering my Partner Network account password.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <span>Contact Identifine Support on WhatsApp &rarr;</span>
              </a>
            </div>
          </form>
        ) : mode === "REGISTER" ? (
          applicationPending ? (
            <div
              style={inputPillStyle}
              className="mt-6 w-full rounded-3xl p-6 sm:p-8 text-center space-y-4"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F59E0B]/20 text-[#D97706]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2
                className={`text-xl font-extrabold ${
                  darkSurface ? "text-white" : "text-neutral-900"
                }`}
              >
                Partner Application Received
              </h2>
              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  darkSurface ? "text-neutral-300" : "text-neutral-600"
                }`}
              >
                Thank you for applying to the{" "}
                <strong>Identifine Partner Network</strong>. Your application is
                currently <strong>pending review</strong> by our team. Once
                approved, you can sign in to access your partner dashboard with
                your reserved partner ID{" "}
                <strong className="font-mono">{submittedPartnerCode}</strong>.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setApplicationPending(false);
                    switchMode("LOGIN");
                  }}
                  style={ctaPillStyle}
                  className="w-full sm:w-auto rounded-full px-6 py-3 text-xs font-bold text-white cursor-pointer"
                >
                  Go to Partner Login
                </button>
                <Link
                  href="/"
                  className={`w-full sm:w-auto rounded-full border px-6 py-3 text-xs font-bold ${
                    darkSurface
                      ? "border-white/20 text-white hover:bg-white/10"
                      : "border-neutral-300 text-neutral-800 hover:bg-neutral-100"
                  }`}
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : partnerStep === 1 ? (
            <div className="mt-8 w-full space-y-7">
              {/* Business Opportunity Multi-Select */}
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <label
                    className={`text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] ${
                      darkSurface ? "text-neutral-200" : "text-neutral-800"
                    }`}
                  >
                    Which business opportunities interest you?
                  </label>
                  <span
                    className={`text-[11px] font-medium ${
                      darkSurface ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    Select 1 or more
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5">
                  {BUSINESS_OPPORTUNITIES.map(
                    ({ id, title, badge, desc, logoLight, logoDark }) => {
                      const isSelected = selectedBusinesses.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleBusinessInterest(id)}
                          style={inputPillStyle}
                          className={`w-full text-left rounded-2xl p-4 sm:p-5 transition-all cursor-pointer border-2 ${
                            isSelected
                              ? darkSurface
                                ? "!border-amber-400 ring-1 ring-amber-400/40"
                                : "!border-black ring-1 ring-black/20"
                              : "opacity-90 hover:opacity-100"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3.5">
                            <div className="flex items-start gap-3.5">
                              <div
                                className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 p-2 border ${
                                  darkSurface
                                    ? "bg-[#1A1C22] border-white/15"
                                    : "bg-white border-neutral-200 shadow-sm"
                                }`}
                              >
                                <img
                                  src={darkSurface ? logoDark : logoLight}
                                  alt={title}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`text-sm sm:text-[15px] font-extrabold tracking-tight ${
                                      darkSurface
                                        ? "text-white"
                                        : "text-neutral-900"
                                    }`}
                                  >
                                    {title}
                                  </span>
                                </div>
                                <p
                                  className={`text-xs sm:text-[13px] leading-relaxed ${
                                    darkSurface
                                      ? "text-neutral-300"
                                      : "text-neutral-600"
                                  }`}
                                >
                                  {desc}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md mt-1 ${
                                isSelected
                                  ? "bg-black text-white"
                                  : darkSurface
                                    ? "border border-white/25"
                                    : "border border-neutral-400"
                              }`}
                            >
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              )}
                            </span>
                          </div>
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Partner Profile Type */}
              <div className="space-y-3 pt-4">
                <label
                  className={`block px-1 text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] ${
                    darkSurface ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  What best describes you?
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {PARTNER_TYPES.map((type) => {
                    const active = partnerType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setPartnerType(type)}
                        className={`rounded-full px-4 py-2.5 text-xs font-semibold transition cursor-pointer border min-h-[40px] ${
                          active
                            ? darkSurface
                              ? "bg-[#F59E0B] text-black border-[#F59E0B] shadow-sm font-extrabold"
                              : "bg-black text-white border-black shadow-sm"
                            : darkSurface
                              ? "bg-white/10 text-white border-white/25 hover:border-white/50"
                              : "bg-white/85 text-neutral-800 border-neutral-300 hover:border-black"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 1 Continue CTA */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleContinueToStep2}
                  style={ctaPillStyle}
                  className="relative flex h-[54px] sm:h-[58px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-sm sm:text-base font-bold tracking-wide text-white transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <span>Continue to Your Details</span>
                  <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                    <ArrowRight className="w-4 h-4 text-white stroke-[2.4]" />
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-5 w-full space-y-3">
              {/* Step 1 Summary Bar + Back */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
                  darkSurface
                    ? "border-white/10 bg-white/5 text-neutral-300"
                    : "border-neutral-300/80 bg-white/70 text-neutral-700"
                }`}
              >
                <div className="truncate">
                  <span className="font-bold">Selected:</span>{" "}
                  {selectedBusinesses.join(", ")} &bull; {partnerType}
                </div>
                <button
                  type="button"
                  onClick={() => setPartnerStep(1)}
                  className="font-bold underline underline-offset-2 shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <User
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                {/* Organisation */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <Building2
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="text"
                    placeholder="Business / Organisation"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                {/* Professional Designation */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <Briefcase
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="text"
                    placeholder="Professional Role / Title"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                {/* Location */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="text"
                    placeholder="Location (e.g. Lagos, Abuja)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                {/* Email */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <Mail
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>

                {/* Phone */}
                <div
                  style={inputPillStyle}
                  className="flex items-center gap-3 rounded-[20px] px-4 py-3"
                >
                  <Phone
                    className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Telephone / WhatsApp *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                      darkSurface
                        ? "text-white placeholder-neutral-400"
                        : "text-neutral-900 placeholder-neutral-500"
                    }`}
                  />
                </div>
              </div>

              {/* Network Description */}
              <div
                style={inputPillStyle}
                className="flex items-start gap-3 rounded-[20px] px-4 py-3"
              >
                <FileText
                  className={`w-4 h-4 shrink-0 mt-1 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                />
                <textarea
                  rows={2}
                  placeholder="Briefly describe your business, client relationships, or market access..."
                  value={networkDescription}
                  onChange={(e) => setNetworkDescription(e.target.value)}
                  className={`w-full bg-transparent text-sm font-medium focus:outline-none resize-none ${
                    darkSurface
                      ? "text-white placeholder-neutral-400"
                      : "text-neutral-900 placeholder-neutral-500"
                  }`}
                />
              </div>

              {/* Password */}
              <div
                style={inputPillStyle}
                className="flex items-center gap-3 rounded-[20px] px-4 py-3"
              >
                <Lock
                  className={`w-4 h-4 shrink-0 ${darkSurface ? "text-neutral-400" : "text-neutral-500"}`}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={4}
                  placeholder="Create Partner Account Password *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                    darkSurface
                      ? "text-white placeholder-neutral-400"
                      : "text-neutral-900 placeholder-neutral-500"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`shrink-0 transition cursor-pointer ${
                    darkSurface
                      ? "text-neutral-400 hover:text-white"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Submit Partner Application Button or Email OTP Verification Step */}
              {signupOtpStep ? (
                <div className="space-y-3.5 pt-2">
                  <div
                    className={`rounded-2xl border p-4 text-left space-y-1 ${
                      darkSurface
                        ? "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-neutral-200"
                        : "border-amber-200 bg-amber-50/80 text-neutral-800"
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#D97706]">
                      Verify Your Email Address
                    </div>
                    <p className="text-xs leading-relaxed">
                      Enter the <strong>6-digit code</strong> we sent to{" "}
                      <span className="font-bold">{email.trim()}</span> to complete
                      your partner registration.
                    </p>
                  </div>

                  <div
                    style={inputPillStyle}
                    className="flex items-center gap-3 rounded-[20px] px-4 py-3.5"
                  >
                    <ShieldCheck
                      className={`w-5 h-5 shrink-0 ${
                        darkSurface ? "text-[#F59E0B]" : "text-[#D97706]"
                      }`}
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={6}
                      placeholder="Enter 6-Digit Email Code"
                      value={signupOtp}
                      onChange={(e) =>
                        setSignupOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      className={`w-full bg-transparent text-sm font-mono font-bold tracking-[0.25em] focus:outline-none ${
                        darkSurface
                          ? "text-white placeholder-neutral-400"
                          : "text-neutral-900 placeholder-neutral-500"
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between px-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setSignupOtpStep(false);
                        setSignupOtp("");
                        setError("");
                        setInfoNotice("");
                      }}
                      className={`hover:underline cursor-pointer ${
                        darkSurface ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      &larr; Edit Details
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRequestSignupOtp()}
                      className="text-[#D97706] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Resend 6-Digit Code
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || signupOtp.length !== 6}
                    style={ctaPillStyle}
                    className="relative flex h-[54px] sm:h-[58px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-sm sm:text-base font-bold tracking-wide text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {loading
                        ? "Verifying & Activating..."
                        : "Verify Email & Complete Signup"}
                    </span>
                    <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                      <ArrowRight className="w-4 h-4 text-white stroke-[2.4]" />
                    </span>
                  </button>
                </div>
              ) : (
                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    style={ctaPillStyle}
                    className="relative flex h-[54px] sm:h-[58px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-sm sm:text-base font-bold tracking-wide text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {loading
                        ? "Sending Verification Code..."
                        : "Submit Partner Application"}
                    </span>
                    <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                      <ArrowRight className="w-4 h-4 text-white stroke-[2.4]" />
                    </span>
                  </button>
                </div>
              )}
            </form>
          )
        ) : (
          <form onSubmit={handleAuthSubmit} className="mt-6 w-full space-y-3.5">
            {/* Email / Username Pill */}
            <div
              style={inputPillStyle}
              className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
            >
              <User
                className={`w-5 h-5 shrink-0 stroke-[1.9] ${
                  darkSurface ? "text-neutral-400" : "text-neutral-500"
                }`}
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                  darkSurface
                    ? "text-white placeholder-neutral-400"
                    : "text-neutral-900 placeholder-neutral-500"
                }`}
              />
            </div>

            {/* Password Pill with Eye Toggle */}
            <div
              style={inputPillStyle}
              className="flex items-center gap-3.5 rounded-[22px] px-5 py-3.5 sm:py-4"
            >
              <Lock
                className={`w-5 h-5 shrink-0 stroke-[1.9] ${
                  darkSurface ? "text-neutral-400" : "text-neutral-500"
                }`}
              />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                  darkSurface
                    ? "text-white placeholder-neutral-400"
                    : "text-neutral-900 placeholder-neutral-500"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className={`shrink-0 transition cursor-pointer ${
                  darkSurface
                    ? "text-neutral-400 hover:text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {showPassword ? (
                  <Eye className="w-5 h-5 stroke-[1.9]" />
                ) : (
                  <EyeOff className="w-5 h-5 stroke-[1.9]" />
                )}
              </button>
            </div>

            {/* Remember Me Checkbox + Forgot Password Link */}
            <div className="flex items-center justify-between px-1 pt-1">
              <button
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className="inline-flex items-center gap-2.5 cursor-pointer"
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-md transition"
                  style={
                    rememberMe
                      ? {
                          background:
                            "linear-gradient(145deg, #4B5563 0%, #1F2937 100%)",
                          border: "1px solid rgba(255,255,255,0.25)",
                          boxShadow: "0 3px 8px rgba(0, 0, 0, 0.28)",
                        }
                      : {
                          background: darkSurface ? "#222429" : "#ECEEF2",
                          border: "1.5px solid #4B5563",
                        }
                  }
                >
                  {rememberMe && (
                    <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                  )}
                </span>
                <span
                  className={`text-xs sm:text-[13px] font-semibold ${
                    darkSurface ? "text-neutral-300" : "text-neutral-700"
                  }`}
                >
                  Remember Me
                </span>
              </button>

              <button
                type="button"
                onClick={handleForgotPassword}
                className={`text-xs sm:text-[13px] font-bold hover:underline cursor-pointer ${
                  darkSurface ? "text-neutral-300" : "text-neutral-700"
                }`}
              >
                Forgot Password?
              </button>
            </div>

            {/* 4. SCULPTED 3D DARK-GRAY PILL CTA BUTTON WITH RIGHT CIRCLE ARROW */}
            <div className="pt-1.5">
              <button
                type="submit"
                disabled={loading}
                style={ctaPillStyle}
                className="relative flex h-[54px] sm:h-[60px] w-full items-center justify-center rounded-full border border-neutral-500/40 px-6 text-base sm:text-[17px] font-bold tracking-wide text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <span>{loading ? "Signing In..." : "Login"}</span>
                <span className="absolute right-2.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/15 shadow-inner">
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-white stroke-[2.4]" />
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Seamless Login <-> Become a Partner + Referee Code Entry (Side by Side) */}
        <div
          className={`mt-6 w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-xs sm:text-[13px] font-semibold ${
            darkSurface ? "text-neutral-400" : "text-neutral-600"
          }`}
        >
          <div>
            {mode === "LOGIN" ? (
              <>
                New to the Partner Network?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("REGISTER")}
                  className={`font-extrabold underline underline-offset-4 cursor-pointer ${
                    darkSurface ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  Become a Partner
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("LOGIN")}
                  className={`font-extrabold underline underline-offset-4 cursor-pointer ${
                    darkSurface ? "text-neutral-200" : "text-neutral-800"
                  }`}
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {mode !== "REFEREE" && (
            <>
              <span className="hidden sm:inline opacity-40">|</span>
              <button
                type="button"
                onClick={() => switchMode("REFEREE")}
                className={`inline-flex items-center gap-1.5 font-extrabold underline underline-offset-4 cursor-pointer ${
                  darkSurface ? "text-amber-400" : "text-neutral-900"
                }`}
              >
                <span>Were you referred? Enter Referral Code</span>
              </button>
            </>
          )}
        </div>

        {/* 6. BOTTOM SPACED TAGLINE */}
        <div
          className={`mt-6 text-center text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] ${
            darkSurface ? "text-neutral-400" : "text-neutral-500"
          }`}
        >
          REFER &nbsp;&bull;&nbsp; COMPETE &nbsp;&bull;&nbsp; GROW TOGETHER
        </div>
      </div>
    </div>
  );
}
