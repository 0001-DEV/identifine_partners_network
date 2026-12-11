"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Copy,
  Check,
  Lock,
  Unlock,
  Landmark,
  Plus,
  CheckCircle2,
  X,
  Search,
  ArrowUpRight,
  Bell,
  Briefcase,
  DollarSign,
  Share2,
  FileText,
  Clock,
  Crown,
  Activity,
  Link2,
  Eye,
  Save,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";

const NIGERIAN_BANKS = [
  "GTBank (Guaranty Trust Bank)",
  "Access Bank",
  "Zenith Bank",
  "First Bank of Nigeria",
  "UBA (United Bank for Africa)",
  "OPay",
  "Moniepoint MFB",
  "PalmPay",
  "Kuda Bank",
  "Fidelity Bank",
  "FCMB (First City Monument Bank)",
  "Stanbic IBTC Bank",
  "Sterling Bank",
  "Union Bank of Nigeria",
  "Wema Bank / ALAT",
  "Polaris Bank",
  "Providus Bank",
  "Keystone Bank",
  "Ecobank Nigeria",
  "Jaiz Bank",
  "Globus Bank",
  "Parallex Bank",
  "PremiumTrust Bank",
  "SunTrust Bank",
  "Titan Trust Bank",
  "Unity Bank",
  "VFD Microfinance Bank",
  "Sparkle Microfinance Bank",
];

type PartnerTab = "OVERVIEW" | "SHARE_KIT" | "REFERRALS" | "PAYOUTS";

const SHARE_KIT_ITEMS = [
  {
    id: "gold-metal",
    title: "24K Gold & Metal NFC Cards",
    tag: "Luxury Business Cards",
    image: "/images/products/gold-mirror-metal.webp",
    message:
      "Upgrade your business card to a luxury laser-engraved 24K Gold / Metal Smart NFC Card from Xtreme Cardz — tap any phone to share your contact instantly!",
  },
  {
    id: "corporate-id",
    title: "Corporate Staff Smart IDs",
    tag: "Company & HR Rollouts",
    image: "/images/products/corporate-id-system.webp",
    message:
      "Equip your entire team with Xtreme Cardz & Identifine Corporate Smart ID Badges — digital staff profiles, access control & premium branding in one card.",
  },
  {
    id: "matte-black",
    title: "Matte Black Titanium Cards",
    tag: "Executive Edition",
    image: "/images/products/black-matte-metal.webp",
    message:
      "Stand out in every meeting with Xtreme Cardz Matte Black Titanium Smart Cards — durable, sleek, and zero paper reprints ever again.",
  },
];

const lightCard3D: React.CSSProperties = {
  background: "linear-gradient(155deg, #F9FAFC 0%, #E9ECF2 100%)",
  border: "1.5px solid rgba(75, 85, 99, 0.32)",
  boxShadow:
    "0 14px 28px -10px rgba(15, 23, 42, 0.14), -6px -6px 16px rgba(255, 255, 255, 0.92), inset 0 2px 3px rgba(255, 255, 255, 0.95)",
};

const modalCardStyle: React.CSSProperties = {
  background: "#F9FAFC",
  border: "1px solid rgba(75, 85, 99, 0.18)",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.14)",
};

export default function AffiliateDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  const handleSignOut = async () => {
    try {
      await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "LOGOUT" }),
      });
    } catch {}
    localStorage.removeItem("xtrem_user_id");
    localStorage.removeItem("xtrem_user_name");
    localStorage.removeItem("xtrem_user_role");
    localStorage.removeItem("xtrem_user_code");
    window.dispatchEvent(new Event("xtrem-auth-change"));
    router.replace("/login");
  };
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Sidebar & Search
  const [activeTab, setActiveTab] = useState<PartnerTab>("OVERVIEW");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modals
  const [showLeadModal, setShowLeadModal] = useState<boolean>(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState<boolean>(false);
  const [showBankModal, setShowBankModal] = useState<boolean>(false);
  const [isEditingBank, setIsEditingBank] = useState<boolean>(false);
  const [showWelcomeBankModal, setShowWelcomeBankModal] = useState<boolean>(false);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);

  // Form states — Submit a Business Lead
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Form states — Bank & Withdrawal
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [verifyingBank, setVerifyingBank] = useState(false);
  const [bankVerifyMsg, setBankVerifyMsg] = useState("");
  const [bankVerifyOk, setBankVerifyOk] = useState<boolean | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(20000);

  // Automatically verify 10-digit bank account as soon as bank & 10 digits are entered
  useEffect(() => {
    const isFormOpen = showBankModal && (!data?.user?.bankName || isEditingBank);
    const digits = accountNumber.replace(/\D/g, "");
    if (!isFormOpen || !bankName || digits.length !== 10) {
      setVerifyingBank(false);
      if (digits.length < 10) {
        setBankVerifyOk(null);
        setBankVerifyMsg("");
      }
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const verifyNow = async () => {
      setVerifyingBank(true);
      setBankVerifyOk(null);
      setBankVerifyMsg("Verifying bank account...");
      try {
        const res = await fetch("/api/verify-bank", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bankName, accountNumber: digits }),
          signal: controller.signal,
        });
        const json = await res.json();
        if (cancelled) return;
        if (res.ok && json.verified) {
          setBankVerifyOk(true);
          if (json.accountName) {
            setAccountName(json.accountName);
            setBankVerifyMsg(`Verified: ${json.accountName}`);
          } else {
            setBankVerifyMsg(json.message || "Valid 10-digit NUBAN format verified.");
          }
        } else {
          setBankVerifyOk(false);
          setBankVerifyMsg(json.error || "Could not verify account number.");
        }
      } catch (err: any) {
        if (cancelled || err?.name === "AbortError") return;
        setBankVerifyOk(false);
        setBankVerifyMsg("Network error verifying bank account.");
      } finally {
        if (!cancelled) setVerifyingBank(false);
      }
    };

    verifyNow();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [showBankModal, isEditingBank, bankName, accountNumber, data?.user?.bankName]);

  const loadDashboard = async () => {
    const activeId =
      typeof window !== "undefined"
        ? localStorage.getItem("xtrem_user_id")
        : null;
    if (!activeId) return;

    try {
      const res = await fetch(`/api/platform?userId=${activeId}`);
      if (res.status === 401 || res.status === 403 || res.status === 404) {
        localStorage.removeItem("xtrem_user_id");
        localStorage.removeItem("xtrem_user_name");
        localStorage.removeItem("xtrem_user_role");
        localStorage.removeItem("xtrem_user_code");
        window.dispatchEvent(new Event("xtrem-auth-change"));
        router.replace("/portal?tab=login");
        return;
      }
      const json = await res.json();
      if (res.ok && json.user) {
        setData(json);
        setBankName(json.user.bankName || "");
        setAccountNumber(json.user.accountNumber || "");
        setAccountName(json.user.accountName || json.user.name.toUpperCase());
        setWithdrawAmount(
          Math.max(
            json.settings.minWithdrawalAmount,
            json.summary.availableBalance,
          ),
        );
        if (typeof window !== "undefined") {
          const seenKey = `xtrem_welcome_bank_${activeId}`;
          const isNewWelcome = window.location.search.includes("welcome=1");
          if ((!json.user.bankName || isNewWelcome) && localStorage.getItem(seenKey) !== "1") {
            setShowWelcomeBankModal(true);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const syncTheme = () => {
      if (typeof window !== "undefined") {
        setIsDarkTheme(localStorage.getItem("theme") === "dark");
      }
    };
    syncTheme();
    window.addEventListener("xtrem-auth-change", loadDashboard);
    window.addEventListener("theme-change", syncTheme);
    return () => {
      window.removeEventListener("xtrem-auth-change", loadDashboard);
      window.removeEventListener("theme-change", syncTheme);
    };
  }, []);

  const toggleDashboardTheme = () => {
    const nextDark = !isDarkTheme;
    setIsDarkTheme(nextDark);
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

  const dismissWelcomeBankModal = (openBankForm = false) => {
    if (typeof window !== "undefined" && data?.user?.id) {
      localStorage.setItem(`xtrem_welcome_bank_${data.user.id}`, "1");
    }
    setShowWelcomeBankModal(false);
    if (openBankForm) {
      setShowBankModal(true);
    }
  };

  const filteredReferrals = useMemo(() => {
    const list = data?.referrals || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (r: any) =>
        r.businessName?.toLowerCase().includes(q) ||
        r.contactName?.toLowerCase().includes(q) ||
        r.invoiceNumber?.toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  const filteredWithdrawals = useMemo(() => {
    const list = data?.withdrawals || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (w: any) =>
        w.bankName?.toLowerCase().includes(q) ||
        w.accountNumber?.toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  if (loading || !data) {
    return (
      <div className="flex h-72 items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-neutral-800 border-t-transparent" />
      </div>
    );
  }

  const { user, summary, referrals, withdrawals, settings } = data;
  const currency = settings.currencySymbol || "₦";
  const referralCode = user.referralCode.toUpperCase();
  const referralUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/r/${user.referralCode}`
      : `/r/${user.referralCode}`;

  const copyReferralCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyReferralUrl = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const shareOnWhatsApp = () => {
    const text = `Hello! Use my official Identifine & Xtreme Cardz partner link (${referralUrl}) or referral code *${referralCode}* to order custom luxury smart NFC cards and corporate identity systems.`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_REFERRAL",
          affiliateId: user.id,
          affiliateCode: user.referralCode,
          businessName,
          contactName,
          contactPhone,
          contactEmail,
          source: "DASHBOARD_LEAD",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Could not add referral.");
        setSubmitting(false);
        return;
      }
      setBusinessName("");
      setContactName("");
      setContactPhone("");
      setContactEmail("");
      setShowLeadModal(false);
      setFormSuccess(`Referral "${json.referral.businessName}" added.`);
      setTimeout(() => setFormSuccess(""), 3500);
      loadDashboard();
    } catch {
      setFormError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_BANK_DETAILS",
          userId: user.id,
          bankName,
          accountNumber,
          accountName,
        }),
      });
      if (res.ok) {
        setShowBankModal(false);
        setFormSuccess("Bank account saved.");
        setTimeout(() => setFormSuccess(""), 3500);
        loadDashboard();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_WITHDRAWAL",
          userId: user.id,
          amount: withdrawAmount,
          bankName,
          accountNumber,
          accountName,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Withdrawal failed.");
        setSubmitting(false);
        return;
      }
      setShowWithdrawModal(false);
      setFormSuccess(
        `Withdrawal of ${currency}${Number(
          withdrawAmount,
        ).toLocaleString()} requested! Your bank account will be credited within 24 hours.`,
      );
      setTimeout(() => setFormSuccess(""), 6000);
      loadDashboard();
    } catch {
      setFormError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const unlockPct = Math.min(
    100,
    Math.max(0, summary.thresholdProgressPercent || 0),
  );
  const paidCount = referrals.filter(
    (r: any) => r.status === "PAID_CUSTOMER",
  ).length;
  const totalEarned =
    summary.totalEarned ??
    referrals.reduce(
      (acc: number, r: any) => acc + (r.earnedCommission || 0),
      0,
    );
  const pendingCommission =
    summary.pendingCommission ??
    referrals
      .filter((r: any) => r.status !== "PAID_CUSTOMER")
      .reduce((acc: number, r: any) => acc + (r.expectedCommission || 0), 0);
  const totalWithdrawn =
    summary.totalWithdrawn ??
    withdrawals
      .filter((w: any) => w.status === "APPROVED_PAID")
      .reduce((acc: number, w: any) => acc + (w.amount || 0), 0);

  const firstName = (user.name || "Partner").split(" ")[0];

  const sidebarNav: Array<{
    id: PartnerTab;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: "OVERVIEW",
      label: "Home",
      shortLabel: "Home",
      icon: LayoutDashboard,
    },
    {
      id: "REFERRALS",
      label: "My Customers",
      shortLabel: "Clients",
      icon: Briefcase,
      badge: referrals.length > 0 ? referrals.length : undefined,
    },
    {
      id: "PAYOUTS",
      label: "My Payouts",
      shortLabel: "Payouts",
      icon: Landmark,
      badge: withdrawals.length > 0 ? withdrawals.length : undefined,
    },
  ];

  const sectionHeading =
    activeTab === "OVERVIEW"
      ? "My Partner Home"
      : activeTab === "SHARE_KIT"
        ? "Pictures & Messages to Share"
        : activeTab === "REFERRALS"
          ? "My Customers"
          : "My Payouts";

  return (
    <div className="space-y-4">
      {formSuccess && (
        <div
          style={lightCard3D}
          className="flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-neutral-900"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span className="truncate sm:whitespace-normal">{formSuccess}</span>
          </div>
          <button
            onClick={() => setFormSuccess("")}
            aria-label="Dismiss notification"
            className="btn-3d-obsidian flex h-7 w-7 shrink-0 items-center justify-center rounded-full cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* =====================================================================
          OUTER SCULPTED 3D LIGHT-GRAY CONSOLE FRAME (DARK SIDEBAR + LIGHT-GRAY STAGE)
         ===================================================================== */}
      <div
        className="w-full max-w-full overflow-x-clip rounded-[22px] sm:rounded-[38px] p-2.5 sm:p-5"
        style={{
          background:
            "linear-gradient(145deg, #F2F4F8 0%, #E5E8EF 52%, #DADEE7 100%)",
          border: "1.5px solid rgba(75, 85, 99, 0.28)",
          boxShadow:
            "0 28px 70px -18px rgba(15, 23, 42, 0.18), inset 0 2px 4px rgba(255, 255, 255, 0.95)",
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* =================================================================
              DESKTOP SCULPTED 3D DARK PILL SIDEBAR (KEPT DARK AS REQUESTED)
             ================================================================= */}
          <aside
            className="hidden lg:flex lg:col-span-3 rounded-[32px] p-5 flex-col justify-between gap-6 text-white"
            style={{
              background: "linear-gradient(180deg, #161922 0%, #101219 100%)",
              border: "1.5px solid rgba(255, 255, 255, 0.12)",
              boxShadow:
                "12px 18px 38px rgba(15, 23, 42, 0.32), inset 0 2px 3px rgba(255, 255, 255, 0.10)",
            }}
          >
            <div className="space-y-6">
              {/* 1. Circular 3D Beveled Avatar Medallion + Greeting */}
              <div className="flex flex-col items-center gap-3 pt-1 text-center">
                <div
                  className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-1.5"
                  style={{
                    background:
                      "linear-gradient(145deg, #2A2E39 0%, #14161D 100%)",
                    border: "2px solid rgba(255, 255, 255, 0.14)",
                    boxShadow:
                      "0 14px 28px rgba(0, 0, 0, 0.65), inset 0 2px 4px rgba(255, 255, 255, 0.12)",
                  }}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-[#232732] to-[#12141A] border border-white/10">
                    <span className="font-extrabold text-2xl tracking-wider text-white select-none">
                      {(user.name || "P")
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part: string) => part[0]?.toUpperCase() || "")
                        .join("")}
                    </span>
                  </div>
                  <span
                    title="Active Partner"
                    className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-[#14161D] bg-emerald-400"
                  />
                </div>

                <div>
                  <div className="text-lg font-extrabold tracking-tight text-white">
                    Hi, {firstName}!
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] font-bold text-neutral-300">
                    <span>{referralCode}</span>
                  </div>
                </div>
              </div>

              {/* 2. Vertical 3D Icon Menu */}
              <nav className="flex flex-col gap-2">
                {sidebarNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-2xl px-3 py-2.5 text-[13px] cursor-pointer ${
                        active
                          ? "btn-3d-pearl font-extrabold"
                          : "btn-3d-obsidian font-semibold opacity-90 hover:opacity-100"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                            active ? "icon-3d-orb-light" : "icon-3d-orb-dark"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 stroke-[2.3]" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? "bg-neutral-900/15 text-neutral-900"
                              : "bg-white/10 text-neutral-200"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setIsEditingBank(!user.bankName);
                    setShowBankModal(true);
                  }}
                  className="btn-3d-obsidian w-full flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-[13px] font-semibold opacity-90 hover:opacity-100 cursor-pointer"
                >
                  <span className="icon-3d-orb-dark flex h-7 w-7 shrink-0 items-center justify-center rounded-xl">
                    <Landmark className="w-3.5 h-3.5 stroke-[2.3]" />
                  </span>
                  <span className="truncate">Bank Account</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn-3d-obsidian w-full flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-[13px] font-semibold opacity-90 hover:opacity-100 cursor-pointer"
                >
                  <span className="icon-3d-orb-dark flex h-7 w-7 shrink-0 items-center justify-center rounded-xl">
                    <LogOut className="w-3.5 h-3.5 stroke-[2.3]" />
                  </span>
                  <span className="truncate">Sign Out</span>
                </button>
              </nav>
            </div>

            {/* 2B. Partner Code & Copy Code Card (Right above Share & Earn) */}
            <div
              className="rounded-[22px] p-3.5 space-y-2"
              style={{
                background: "linear-gradient(160deg, #1E222D 0%, #13161E 100%)",
                border: "1.5px solid rgba(255, 255, 255, 0.10)",
                boxShadow:
                  "inset 0 2px 6px rgba(0, 0, 0, 0.55), 0 8px 20px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                Your Partner Code
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-black tracking-wider text-white truncate">
                  {referralCode}
                </span>
                <button
                  type="button"
                  onClick={copyReferralCode}
                  className="btn-3d-pearl shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedCode ? "Copied" : "Copy Code"}</span>
                </button>
              </div>
            </div>

            {/* 3. Bottom Sculpted 3D Inset Card (Share Referral Link) */}
            <div
              className="rounded-[24px] p-4 text-center space-y-2.5"
              style={{
                background: "linear-gradient(160deg, #1E222D 0%, #13161E 100%)",
                border: "1.5px solid rgba(255, 255, 255, 0.10)",
                boxShadow:
                  "inset 0 2px 6px rgba(0, 0, 0, 0.55), 0 8px 20px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div className="icon-3d-orb-light mx-auto flex h-11 w-11 items-center justify-center rounded-2xl">
                <Crown className="w-5 h-5" />
              </div>

              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-white">
                  Share &amp; Earn
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug">
                  Invite companies with{" "}
                  <strong className="font-mono text-white">
                    {referralCode}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={shareOnWhatsApp}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2 rounded-full pl-2 pr-3.5 py-2 text-[11px] font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                  <Share2 className="w-3 h-3" />
                </span>
                <span>Share Link</span>
              </button>
            </div>

            {/* Bottom Sidebar Light / Dark Mode Toggle (Shifted to where Sign Out was) */}
            <div className="pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={toggleDashboardTheme}
                className="btn-3d-obsidian w-full flex items-center justify-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-xl">
                  {isDarkTheme ? (
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-neutral-200" />
                  )}
                </span>
                <span>{isDarkTheme ? "Light Mode" : "Dark Mode"}</span>
              </button>
            </div>
          </aside>

          {/* =================================================================
              RIGHT MAIN STAGE (lg:col-span-9) — LIGHT-GRAY SCULPTED WORKSPACE
             ================================================================= */}
          <div className="lg:col-span-9 flex flex-col gap-4 sm:gap-5 min-w-0 text-neutral-900">
            {/* MOBILE COMPACT PROFILE STRIP (lg:hidden) */}
            <div className="flex lg:hidden items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="icon-3d-orb-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60">
                  <span className="font-extrabold text-xs tracking-wider text-white select-none">
                    {(user.name || "P")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part: string) => part[0]?.toUpperCase() || "")
                      .join("")}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-neutral-900 truncate">
                    Hi, {firstName}!
                  </div>
                  <div className="font-mono text-[10px] font-semibold text-neutral-600 truncate">
                    ID: {referralCode}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={copyReferralCode}
                  title="Copy Your Partner Code"
                  className="btn-3d-pearl inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-extrabold cursor-pointer"
                >
                  <span className="font-mono">{referralCode}</span>
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedCode ? "Copied" : "Copy"}</span>
                </button>
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  title="Share Partner Link"
                  className="btn-3d-obsidian flex h-10 w-10 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TOP STAGE HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-neutral-900">
                {sectionHeading}
              </h1>

              <div className="flex items-center gap-2.5">
                <div
                  className="relative flex-1 sm:w-60 rounded-full"
                  style={{
                    background:
                      "linear-gradient(145deg, #D9DDE6 0%, #EEF0F5 100%)",
                    border: "1px solid rgba(255, 255, 255, 0.85)",
                    boxShadow: "inset 0 2px 5px rgba(15, 23, 42, 0.12)",
                  }}
                >
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search referrals..."
                    className="w-full rounded-full bg-transparent pl-9 pr-4 py-2 text-xs font-medium text-neutral-900 placeholder-neutral-500 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("REFERRALS")}
                  title="Referrals"
                  className="hidden lg:flex btn-3d-obsidian relative h-10 w-10 shrink-0 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {referrals.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D3A22A] px-1 font-mono text-[9px] font-black text-black">
                      {referrals.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* ===============================================================
                OVERVIEW TAB
               =============================================================== */}
            {activeTab === "OVERVIEW" && (
              <div className="space-y-4 sm:space-y-5">
                {/* Money Earned KPI Button */}
                <div className="grid grid-cols-1 sm:max-w-xs gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("REFERRALS")}
                    className="btn-3d-pearl text-left rounded-2xl px-3.5 py-2.5 flex items-center gap-3 min-w-0 cursor-pointer"
                  >
                    <div className="icon-3d-orb-dark flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                      <DollarSign className="w-4 h-4 stroke-[2.3]" />
                    </div>

                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-neutral-500 truncate leading-tight">
                        Money Earned
                      </div>
                      <div className="font-mono text-sm sm:text-base font-black text-neutral-900 truncate leading-tight mt-0.5">
                        {currency}
                        {totalEarned.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-semibold text-neutral-600 truncate leading-tight">
                        {paidCount} paid
                      </div>
                    </div>
                  </button>
                </div>

                {/* Recent Referrals */}
                <div className="grid grid-cols-1 gap-4 sm:gap-5">
                  <div
                    style={lightCard3D}
                    className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-neutral-900">
                        Recent Referrals
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("REFERRALS")}
                        className="btn-3d-obsidian inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-[11px] font-extrabold cursor-pointer"
                      >
                        <span className="icon-3d-orb-dark flex h-5 w-5 items-center justify-center rounded-full">
                          <Eye className="w-3 h-3" />
                        </span>
                        <span>See All</span>
                      </button>
                    </div>

                    {filteredReferrals.length === 0 ? (
                      <p className="py-8 text-center text-xs text-neutral-500">
                        No referrals yet. Share your link or tap Add to get
                        started.
                      </p>
                    ) : (
                      <div className="divide-y divide-neutral-500/45">
                        {filteredReferrals.slice(0, 4).map((ref: any) => {
                          const isPaid = ref.status === "PAID_CUSTOMER";
                          const tierCat =
                            ref.productCategory ||
                            ref.invoiceItems?.[0]?.productCategory;
                          const tierLabel =
                            tierCat === "STANDARD"
                              ? "Standard"
                              : tierCat === "PREMIUM"
                              ? "Premium"
                              : tierCat === "HIGH_MARGIN"
                              ? "Luxury"
                              : tierCat === "CUSTOM"
                              ? "Custom"
                              : null;
                          const tierBadgeClass =
                            tierCat === "HIGH_MARGIN"
                              ? "bg-purple-600 text-white"
                              : tierCat === "PREMIUM"
                              ? "bg-[#D3A22A] text-black"
                              : tierCat === "CUSTOM"
                              ? "bg-blue-600 text-white"
                              : "bg-neutral-200 text-neutral-900";
                          return (
                            <div
                              key={ref.id}
                              className="py-3 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                                    {ref.businessName}
                                  </span>
                                  {tierLabel && (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${tierBadgeClass}`}
                                    >
                                      {tierLabel}
                                      {ref.appliedCommissionRate
                                        ? ` • ${ref.appliedCommissionRate}%`
                                        : ""}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-neutral-600 flex flex-wrap items-center gap-2 mt-0.5">
                                  <span>
                                    {ref.invoiceTotal > 0
                                      ? `Billed ${currency}${ref.invoiceTotal.toLocaleString()}`
                                      : "Pending quote"}
                                  </span>
                                  {ref.invoiceNumber && (
                                    <Link
                                      href={`/invoice/${ref.invoiceNumber}`}
                                      className="inline-flex items-center gap-0.5 font-mono font-bold text-neutral-900 underline"
                                    >
                                      <span>Invoice</span>
                                      <ArrowUpRight className="w-3 h-3" />
                                    </Link>
                                  )}
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                {isPaid ? (
                                  <span className="font-mono text-xs sm:text-sm font-black text-emerald-700">
                                    +{currency}
                                    {ref.earnedCommission.toLocaleString()}
                                  </span>
                                ) : ref.expectedCommission > 0 ? (
                                  <span className="font-mono text-xs sm:text-sm font-bold text-neutral-900">
                                    {currency}
                                    {ref.expectedCommission.toLocaleString()}
                                  </span>
                                ) : (
                                  <span className="rounded-full border border-neutral-300 bg-white/70 px-2.5 py-1 font-mono text-[10px] font-semibold text-neutral-600">
                                    Pending
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                MY REFERRALS TAB
               =============================================================== */}
            {activeTab === "REFERRALS" && (
              <div
                style={lightCard3D}
                className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 divide-y divide-neutral-500/45"
              >
                {filteredReferrals.length === 0 ? (
                  <p className="py-12 text-center text-xs text-neutral-500">
                    No referrals found.
                  </p>
                ) : (
                  filteredReferrals.map((ref: any) => {
                    const isPaid = ref.status === "PAID_CUSTOMER";
                    const tierCat =
                      ref.productCategory ||
                      ref.invoiceItems?.[0]?.productCategory;
                    const tierLabel =
                      tierCat === "STANDARD"
                        ? "Standard"
                        : tierCat === "PREMIUM"
                        ? "Premium"
                        : tierCat === "HIGH_MARGIN"
                        ? "Luxury"
                        : tierCat === "CUSTOM"
                        ? "Custom"
                        : null;
                    const tierBadgeClass =
                      tierCat === "HIGH_MARGIN"
                        ? "bg-purple-600 text-white"
                        : tierCat === "PREMIUM"
                        ? "bg-[#D3A22A] text-black"
                        : tierCat === "CUSTOM"
                        ? "bg-blue-600 text-white"
                        : "bg-neutral-200 text-neutral-900";
                    return (
                      <div
                        key={ref.id}
                        className="py-4 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-neutral-900 truncate">
                              {ref.businessName}
                            </span>
                            {tierLabel && (
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${tierBadgeClass}`}
                              >
                                {tierLabel}
                                {ref.appliedCommissionRate
                                  ? ` • ${ref.appliedCommissionRate}%`
                                  : ""}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-neutral-600 mt-1 flex flex-wrap items-center gap-2">
                            <span>
                              {ref.invoiceTotal > 0
                                ? `Billed: ${currency}${ref.invoiceTotal.toLocaleString()}`
                                : "Referral Registered"}
                            </span>
                            {ref.invoiceNumber && (
                              <Link
                                href={`/invoice/${ref.invoiceNumber}`}
                                className="btn-3d-obsidian inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-0.5 font-mono text-[11px] font-extrabold"
                              >
                                <span className="icon-3d-orb-dark flex h-4 w-4 items-center justify-center rounded-full">
                                  <ArrowUpRight className="w-2.5 h-2.5" />
                                </span>
                                <span>Invoice</span>
                              </Link>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          {isPaid ? (
                            <div>
                              <div className="font-mono text-sm font-black text-emerald-700">
                                +{currency}
                                {ref.earnedCommission.toLocaleString()}
                              </div>
                              <span className="text-[10px] font-mono uppercase font-bold text-neutral-500">
                                Paid
                              </span>
                            </div>
                          ) : ref.expectedCommission > 0 ? (
                            <div>
                              <div className="font-mono text-sm font-bold text-neutral-900">
                                {currency}
                                {ref.expectedCommission.toLocaleString()}
                              </div>
                              <span className="text-[10px] font-mono uppercase font-semibold text-neutral-500">
                                Invoice Sent
                              </span>
                            </div>
                          ) : (
                            <span className="rounded-full border border-neutral-300 bg-white/70 px-2.5 py-1 font-mono text-[10px] font-semibold text-neutral-600">
                              Pending Quote
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* ===============================================================
                PAYOUTS TAB
               =============================================================== */}
            {activeTab === "PAYOUTS" && (
              <div className="space-y-4">
                {/* Payout Balance & Request Withdrawal Header */}
                <div
                  style={lightCard3D}
                  className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                      Available Balance
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-black text-neutral-900 mt-0.5">
                      {currency}
                      {summary.availableBalance.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-neutral-600 mt-0.5">
                      Minimum withdrawal: {currency}
                      {summary.minThreshold.toLocaleString()}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      if (summary.canWithdraw) {
                        setShowWithdrawModal(true);
                      }
                    }}
                    disabled={!summary.canWithdraw}
                    className={`btn-3d-obsidian w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 rounded-full pl-2 pr-5 py-2.5 text-xs font-extrabold ${
                      summary.canWithdraw
                        ? "cursor-pointer"
                        : "opacity-75 cursor-not-allowed"
                    }`}
                  >
                    {summary.canWithdraw ? (
                      <>
                        <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                          <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                        </span>
                        <span>Request Withdrawal</span>
                      </>
                    ) : (
                      <>
                        <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                        <span>
                          Need {currency}
                          {summary.amountRemainingToUnlock.toLocaleString()} more
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* Withdrawal History */}
                <div
                  style={lightCard3D}
                  className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 space-y-4"
                >
                {filteredWithdrawals.length === 0 ? (
                  <p className="py-12 text-center text-xs text-neutral-500">
                    No withdrawal history yet. Approved payouts settle within 24
                    hours.
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-500/45">
                    {filteredWithdrawals.map((w: any) => (
                      <div
                        key={w.id}
                        className="py-3.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-neutral-900 truncate">
                            {w.bankName} • {w.accountNumber}
                          </div>
                          <div className="text-neutral-500 font-mono mt-0.5">
                            {new Date(w.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-sm font-black text-neutral-900">
                            {currency}
                            {w.amount.toLocaleString()}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-600 flex items-center justify-end gap-1 mt-0.5">
                            {w.status === "APPROVED_PAID" ? (
                              <span className="font-bold text-emerald-700">
                                ✓ Paid to Bank
                              </span>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" />
                                <span>Processing (3hrs)</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                </div>
              </div>
            )}

            {/* ===============================================================
                1-TAP SHARE KIT TAB (PICTURES & READY-MADE WHATSAPP MESSAGES)
               =============================================================== */}
            {activeTab === "SHARE_KIT" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SHARE_KIT_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    style={lightCard3D}
                    className="rounded-[24px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-44 w-full bg-neutral-900 overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/images/partners/black-corporate-executives.webp";
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-1.5">
                        <span className="inline-block rounded-full bg-neutral-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                          {item.tag}
                        </span>
                        <h3 className="text-sm font-extrabold text-neutral-900">
                          {item.title}
                        </h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {item.message}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={() => {
                          const msg = `${item.message}\n\nOrder via my official Xtreme Cardz partner link (${referralUrl}) or mention my code *${referralCode}*.`;
                          window.open(
                            `https://wa.me/?text=${encodeURIComponent(msg)}`,
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }}
                        className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs font-extrabold cursor-pointer"
                      >
                        <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                          <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                        </span>
                        <span>Send on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          NATIVE MOBILE 3D BOTTOM NAVIGATION DOCK (MATCHING DARK SIDEBAR)
         ===================================================================== */}
      <nav
        aria-label="Partner mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-[#141720]/95 backdrop-blur-xl px-2 pt-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(0,0,0,0.45)]"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1.5">
          {sidebarNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 px-1 transition cursor-pointer ${
                  active ? "btn-3d-pearl" : "text-neutral-300 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    active ? "text-neutral-900 stroke-[2.4]" : "stroke-[2]"
                  }`}
                />
                <span
                  className={`text-[9px] leading-none tracking-tight truncate max-w-full ${
                    active ? "font-extrabold text-neutral-900" : "font-semibold"
                  }`}
                >
                  {item.shortLabel}
                </span>
                {item.badge !== undefined && item.badge > 0 && !active && (
                  <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setIsEditingBank(!user.bankName);
              setShowBankModal(true);
            }}
            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 px-1 text-neutral-300 hover:text-white transition cursor-pointer"
          >
            <Landmark className="w-4 h-4 stroke-[2]" />
            <span className="text-[9px] font-semibold leading-none tracking-tight truncate">
              Bank
            </span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 px-1 text-neutral-300 hover:text-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 stroke-[2]" />
            <span className="text-[9px] font-semibold leading-none tracking-tight truncate">
              Sign Out
            </span>
          </button>
        </div>
      </nav>

      {/* MODAL 1: ADD A CLIENT */}
      {showLeadModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <div
            style={lightCard3D}
            className="w-full sm:max-w-md rounded-t-[30px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[92dvh] overflow-y-auto text-neutral-900"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-neutral-900">
                Add a Referred Business
              </h3>
              <button
                onClick={() => setShowLeadModal(false)}
                aria-label="Close modal"
                className="btn-3d-obsidian flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateLead} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Business Name *"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Contact Person Name *"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Client WhatsApp Phone Number *"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              <input
                type="email"
                placeholder="Client Email (Optional)"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                  <Save className="w-3.5 h-3.5" />
                </span>
                <span>{submitting ? "Saving..." : "Save Referral"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: WITHDRAW */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <div
            style={lightCard3D}
            className="w-full sm:max-w-md rounded-t-[30px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[92dvh] overflow-y-auto text-neutral-900"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-neutral-900">
                Withdraw to Bank
              </h3>
              <button
                onClick={() => setShowWithdrawModal(false)}
                aria-label="Close modal"
                className="btn-3d-obsidian flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleRequestWithdrawal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1">
                  Amount ({currency})
                </label>
                <input
                  type="number"
                  required
                  min={summary.minThreshold}
                  max={summary.availableBalance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-lg font-mono font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                />
              </div>
              <select
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none"
              >
                <option value="" disabled>
                  Select Your Bank *
                </option>
                {NIGERIAN_BANKS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                maxLength={10}
                placeholder="Account Number"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-mono font-bold text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Account Name"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-mono font-bold text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
              />

              <div className="rounded-xl border border-neutral-300 bg-white/80 px-3.5 py-2.5 text-[11px] text-neutral-600 text-center">
                ⚡ Your nominated bank account will be credited{" "}
                <strong className="text-neutral-900">
                  within 24 hours
                </strong>{" "}
                of submitting your withdrawal request.
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                  <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                </span>
                <span>
                  {submitting
                    ? "Processing..."
                    : `Withdraw ${currency}${Number(
                        withdrawAmount,
                      ).toLocaleString()}`}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: BANK DETAILS */}
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
          <div
            style={modalCardStyle}
            className="w-full sm:max-w-md rounded-t-[30px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] max-h-[92dvh] overflow-y-auto text-neutral-900"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-neutral-900">
                Your Bank Account
              </h3>
              <button
                onClick={() => setShowBankModal(false)}
                aria-label="Close modal"
                className="btn-3d-obsidian flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {user.bankName && !isEditingBank ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-neutral-300/80 bg-white/80 p-4 space-y-2.5 text-left">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Bank Name
                    </div>
                    <div className="text-sm font-extrabold text-neutral-900 mt-0.5">
                      {user.bankName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Account Number
                    </div>
                    <div className="font-mono text-base font-black text-neutral-900 mt-0.5">
                      {user.accountNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      Account Name
                    </div>
                    <div className="text-sm font-bold text-neutral-900 mt-0.5">
                      {user.accountName}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingBank(true)}
                  className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer"
                >
                  <Landmark className="w-4 h-4" />
                  <span>Edit Bank Details</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  await handleSaveBankDetails(e);
                  setIsEditingBank(false);
                }}
                className="space-y-3.5"
              >
                <select
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none"
                >
                  <option value="" disabled>
                    Select Your Bank *
                  </option>
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="10-Digit Account Number"
                    value={accountNumber}
                    onChange={(e) => {
                      setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                    }}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-mono font-bold text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                  />
                </div>
                {bankVerifyMsg && (
                  <div
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      verifyingBank
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : bankVerifyOk
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {bankVerifyMsg}
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="Account Name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-mono font-bold text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                />
                <div className="flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={submitting || verifyingBank || bankVerifyOk === false}
                    className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                      <Save className="w-3.5 h-3.5" />
                    </span>
                    <span>Save Bank Account</span>
                  </button>
                  {user.bankName && (
                    <button
                      type="button"
                      onClick={() => setIsEditingBank(false)}
                      className="btn-3d-pearl w-full rounded-full py-2.5 px-5 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          ONE-TIME WELCOME MODAL: PROMPT NEW PARTNER TO ADD BANK DETAILS
         ===================================================================== */}
      {showWelcomeBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            style={modalCardStyle}
            className="w-full max-w-md rounded-[28px] p-6 sm:p-7 space-y-5 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-[#D97706]">
              <Landmark className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900">
                Welcome to Your Partner Dashboard
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                Please add your <strong>Bank Account details</strong> now so your
                commercial rewards can be paid smoothly to your bank once earned.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => dismissWelcomeBankModal(true)}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2 rounded-full py-3 px-5 text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Landmark className="w-4 h-4" />
                <span>Add Bank Details Now</span>
              </button>
              <button
                type="button"
                onClick={() => dismissWelcomeBankModal(false)}
                className="btn-3d-pearl w-full rounded-full py-2.5 px-5 text-xs font-bold cursor-pointer"
              >
                I&apos;ll Do This Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
