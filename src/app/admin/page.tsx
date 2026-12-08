"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CheckCircle2,
  Landmark,
  Users,
  Settings,
  Copy,
  Check,
  ArrowUpRight,
  X,
  CreditCard,
  Search,
  DollarSign,
  Briefcase,
  Clock,
  Activity,
  Bell,
  Crown,
  ShieldCheck,
  Ban,
  Save,
  Eye,
  LogOut,
  Plus,
  Trash2,
  ChevronDown,
} from "lucide-react";

const INVOICE_PRODUCT_CATALOG: Array<{
  name: string;
  category: "STANDARD" | "PREMIUM";
  rate: number;
}> = [
  { name: "Duplex Card Lite", category: "PREMIUM", rate: 7 },
  { name: "Business Card with QR Code", category: "STANDARD", rate: 5 },
  { name: "Smart Business Card (NFC + QR Code)", category: "PREMIUM", rate: 7 },
  { name: "Duplex Card (NFC + QR Code)", category: "PREMIUM", rate: 7 },
  { name: "De-Titan Card (NFC + QR Code)", category: "PREMIUM", rate: 7 },
  { name: "Plastic ID Card", category: "STANDARD", rate: 5 },
  { name: "Plastic Business Card", category: "PREMIUM", rate: 7 },
  { name: "Card Holder / Lanyard", category: "STANDARD", rate: 5 },
  {
    name: "Generic / Swift Pack Metal ID Cards / Membership Cards",
    category: "STANDARD",
    rate: 5,
  },
  {
    name: "Customized Metal ID Cards / Membership Cards",
    category: "STANDARD",
    rate: 5,
  },
  { name: "Brand Identity System", category: "PREMIUM", rate: 7 },
];

type AdminSection =
  | "OVERVIEW"
  | "FINANCIALS"
  | "REFERRALS"
  | "WITHDRAWALS"
  | "AFFILIATES"
  | "APPLICATIONS"
  | "SETTINGS";

const lightCard3D: React.CSSProperties = {
  background: "linear-gradient(155deg, #F9FAFC 0%, #E9ECF2 100%)",
  border: "1.5px solid rgba(75, 85, 99, 0.32)",
  boxShadow:
    "0 14px 28px -10px rgba(15, 23, 42, 0.14), -6px -6px 16px rgba(255, 255, 255, 0.92), inset 0 2px 3px rgba(255, 255, 255, 0.95)",
};

export default function AdminPortalPage() {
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
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminSection>("OVERVIEW");
  const [searchQuery, setSearchQuery] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [adminName, setAdminName] = useState("Admin");

  // Invoice Generator Modal State (supports multiple materials with individual commission tiers)
  const [invoiceTarget, setInvoiceTarget] = useState<any>(null);
  const [openProductMenuIdx, setOpenProductMenuIdx] = useState<number | null>(null);
  const [invoiceLineItems, setInvoiceLineItems] = useState<
    Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      productCategory: "STANDARD" | "PREMIUM" | "HIGH_MARGIN" | "CUSTOM";
      commissionRate: number;
    }>
  >([
    {
      description: "",
      quantity: 1,
      unitPrice: 250000,
      productCategory: "PREMIUM",
      commissionRate: 7,
    },
  ]);
  const [invoiceNotes, setInvoiceNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Payment Confirmation Modal State
  const [paymentTarget, setPaymentTarget] = useState<any>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payReference, setPayReference] = useState("");
  const [payMethod] = useState(
    "Bank Transfer (Confirmed via WhatsApp Receipt)"
  );

  // Settings State
  const [commissionRate, setCommissionRate] = useState<number>(7.5);
  const [minThreshold, setMinThreshold] = useState<number>(25000);
  const [currencySymbol, setCurrencySymbol] = useState<string>("₦");
  const [companyWhatsapp, setCompanyWhatsapp] = useState<string>("");
  const [requirePartnerApproval, setRequirePartnerApproval] = useState<boolean>(false);

  const loadAdminData = async () => {
    try {
      const res = await fetch("/api/platform");
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("xtrem_user_id");
        localStorage.removeItem("xtrem_user_name");
        localStorage.removeItem("xtrem_user_role");
        localStorage.removeItem("xtrem_user_code");
        window.dispatchEvent(new Event("xtrem-auth-change"));
        router.replace("/portal?tab=login");
        return;
      }
      const json = await res.json();
      setData(json);
      if (json.settings) {
        setCommissionRate(json.settings.defaultCommissionRate);
        setMinThreshold(json.settings.minWithdrawalAmount);
        setCurrencySymbol(json.settings.currencySymbol);
        setCompanyWhatsapp(json.settings.companyWhatsapp);
        setRequirePartnerApproval(Boolean(json.settings.requirePartnerApproval));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedName = localStorage.getItem("xtrem_user_name");
      if (savedName) {
        setAdminName(savedName.split(" ")[0]);
      }
    }
    loadAdminData();
  }, []);

  const filteredReferrals = useMemo(() => {
    const list = data?.referrals || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (r: any) =>
        r.businessName?.toLowerCase().includes(q) ||
        r.affiliateName?.toLowerCase().includes(q) ||
        r.affiliateCode?.toLowerCase().includes(q) ||
        r.invoiceNumber?.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const filteredWithdrawals = useMemo(() => {
    const list = data?.withdrawals || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (w: any) =>
        w.affiliateName?.toLowerCase().includes(q) ||
        w.bankName?.toLowerCase().includes(q) ||
        w.accountNumber?.toLowerCase().includes(q) ||
        w.reference?.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  const filteredAffiliates = useMemo(() => {
    const list = data?.affiliatesWithSummary || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (a: any) =>
        a.name?.toLowerCase().includes(q) ||
        a.referralCode?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q) ||
        a.bankName?.toLowerCase().includes(q)
    );
  }, [data, searchQuery]);

  if (loading || !data) {
    return (
      <div className="flex h-72 items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-neutral-800 border-t-transparent" />
      </div>
    );
  }

  const { settings, referrals, withdrawals, affiliatesWithSummary } = data;
  const currency = settings.currencySymbol || "₦";
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  const openInvoiceGenerator = (ref: any) => {
    setInvoiceTarget(ref);
    const fallbackRate =
      ref.appliedCommissionRate ?? settings.defaultCommissionRate ?? 7;
    const fallbackCat = (ref.productCategory || "PREMIUM") as
      | "STANDARD"
      | "PREMIUM"
      | "HIGH_MARGIN"
      | "CUSTOM";
    if (ref.invoiceItems?.length > 0) {
      setInvoiceLineItems(
        ref.invoiceItems.map((it: any) => ({
          description: it.description,
          quantity: Number(it.quantity || 1),
          unitPrice: Number(it.unitPrice || 0),
          productCategory: it.productCategory || fallbackCat,
          commissionRate:
            it.commissionRate !== undefined
              ? Number(it.commissionRate)
              : fallbackRate,
        }))
      );
    } else {
      const foundPkg = settings.servicePackages?.find(
        (p: any) => p.name === ref.serviceInterested
      );
      setInvoiceLineItems([
        {
          description: ref.serviceInterested || "Identifine Smart NFC Package",
          quantity: 1,
          unitPrice: foundPkg?.defaultPrice || 250000,
          productCategory: fallbackCat,
          commissionRate: fallbackRate,
        },
      ]);
    }
    setInvoiceNotes(ref.notes || "");
  };

  const updateInvoiceItem = (
    idx: number,
    patch: Partial<{
      description: string;
      quantity: number;
      unitPrice: number;
      productCategory: "STANDARD" | "PREMIUM" | "HIGH_MARGIN" | "CUSTOM";
      commissionRate: number;
    }>
  ) => {
    setInvoiceLineItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const addInvoiceItem = () => {
    setInvoiceLineItems((prev) => [
      ...prev,
      {
        description: "",
        quantity: 1,
        unitPrice: 50000,
        productCategory: "STANDARD",
        commissionRate: 5,
      },
    ]);
  };

  const removeInvoiceItem = (idx: number) => {
    setInvoiceLineItems((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
    );
  };

  const modalInvoiceTotal = invoiceLineItems.reduce(
    (sum, it) => sum + Number(it.quantity || 0) * Number(it.unitPrice || 0),
    0
  );
  const modalTotalCommission = invoiceLineItems.reduce(
    (sum, it) =>
      sum +
      Math.round(
        (Number(it.quantity || 0) *
          Number(it.unitPrice || 0) *
          Number(it.commissionRate || 0)) /
          100
      ),
    0
  );

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE_INVOICE",
          referralId: invoiceTarget.id,
          items: invoiceLineItems.map((it) => ({
            description: it.description,
            quantity: Number(it.quantity),
            unitPrice: Number(it.unitPrice),
            productCategory: it.productCategory,
            commissionRate: Number(it.commissionRate),
          })),
          notes: invoiceNotes,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setInvoiceTarget(null);
        setBannerMsg(
          `Invoice ${json.referral.invoiceNumber} (${currency}${json.referral.invoiceTotal.toLocaleString()}) created for ${json.referral.businessName}.`
        );
        setTimeout(() => setBannerMsg(""), 4500);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openRecordPayment = (ref: any) => {
    setPaymentTarget(ref);
    const remaining = Math.max(
      0,
      (ref.invoiceTotal || 250000) - (ref.amountPaid || 0)
    );
    setPayAmount(remaining > 0 ? remaining : 250000);
    setPayReference(`TRX-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RECORD_INVOICE_PAYMENT",
          referralId: paymentTarget.id,
          amount: payAmount,
          method: payMethod,
          reference: payReference,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        const credited = Math.round(
          (Number(payAmount) * settings.defaultCommissionRate) / 100
        );
        setPaymentTarget(null);
        setBannerMsg(
          `Payment confirmed! +${currency}${credited.toLocaleString()} (${settings.defaultCommissionRate}%) added to ${json.referral.affiliateName}'s balance.`
        );
        setTimeout(() => setBannerMsg(""), 4500);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleProcessWithdrawal = async (
    withdrawalId: string,
    status: "APPROVED_PAID" | "REJECTED"
  ) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PROCESS_WITHDRAWAL",
          withdrawalId,
          status,
        }),
      });
      if (res.ok) {
        setBannerMsg(
          status === "APPROVED_PAID"
            ? "Withdrawal approved and marked as Paid!"
            : "Withdrawal rejected and returned to partner balance."
        );
        setTimeout(() => setBannerMsg(""), 4500);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePartner = async (
    userId: string,
    updates: {
      partnerTier?: "REFERRAL" | "PROFESSIONAL" | "STRATEGIC";
      approvalStatus?: "PENDING" | "APPROVED" | "SUSPENDED";
    }
  ) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_PARTNER",
          userId,
          ...updates,
        }),
      });
      if (res.ok) {
        setBannerMsg("Partner tier / status updated.");
        setTimeout(() => setBannerMsg(""), 3500);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminResetPassword = async (
    userId: string,
    partnerName: string,
    partnerEmail: string
  ) => {
    const tempPassword = window.prompt(
      `Enter a new temporary password for ${partnerName} (${partnerEmail}):`,
      "identifine2026"
    );
    if (!tempPassword || tempPassword.trim().length < 4) {
      if (tempPassword !== null) {
        setBannerMsg("Password must be at least 4 characters.");
        setTimeout(() => setBannerMsg(""), 3500);
      }
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADMIN_RESET_PASSWORD",
          userId,
          newPassword: tempPassword.trim(),
        }),
      });
      if (res.ok) {
        setBannerMsg(
          `Password reset for ${partnerName} (${partnerEmail}): ${tempPassword.trim()}`
        );
        setTimeout(() => setBannerMsg(""), 8000);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePartner = async (userId: string, partnerName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete partner "${partnerName}"? Their referral code will immediately stop working.`
    );
    if (!confirmed) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "DELETE_PARTNER",
          userId,
        }),
      });
      if (res.ok) {
        setBannerMsg(`Partner "${partnerName}" deleted.`);
        setTimeout(() => setBannerMsg(""), 4000);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_SETTINGS",
          defaultCommissionRate: commissionRate,
          minWithdrawalAmount: minThreshold,
          currencySymbol,
          companyWhatsapp,
          requirePartnerApproval,
        }),
      });
      if (res.ok) {
        setBannerMsg("Platform settings saved.");
        setTimeout(() => setBannerMsg(""), 4000);
        await loadAdminData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyWhatsAppInvoiceMessage = (ref: any) => {
    const invoiceUrl = `${origin}/invoice/${ref.invoiceNumber}`;
    const text = `Hello ${ref.contactName} (${ref.businessName}),\n\nHere is your official *IDENTIFINE* invoice (${ref.invoiceNumber}) for *${currency}${ref.invoiceTotal.toLocaleString()}*:\n\n${invoiceUrl}\n\nBank Transfer:\n• ${settings.companyBankName}\n• ${settings.companyAccountNumber}\n• ${settings.companyAccountName}`;
    navigator.clipboard.writeText(text);
    setCopiedId(ref.id);
    setTimeout(() => setCopiedId(""), 2500);
  };

  // Financial & Network Metrics
  const pendingWithdrawalsCount = withdrawals.filter(
    (w: any) => w.status === "PENDING"
  ).length;
  const paidCount = referrals.filter(
    (r: any) => r.status === "PAID_CUSTOMER"
  ).length;
  const unbilledCount = referrals.filter((r: any) => !r.invoiceNumber).length;

  const grossBilledVolume = referrals.reduce(
    (sum: number, r: any) => sum + (r.invoiceTotal || 0),
    0
  );
  const collectedRevenue = referrals
    .filter((r: any) => r.status === "PAID_CUSTOMER")
    .reduce(
      (sum: number, r: any) => sum + (r.amountPaid || r.invoiceTotal || 0),
      0
    );
  const unpaidBilledBalance = Math.max(0, grossBilledVolume - collectedRevenue);
  const totalCommissionsCredited = referrals.reduce(
    (sum: number, r: any) => sum + (r.earnedCommission || 0),
    0
  );
  const netRetainedRevenue = Math.max(
    0,
    collectedRevenue - totalCommissionsCredited
  );
  const totalPayoutsDisbursed = withdrawals
    .filter((w: any) => w.status === "APPROVED_PAID")
    .reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
  const pendingPayoutAmount = withdrawals
    .filter((w: any) => w.status === "PENDING")
    .reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
  const unclaimedPartnerWallets = affiliatesWithSummary.reduce(
    (sum: number, a: any) => sum + (a.summary?.availableBalance || 0),
    0
  );
  const withdrawEligiblePartners = affiliatesWithSummary.filter(
    (a: any) => a.summary?.canWithdraw
  ).length;

  const nextUnbilledReferral = referrals.find((r: any) => !r.invoiceNumber);

  const sidebarNav: Array<{
    id: AdminSection;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: "OVERVIEW",
      label: "Dashboard",
      shortLabel: "Home",
      icon: LayoutDashboard,
    },
    {
      id: "FINANCIALS",
      label: "Financials",
      shortLabel: "Revenue",
      icon: DollarSign,
    },
    {
      id: "REFERRALS",
      label: "Client Invoices",
      shortLabel: "Invoices",
      icon: FileText,
      badge: referrals.length,
    },
    {
      id: "WITHDRAWALS",
      label: "Payouts",
      shortLabel: "Payouts",
      icon: Landmark,
      badge: pendingWithdrawalsCount > 0 ? pendingWithdrawalsCount : undefined,
    },
    {
      id: "AFFILIATES",
      label: "Partners",
      shortLabel: "Partners",
      icon: Users,
      badge: affiliatesWithSummary.length,
    },
    {
      id: "APPLICATIONS",
      label: "Partner Applications",
      shortLabel: "Apps",
      icon: Briefcase,
      badge: affiliatesWithSummary.length,
    },
    {
      id: "SETTINGS",
      label: "Settings",
      shortLabel: "Settings",
      icon: Settings,
    },
  ];

  const sectionHeading =
    activeTab === "OVERVIEW"
      ? "Dashboard"
      : activeTab === "FINANCIALS"
      ? "Financial Summary"
      : activeTab === "REFERRALS"
      ? "Client Invoices"
      : activeTab === "WITHDRAWALS"
      ? "Partner Payouts"
      : activeTab === "AFFILIATES"
      ? "Registered Partners"
      : activeTab === "APPLICATIONS"
      ? "Partner Applications"
      : "Platform Settings";

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {bannerMsg && (
        <div
          style={lightCard3D}
          className="flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold text-neutral-900"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span className="truncate sm:whitespace-normal">{bannerMsg}</span>
          </div>
          <button
            onClick={() => setBannerMsg("")}
            aria-label="Dismiss notification"
            className="btn-3d-obsidian h-7 w-7 shrink-0 rounded-full flex items-center justify-center cursor-pointer"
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
                    <img
                      src="/identifine-icon.webp"
                      alt="Identifine Admin"
                      className="h-11 w-auto object-contain drop-shadow"
                    />
                  </div>
                  <span
                    title="HQ Online"
                    className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-[#14161D] bg-emerald-400"
                  />
                </div>

                <div>
                  <div className="text-lg font-extrabold tracking-tight text-white">
                    Hi, {adminName}!
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] font-bold text-neutral-300">
                    <span>{affiliatesWithSummary.length} Partners</span>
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
              </nav>
            </div>

            {/* Bottom Sidebar Sign Out Button */}
            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleSignOut}
                className="btn-3d-obsidian w-full flex items-center justify-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-xl">
                  <LogOut className="w-3.5 h-3.5" />
                </span>
                <span>Sign Out</span>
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
                  <img
                    src="/identifine-icon.webp"
                    alt="Admin"
                    className="h-5 w-auto object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-neutral-900 truncate">
                    Hi, {adminName}!
                  </div>
                  <div className="font-mono text-[10px] font-semibold text-neutral-600">
                    {affiliatesWithSummary.length} Partners • HQ Admin
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      pendingWithdrawalsCount > 0 ? "WITHDRAWALS" : "REFERRALS"
                    )
                  }
                  title="Notifications"
                  className="btn-3d-obsidian relative flex h-10 w-10 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {pendingWithdrawalsCount + unbilledCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 font-mono text-[9px] font-black text-black">
                      {pendingWithdrawalsCount + unbilledCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("SETTINGS")}
                  title="Platform Settings"
                  className="btn-3d-obsidian flex h-10 w-10 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TOP STAGE HEADER: Section Heading + Recessed Light-Gray Search + 3D Icon Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-neutral-900">
                {sectionHeading}
              </h1>

              <div className="flex items-center gap-2.5">
                <div
                  className="relative flex-1 sm:w-64 rounded-full"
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
                    placeholder="Search clients, partners..."
                    className="w-full rounded-full bg-transparent pl-9 pr-4 py-2 text-xs font-medium text-neutral-900 placeholder-neutral-500 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      pendingWithdrawalsCount > 0 ? "WITHDRAWALS" : "REFERRALS"
                    )
                  }
                  title="Pending actions"
                  className="hidden lg:flex btn-3d-obsidian relative h-10 w-10 shrink-0 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {pendingWithdrawalsCount + unbilledCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 font-mono text-[9px] font-black text-black">
                      {pendingWithdrawalsCount + unbilledCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("SETTINGS")}
                  title="Platform Settings"
                  className="hidden lg:flex btn-3d-obsidian h-10 w-10 shrink-0 items-center justify-center rounded-2xl cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ===============================================================
                VIEW 1: DASHBOARD OVERVIEW
               =============================================================== */}
            {activeTab === "OVERVIEW" && (
              <div className="space-y-4 sm:space-y-5">
                {/* Welcome Banner Card (Sculpted Light Gray) */}
                <div
                  style={lightCard3D}
                  className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                >
                  <div className="space-y-0.5">
                    <div className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">
                      Identifine &amp; Xtreme Cardz HQ
                    </div>
                    <h2 className="text-lg sm:text-2xl font-extrabold text-neutral-900">
                      Welcome back, {adminName}!
                    </h2>
                  </div>

                  {nextUnbilledReferral ? (
                    <button
                      onClick={() => openInvoiceGenerator(nextUnbilledReferral)}
                      className="btn-3d-obsidian w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 rounded-full pl-2 pr-5 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                        <FileText className="w-3.5 h-3.5 stroke-[2.3]" />
                      </span>
                      <span>Bill Next Lead</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveTab("REFERRALS")}
                      className="btn-3d-obsidian w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 rounded-full pl-2 pr-5 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                        <FileText className="w-3.5 h-3.5 stroke-[2.3]" />
                      </span>
                      <span>Open Invoices</span>
                    </button>
                  )}
                </div>

                {/* Recent Referred Clients Card (Full Width — Financials moved to Sidebar tab) */}
                <div
                  style={lightCard3D}
                  className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-neutral-900">
                      Recent Client Invoices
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

                  <div className="divide-y divide-neutral-500/45">
                    {filteredReferrals.slice(0, 5).map((ref: any) => {
                      const isPaid = ref.status === "PAID_CUSTOMER";
                      return (
                        <div
                          key={ref.id}
                          className="py-3 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${
                                isPaid
                                  ? "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30"
                                  : "icon-3d-orb-dark"
                              }`}
                            >
                              {isPaid ? (
                                <DollarSign className="w-4 h-4" />
                              ) : (
                                <Briefcase className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                                {ref.businessName}
                              </div>
                              <div className="text-[11px] font-medium text-neutral-500 truncate">
                                {ref.affiliateName} •{" "}
                                {ref.invoiceTotal > 0
                                  ? `${currency}${ref.invoiceTotal.toLocaleString()}`
                                  : "Unbilled"}
                              </div>
                            </div>
                          </div>

                          {isPaid ? (
                            <span className="shrink-0 rounded-full bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-800">
                              PAID
                            </span>
                          ) : !ref.invoiceNumber ? (
                            <button
                              onClick={() => openInvoiceGenerator(ref)}
                              className="btn-3d-obsidian shrink-0 inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-[11px] font-bold cursor-pointer"
                            >
                              <span className="icon-3d-orb-dark flex h-5 w-5 items-center justify-center rounded-full">
                                <FileText className="w-3 h-3" />
                              </span>
                              <span>Bill</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => openRecordPayment(ref)}
                              className="btn-3d-obsidian shrink-0 inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-[11px] font-bold cursor-pointer"
                            >
                              <span className="icon-3d-orb-dark flex h-5 w-5 items-center justify-center rounded-full">
                                <CreditCard className="w-3 h-3" />
                              </span>
                              <span>Mark Paid</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                VIEW 2: FINANCIAL SUMMARY (SIDEBAR SECTION)
               =============================================================== */}
            {activeTab === "FINANCIALS" && (
              <div className="space-y-4 sm:space-y-5">
                {/* 4 Sculpted Financial KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {[
                    {
                      label: "Collected Revenue",
                      value: `${currency}${collectedRevenue.toLocaleString()}`,
                      sub: `${paidCount} paid`,
                      detail: "Total confirmed payments received from referred clients.",
                      icon: DollarSign,
                      accent: "text-emerald-700",
                      onClick: () => setActiveTab("REFERRALS"),
                    },
                    {
                      label: "Gross Billed",
                      value: `${currency}${grossBilledVolume.toLocaleString()}`,
                      sub:
                        unbilledCount > 0
                          ? `${unbilledCount} unbilled`
                          : "All billed",
                      detail: "Total value of all invoices issued to referred clients.",
                      icon: FileText,
                      accent: "text-neutral-600",
                      onClick: () => setActiveTab("REFERRALS"),
                    },
                    {
                      label: "Partner Commissions",
                      value: `${currency}${totalCommissionsCredited.toLocaleString()}`,
                      sub: `${settings.defaultCommissionRate}% rate`,
                      detail: "Total commissions credited to partner wallets on paid orders.",
                      icon: Users,
                      accent: "text-amber-700",
                      onClick: () => setActiveTab("AFFILIATES"),
                    },
                    {
                      label: "Payouts Disbursed",
                      value: `${currency}${totalPayoutsDisbursed.toLocaleString()}`,
                      sub: `${pendingWithdrawalsCount} pending`,
                      detail: "Total commission cash transferred to partner bank accounts.",
                      icon: Landmark,
                      accent: "text-neutral-600",
                      onClick: () => setActiveTab("WITHDRAWALS"),
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="btn-3d-pearl text-left rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 space-y-3 min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="icon-3d-orb-dark flex h-10 w-10 items-center justify-center rounded-2xl">
                            <Icon className="w-4 h-4 stroke-[2.3]" />
                          </div>
                          <span
                            className={`rounded-full bg-neutral-200/80 px-2.5 py-0.5 text-[11px] font-bold ${card.accent}`}
                          >
                            {card.sub}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-bold text-neutral-500">
                            {card.label}
                          </div>
                          <div className="mt-0.5 font-mono text-xl sm:text-2xl font-black text-neutral-900 truncate">
                            {card.value}
                          </div>
                          <p className="mt-1.5 text-[11px] font-medium text-neutral-600 leading-relaxed">
                            {card.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Net Commercial Position Card */}
                <div
                  style={lightCard3D}
                  className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <div className="rounded-2xl bg-white/80 border border-neutral-500/30 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Net Retained Revenue
                    </div>
                    <div className="mt-1 font-mono text-lg sm:text-xl font-black text-emerald-700">
                      {currency}
                      {Math.max(
                        0,
                        collectedRevenue - totalCommissionsCredited
                      ).toLocaleString()}
                    </div>
                    <div className="mt-1 text-[11px] text-neutral-600">
                      Collected revenue minus partner commissions
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/80 border border-neutral-500/30 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Unpaid Wallet Liability
                    </div>
                    <div className="mt-1 font-mono text-lg sm:text-xl font-black text-amber-700">
                      {currency}
                      {Math.max(
                        0,
                        totalCommissionsCredited - totalPayoutsDisbursed
                      ).toLocaleString()}
                    </div>
                    <div className="mt-1 text-[11px] text-neutral-600">
                      Credited commissions not yet withdrawn
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/80 border border-neutral-500/30 p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Outstanding Invoices
                    </div>
                    <div className="mt-1 font-mono text-lg sm:text-xl font-black text-neutral-900">
                      {currency}
                      {Math.max(
                        0,
                        grossBilledVolume - collectedRevenue
                      ).toLocaleString()}
                    </div>
                    <div className="mt-1 text-[11px] text-neutral-600">
                      Billed invoice value awaiting client payment
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                VIEW 3: CLIENT INVOICES & REFERRALS
               =============================================================== */}
            {activeTab === "REFERRALS" && (
              <div
                style={lightCard3D}
                className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 divide-y divide-neutral-500/45"
              >
                {filteredReferrals.length === 0 ? (
                  <div className="py-12 text-center text-xs text-neutral-500">
                    No matching client referrals found.
                  </div>
                ) : (
                  filteredReferrals.map((ref: any) => {
                    const isPaid = ref.status === "PAID_CUSTOMER";
                    return (
                      <div
                        key={ref.id}
                        className="py-4 first:pt-1 last:pb-1 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`mt-0.5 h-10 w-10 shrink-0 rounded-2xl bg-gradient-to-br flex items-center justify-center ${
                                isPaid
                                  ? "from-[#34D399] to-[#059669] text-white"
                                  : ref.invoiceNumber
                                  ? "icon-3d-orb-dark"
                                  : "from-[#FBBF24] to-[#D97706] text-neutral-950"
                              }`}
                            >
                              {isPaid ? (
                                <DollarSign className="w-4 h-4" />
                              ) : ref.invoiceNumber ? (
                                <FileText className="w-4 h-4" />
                              ) : (
                                <Briefcase className="w-4 h-4" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm sm:text-base font-extrabold text-neutral-900">
                                  {ref.businessName}
                                </span>
                                {isPaid ? (
                                  <span className="rounded-full bg-emerald-500/15 border border-emerald-600/30 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                                    PAID
                                  </span>
                                ) : ref.invoiceNumber ? (
                                  <span className="rounded-full bg-neutral-200 border border-neutral-300 px-2 py-0.5 font-mono text-[10px] font-bold text-neutral-800">
                                    {ref.invoiceNumber}
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                                    NEW LEAD
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-neutral-600 mt-0.5">
                                Partner:{" "}
                                <strong className="text-neutral-900">
                                  {ref.affiliateName}
                                </strong>{" "}
                                <span className="font-mono text-[11px] text-neutral-500">
                                  ({ref.affiliateCode})
                                </span>
                              </p>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs font-mono text-neutral-600">
                                <span>
                                  Invoice:{" "}
                                  <strong className="text-neutral-900">
                                    {ref.invoiceTotal > 0
                                      ? `${currency}${ref.invoiceTotal.toLocaleString()}`
                                      : "Unbilled"}
                                  </strong>
                                </span>
                                <span>
                                  Commission:{" "}
                                  <strong
                                    className={
                                      isPaid
                                        ? "text-emerald-700"
                                        : "text-amber-700"
                                    }
                                  >
                                    {ref.earnedCommission > 0
                                      ? `+${currency}${ref.earnedCommission.toLocaleString()}`
                                      : ref.expectedCommission > 0
                                      ? `${currency}${ref.expectedCommission.toLocaleString()}`
                                      : `${settings.defaultCommissionRate}%`}
                                  </strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {isPaid ? (
                              <span className="h-6 w-6 rounded-full bg-emerald-500/20 border border-emerald-600/40 flex items-center justify-center">
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                              </span>
                            ) : (
                              <span className="h-6 w-6 rounded-full border border-neutral-300 bg-white/70 flex items-center justify-center text-neutral-500">
                                <Clock className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 3D Icon Action Buttons Strip */}
                        <div className="flex flex-wrap items-center gap-2">
                          {!ref.invoiceNumber && (
                            <button
                              onClick={() => openInvoiceGenerator(ref)}
                              className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 text-xs font-extrabold cursor-pointer"
                            >
                              <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                <FileText className="w-3.5 h-3.5" />
                              </span>
                              <span>Create Invoice</span>
                            </button>
                          )}

                          {ref.invoiceNumber && (
                            <>
                              <Link
                                href={`/invoice/${ref.invoiceNumber}`}
                                className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 text-xs font-extrabold"
                              >
                                <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </span>
                                <span>Open Invoice</span>
                              </Link>

                              <button
                                onClick={() => copyWhatsAppInvoiceMessage(ref)}
                                className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 text-xs font-extrabold cursor-pointer"
                              >
                                <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                  {copiedId === ref.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </span>
                                <span>
                                  {copiedId === ref.id
                                    ? "Copied!"
                                    : "Copy Invoice"}
                                </span>
                              </button>
                            </>
                          )}

                          {!isPaid && (
                            <button
                              onClick={() => openRecordPayment(ref)}
                              className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 text-xs font-extrabold cursor-pointer"
                            >
                              <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                <CreditCard className="w-3.5 h-3.5" />
                              </span>
                              <span>
                                Mark Paid ({settings.defaultCommissionRate}%)
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* ===============================================================
                VIEW 3: PARTNER BANK WITHDRAWALS
               =============================================================== */}
            {activeTab === "WITHDRAWALS" && (
              <div
                style={lightCard3D}
                className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 space-y-4"
              >
                <div className="rounded-2xl border border-neutral-300/80 bg-white/75 p-3.5 text-xs text-neutral-700 leading-relaxed">
                  <strong className="text-neutral-900">
                    Direct Bank Payouts:
                  </strong>{" "}
                  1. Copy partner&apos;s account number → 2. Transfer from
                  company bank app → 3. Tap{" "}
                  <strong className="text-emerald-700">
                    Confirm Transferred
                  </strong>
                  .
                </div>

                {filteredWithdrawals.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <Landmark className="w-7 h-7 text-neutral-400 mx-auto" />
                    <div className="text-sm font-bold text-neutral-900">
                      No Withdrawal Requests
                    </div>
                    <p className="text-xs text-neutral-500">
                      Partner payout requests appear here once submitted.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-500/45">
                    {filteredWithdrawals.map((w: any) => (
                      <div key={w.id} className="py-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="icon-3d-orb-dark h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center">
                              <Landmark className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-neutral-900 truncate">
                                {w.affiliateName}
                              </div>
                              <div className="text-xs font-mono text-neutral-600 truncate">
                                {w.bankName} • {w.accountNumber} ({w.accountName})
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="font-mono text-base sm:text-lg font-black text-neutral-900">
                              {currency}
                              {w.amount.toLocaleString()}
                            </div>
                            <div className="text-[10px] font-mono text-neutral-500">
                              {new Date(w.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(w.accountNumber);
                              setCopiedId(`acc_${w.id}`);
                              setTimeout(() => setCopiedId(""), 2500);
                            }}
                            className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 font-mono text-xs font-extrabold cursor-pointer"
                          >
                            <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                              {copiedId === `acc_${w.id}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <span>
                              {copiedId === `acc_${w.id}`
                                ? "Copied!"
                                : `Copy ${w.accountNumber}`}
                            </span>
                          </button>

                          {w.status === "PENDING" ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                onClick={() =>
                                  handleProcessWithdrawal(
                                    w.id,
                                    "APPROVED_PAID"
                                  )
                                }
                                disabled={submitting}
                                className="btn-3d-obsidian inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 text-xs font-extrabold cursor-pointer"
                              >
                                <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                </span>
                                <span>Confirm Transferred</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleProcessWithdrawal(w.id, "REJECTED")
                                }
                                disabled={submitting}
                                className="btn-3d-obsidian inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3.5 py-1.5 text-xs font-bold cursor-pointer"
                              >
                                <span className="icon-3d-orb-dark flex h-6 w-6 items-center justify-center rounded-full">
                                  <Ban className="w-3.5 h-3.5 text-red-400" />
                                </span>
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold ${
                                w.status === "APPROVED_PAID"
                                  ? "bg-emerald-500/15 text-emerald-800 border border-emerald-600/30"
                                  : "bg-neutral-200 text-neutral-600"
                              }`}
                            >
                              {w.status === "APPROVED_PAID"
                                ? "✓ SETTLED"
                                : "REJECTED"}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===============================================================
                VIEW 4: REGISTERED PARTNERS
               =============================================================== */}
            {activeTab === "AFFILIATES" && (
              <div
                style={lightCard3D}
                className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6 divide-y divide-neutral-500/45"
              >
                {filteredAffiliates.length === 0 ? (
                  <div className="py-12 text-center text-xs text-neutral-500">
                    No matching partners found.
                  </div>
                ) : (
                  filteredAffiliates.map((aff: any) => {
                    const isGreen =
                      aff.summary.thresholdProgressPercent >= 50;
                    return (
                      <div
                        key={aff.id}
                        className="py-4 first:pt-1 last:pb-1 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="icon-3d-orb-dark h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center">
                              <Users className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-neutral-900 truncate">
                                {aff.name}
                              </div>
                              <div className="text-[11px] text-neutral-600 truncate">
                                {aff.email}
                                {aff.phone ? ` • ${aff.phone}` : ""}
                              </div>
                              <div className="text-xs text-neutral-600 truncate">
                                Code:{" "}
                                <strong className="font-mono text-neutral-900">
                                  {aff.referralCode}
                                </strong>{" "}
                                • {aff.commissionRate}% •{" "}
                                {aff.bankName || "No bank yet"}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm sm:text-base font-black text-neutral-900">
                              {currency}
                              {aff.summary.availableBalance.toLocaleString()}
                            </div>
                            <div
                              className={`text-[10px] font-mono font-bold ${
                                aff.summary.canWithdraw
                                  ? "text-emerald-700"
                                  : "text-neutral-500"
                              }`}
                            >
                              {aff.summary.canWithdraw
                                ? "✓ Unlocked"
                                : `${aff.summary.thresholdProgressPercent}%`}
                            </div>
                          </div>
                        </div>

                        <div className="h-2 w-full rounded-full bg-neutral-300 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              isGreen ? "bg-emerald-600" : "bg-amber-500"
                            }`}
                            style={{
                              width: `${aff.summary.thresholdProgressPercent}%`,
                            }}
                          />
                        </div>

                        {/* Partner Application Profile (Businesses, Organisation, Network) */}
                        {(aff.organization ||
                          aff.profession ||
                          aff.partnerType ||
                          aff.location ||
                          (aff.businessInterests && aff.businessInterests.length > 0) ||
                          aff.networkDescription) && (
                          <div className="rounded-xl bg-neutral-100/90 border border-neutral-200/80 px-3 py-2 text-[11px] text-neutral-700 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-semibold text-neutral-800">
                              {aff.partnerType && <span>{aff.partnerType}</span>}
                              {aff.organization && <span>• {aff.organization}</span>}
                              {aff.profession && <span>• {aff.profession}</span>}
                              {aff.location && <span>• {aff.location}</span>}
                            </div>
                            {aff.businessInterests && aff.businessInterests.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {aff.businessInterests.map((biz: string) => (
                                  <span
                                    key={biz}
                                    className="rounded-full bg-black text-white px-2 py-0.5 text-[10px] font-bold"
                                  >
                                    {biz}
                                  </span>
                                ))}
                              </div>
                            )}
                            {aff.networkDescription && (
                              <p className="text-neutral-600 leading-relaxed">
                                {aff.networkDescription}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Partner Tier & Approval Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(
                              [
                                { id: "REFERRAL", label: "01 Referral" },
                                { id: "PROFESSIONAL", label: "02 Professional" },
                                { id: "STRATEGIC", label: "03 Strategic" },
                              ] as const
                            ).map((t) => {
                              const currentTier = aff.partnerTier || "REFERRAL";
                              const selected = currentTier === t.id;
                              return (
                                <button
                                  key={t.id}
                                  type="button"
                                  disabled={submitting}
                                  onClick={() =>
                                    handleUpdatePartner(aff.id, {
                                      partnerTier: t.id,
                                    })
                                  }
                                  className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold cursor-pointer ${
                                    selected
                                      ? "btn-3d-obsidian"
                                      : "btn-3d-pearl opacity-80 hover:opacity-100"
                                  }`}
                                >
                                  {t.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                handleAdminResetPassword(aff.id, aff.name, aff.email)
                              }
                              className="rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer btn-3d-pearl"
                            >
                              Reset Password
                            </button>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                handleUpdatePartner(aff.id, {
                                  approvalStatus:
                                    aff.approvalStatus === "APPROVED"
                                      ? "SUSPENDED"
                                      : "APPROVED",
                                })
                              }
                              className={`rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer ${
                                aff.approvalStatus === "PENDING" ||
                                aff.approvalStatus === "SUSPENDED"
                                  ? "btn-3d-emerald"
                                  : "btn-3d-pearl"
                              }`}
                            >
                              {aff.approvalStatus === "PENDING"
                                ? "Approve Partner"
                                : aff.approvalStatus === "SUSPENDED"
                                ? "Reactivate Referring"
                                : "Stop Referring"}
                            </button>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleDeletePartner(aff.id, aff.name)}
                              className="rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer bg-red-600 hover:bg-red-700 text-white transition"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* ===============================================================
                VIEW 4B: PARTNER APPLICATIONS (FULL SUBMITTED FORM DETAILS)
               =============================================================== */}
            {activeTab === "APPLICATIONS" && (
              <div className="space-y-4">
                {filteredAffiliates.length === 0 ? (
                  <div
                    style={lightCard3D}
                    className="rounded-[24px] p-10 text-center text-xs font-semibold text-neutral-500"
                  >
                    No partner applications found yet.
                  </div>
                ) : (
                  filteredAffiliates.map((aff: any) => (
                    <div
                      key={`app-${aff.id}`}
                      style={lightCard3D}
                      className="rounded-[24px] p-4 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-neutral-900">
                              {aff.name}
                            </h3>
                            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-200 text-neutral-900">
                              {aff.referralCode}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                                aff.approvalStatus === "PENDING"
                                  ? "bg-[#F59E0B] text-black"
                                  : aff.approvalStatus === "SUSPENDED"
                                  ? "bg-red-600 text-white"
                                  : "bg-emerald-600 text-white"
                              }`}
                            >
                              {aff.approvalStatus || "APPROVED"}
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-500 mt-1">
                            Applied:{" "}
                            {aff.createdAt
                              ? new Date(aff.createdAt).toLocaleString()
                              : "N/A"}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {aff.phone && (
                            <a
                              href={`https://wa.me/${aff.phone.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full px-3 py-1.5 text-[10px] font-extrabold btn-3d-pearl"
                            >
                              WhatsApp Partner
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              handleUpdatePartner(aff.id, {
                                approvalStatus:
                                  aff.approvalStatus === "APPROVED"
                                    ? "SUSPENDED"
                                    : "APPROVED",
                              })
                            }
                            className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold cursor-pointer ${
                              aff.approvalStatus === "PENDING" ||
                              aff.approvalStatus === "SUSPENDED"
                                ? "btn-3d-emerald"
                                : "btn-3d-pearl"
                            }`}
                          >
                            {aff.approvalStatus === "PENDING"
                              ? "Approve Partner"
                              : aff.approvalStatus === "SUSPENDED"
                              ? "Reactivate"
                              : "Stop Referring"}
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDeletePartner(aff.id, aff.name)}
                            className="rounded-full px-3 py-1.5 text-[10px] font-extrabold cursor-pointer bg-red-600 hover:bg-red-700 text-white"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Email
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5 break-all">
                            {aff.email || "Not provided"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Phone / WhatsApp
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5">
                            {aff.phone || "Not provided"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Location
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5">
                            {aff.location || "Not provided"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Profile Type
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5">
                            {aff.partnerType || "Not provided"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Business / Organisation
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5">
                            {aff.organization || "Not provided"}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-neutral-200 p-3">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Professional Role / Title
                          </div>
                          <div className="font-semibold text-neutral-900 mt-0.5">
                            {aff.profession || "Not provided"}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white/80 border border-neutral-200 p-3 space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          Interested Businesses
                        </div>
                        {aff.businessInterests && aff.businessInterests.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {aff.businessInterests.map((biz: string) => (
                              <span
                                key={biz}
                                className="rounded-full bg-black text-white px-3 py-1 text-[11px] font-bold"
                              >
                                {biz}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-neutral-500">Not selected</div>
                        )}
                      </div>

                      <div className="rounded-xl bg-white/80 border border-neutral-200 p-3 space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          Business / Client Network Summary
                        </div>
                        <p className="text-xs text-neutral-800 leading-relaxed">
                          {aff.networkDescription || "No description provided."}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ===============================================================
                VIEW 5: PLATFORM SETTINGS
               =============================================================== */}
            {activeTab === "SETTINGS" && (
              <div
                style={lightCard3D}
                className="rounded-[24px] sm:rounded-[26px] p-4 sm:p-6"
              >
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">
                        Default Commission (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={commissionRate}
                        onChange={(e) =>
                          setCommissionRate(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">
                        Min. Payout ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        value={minThreshold}
                        onChange={(e) =>
                          setMinThreshold(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                      />
                      <div className="flex items-center gap-1.5 mt-2">
                        {[20000, 25000, 50000].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setMinThreshold(preset)}
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                              minThreshold === preset
                                ? "btn-3d-obsidian"
                                : "btn-3d-pearl"
                            }`}
                          >
                            {currencySymbol}
                            {(preset / 1000).toFixed(0)}k
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">
                        Currency
                      </label>
                      <select
                        value={currencySymbol}
                        onChange={(e) => setCurrencySymbol(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                      >
                        <option value="₦">₦ (NGN)</option>
                        <option value="$">$ (USD)</option>
                        <option value="£">£ (GBP)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1">
                      Company WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={companyWhatsapp}
                      onChange={(e) => setCompanyWhatsapp(e.target.value)}
                      className="w-full sm:max-w-sm rounded-xl border border-neutral-300 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    />
                  </div>

                  {/* Partner Approval Mode Toggle */}
                  <div className="rounded-2xl border border-neutral-300 bg-white/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-extrabold text-neutral-900">
                        Require Admin Approval for New Partners
                      </div>
                      <p className="text-[11px] text-neutral-600 leading-relaxed">
                        {requirePartnerApproval
                          ? "ON: New applicants wait on a Pending Review screen until you click Approve Partner in the Partners tab."
                          : "OFF: New applicants get instant dashboard access right after submitting their application."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRequirePartnerApproval((prev) => !prev)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold cursor-pointer transition ${
                        requirePartnerApproval
                          ? "btn-3d-emerald"
                          : "btn-3d-pearl"
                      }`}
                    >
                      {requirePartnerApproval ? "ON: Approval Required" : "OFF: Instant Access"}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-3d-obsidian w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full pl-2 pr-6 py-2.5 text-xs font-extrabold cursor-pointer"
                  >
                    <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                      <Save className="w-3.5 h-3.5" />
                    </span>
                    <span>
                      {submitting ? "Saving..." : "Save Platform Settings"}
                    </span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          NATIVE MOBILE 3D BOTTOM NAVIGATION DOCK (MATCHING DARK SIDEBAR)
         ===================================================================== */}
      <nav
        aria-label="Admin mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-[#141720]/95 backdrop-blur-xl px-2 pt-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(0,0,0,0.45)]"
      >
        <div className="mx-auto grid max-w-lg grid-cols-7 gap-1">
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
                {item.badge !== undefined && !active && (
                  <span className="absolute top-1 right-1.5 h-2 w-2 rounded-full bg-[#F59E0B]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODAL A: STEP 1 — CREATE CLIENT INVOICE */}
      {invoiceTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <div
            style={lightCard3D}
            className="w-full sm:max-w-md rounded-t-[30px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 max-h-[92dvh] overflow-y-auto text-neutral-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-neutral-900">
                  Step 1: Create Client Invoice
                </h3>
                <p className="text-xs text-neutral-600 truncate">
                  {invoiceTarget.businessName} (Ref: {invoiceTarget.affiliateName})
                </p>
              </div>
              <button
                onClick={() => setInvoiceTarget(null)}
                aria-label="Close modal"
                className="btn-3d-obsidian flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateInvoice} className="space-y-3.5">
              <div className="space-y-3">
                {invoiceLineItems.map((item, idx) => {
                  const lineTotal =
                    Number(item.quantity || 0) * Number(item.unitPrice || 0);
                  const lineCommission = Math.round(
                    (lineTotal * Number(item.commissionRate || 0)) / 100
                  );
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-neutral-500/35 bg-white/75 p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-600">
                          Material / Item #{idx + 1}
                        </span>
                        {invoiceLineItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeInvoiceItem(idx)}
                            aria-label={`Remove item ${idx + 1}`}
                            className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-700 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          What is the client buying? *
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            required
                            placeholder="Select a product or type custom item..."
                            value={item.description}
                            onChange={(e) => {
                              const val = e.target.value;
                              const match = INVOICE_PRODUCT_CATALOG.find(
                                (p) => p.name.toLowerCase() === val.trim().toLowerCase()
                              );
                              updateInvoiceItem(idx, {
                                description: val,
                                ...(match
                                  ? {
                                      productCategory: match.category,
                                      commissionRate: match.rate,
                                    }
                                  : {}),
                              });
                            }}
                            className="w-full rounded-xl border border-neutral-300 bg-white pl-3.5 pr-10 py-2.5 text-sm font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setOpenProductMenuIdx((prev) =>
                                prev === idx ? null : idx
                              )
                            }
                            aria-label="Choose from product catalog"
                            title="Choose from product catalog"
                            className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-200/70 transition cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                openProductMenuIdx === idx ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {openProductMenuIdx === idx && (
                          <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-neutral-300 bg-white shadow-2xl divide-y divide-neutral-200">
                            {INVOICE_PRODUCT_CATALOG.map((prod) => (
                              <button
                                key={prod.name}
                                type="button"
                                onClick={() => {
                                  updateInvoiceItem(idx, {
                                    description: prod.name,
                                    productCategory: prod.category,
                                    commissionRate: prod.rate,
                                  });
                                  setOpenProductMenuIdx(null);
                                }}
                                className="w-full px-3.5 py-2.5 text-left hover:bg-amber-500/15 flex items-center justify-between gap-2 transition cursor-pointer"
                              >
                                <span className="text-xs font-semibold text-neutral-900">
                                  {prod.name}
                                </span>
                                <span
                                  style={
                                    prod.category === "PREMIUM"
                                      ? { backgroundColor: "#F59E0B", color: "#000000" }
                                      : { backgroundColor: "#1F2937", color: "#FFFFFF" }
                                  }
                                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase"
                                >
                                  {prod.category === "PREMIUM"
                                    ? "Premium • 7%"
                                    : "Standard • 5%"}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                            Quantity *
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateInvoiceItem(idx, {
                                quantity: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                            Unit Price ({currency}) *
                          </label>
                          <input
                            type="number"
                            required
                            min={100}
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateInvoiceItem(idx, {
                                unitPrice: Number(e.target.value),
                              })
                            }
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Per-Item Product Category Commission Selector */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-neutral-600">
                          Product Category Commission Rate *
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              { id: "STANDARD", label: "Standard (5%)", rate: 5 },
                              { id: "PREMIUM", label: "Premium (7%)", rate: 7 },
                              { id: "HIGH_MARGIN", label: "Luxury (10%)", rate: 10 },
                              {
                                id: "CUSTOM",
                                label: "Custom Deal",
                                rate: item.commissionRate,
                              },
                            ] as const
                          ).map((tier) => (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() =>
                                updateInvoiceItem(idx, {
                                  productCategory: tier.id,
                                  ...(tier.id !== "CUSTOM"
                                    ? { commissionRate: tier.rate }
                                    : {}),
                                })
                              }
                              className={`rounded-xl px-2.5 py-2 text-[11px] font-extrabold cursor-pointer ${
                                item.productCategory === tier.id
                                  ? "btn-3d-obsidian"
                                  : "btn-3d-pearl"
                              }`}
                            >
                              {tier.label}
                            </button>
                          ))}
                        </div>
                        {item.productCategory === "CUSTOM" && (
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={30}
                            value={item.commissionRate}
                            onChange={(e) =>
                              updateInvoiceItem(idx, {
                                commissionRate: Number(e.target.value),
                              })
                            }
                            placeholder="Custom %"
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 font-mono text-sm font-bold text-neutral-900 focus:border-neutral-900 focus:outline-none"
                          />
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-neutral-300/80">
                        <span className="font-medium text-neutral-600">
                          Subtotal: {currency}
                          {lineTotal.toLocaleString()}
                        </span>
                        <span className="font-mono font-bold text-emerald-700">
                          +{currency}
                          {lineCommission.toLocaleString()} ({item.commissionRate}%)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addInvoiceItem}
                className="btn-3d-pearl w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Material / Product</span>
              </button>

              <div className="rounded-2xl border border-neutral-300 bg-white/80 p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-neutral-600">
                    Total Client Invoice ({invoiceLineItems.length}{" "}
                    {invoiceLineItems.length === 1 ? "item" : "items"}):
                  </span>
                  <span className="font-mono font-bold text-neutral-900">
                    {currency}
                    {modalInvoiceTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-neutral-600">
                    Total Partner Commission:
                  </span>
                  <span className="font-mono font-black text-emerald-700">
                    {currency}
                    {modalTotalCommission.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                  <FileText className="w-3.5 h-3.5" />
                </span>
                <span>
                  {submitting ? "Creating Invoice..." : "Create Invoice"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL B: STEP 2 — MARK CLIENT INVOICE AS PAID */}
      {paymentTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
          <div
            style={lightCard3D}
            className="w-full sm:max-w-md rounded-t-[30px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 max-h-[92dvh] overflow-y-auto text-neutral-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-neutral-900">
                  Step 2: Confirm Client Payment
                </h3>
                <p className="text-xs text-neutral-600 truncate">
                  {paymentTarget.businessName}
                </p>
              </div>
              <button
                onClick={() => setPaymentTarget(null)}
                aria-label="Close modal"
                className="btn-3d-pearl flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1">
                  Amount Paid by Client ({currency}) *
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-lg font-mono font-black text-neutral-900 focus:border-neutral-900 focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-neutral-300 bg-white/80 p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-neutral-600">
                    Affiliate Credited:
                  </span>
                  <span className="font-bold text-neutral-900">
                    {paymentTarget.affiliateName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-neutral-600">
                    {settings.defaultCommissionRate}% Added to Their Balance:
                  </span>
                  <span className="font-mono text-sm font-black text-emerald-700">
                    +{currency}
                    {Math.round(
                      (Number(payAmount) * settings.defaultCommissionRate) / 100
                    ).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-3d-obsidian w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-5 text-xs font-extrabold cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-7 w-7 items-center justify-center rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </span>
                <span>
                  {submitting
                    ? "Confirming..."
                    : `Confirm Paid & Credit ${settings.defaultCommissionRate}%`}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
