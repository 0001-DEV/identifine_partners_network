"use client";

import React from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Download } from "lucide-react";

export default function SystemGuidePage() {
  return (
    <div
      className="min-h-screen bg-[#070708] py-10 px-4 sm:px-6"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', 'Segoe UI', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Action Bar (Hidden in PDF Print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-neutral-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Site</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="/api/guide-pdf"
              download="Identifine_Partner_Network_Guide.pdf"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold text-black hover:bg-[#FBBF24] transition shadow-lg"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Now</span>
            </a>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-neutral-800 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Save / Print PDF</span>
            </button>
          </div>
        </div>

        {/* Clean, Bold, Structured Executive Document Sheet */}
        <div className="rounded-3xl bg-white text-neutral-900 p-8 sm:p-14 shadow-2xl space-y-9">
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-black pb-7">
            <div className="space-y-2">
              <img
                src="/identifine_logo_dark.webp"
                alt="Identifine"
                className="h-12 w-auto object-contain"
              />
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-black pt-2">
                Identifine Partner Network: How It Works
              </h1>
              <p className="text-sm sm:text-base font-semibold text-neutral-600">
                Official Step-by-Step Guide for Partners, Clients &amp; Administrators
              </p>
            </div>

            <div className="self-start sm:self-center rounded-2xl bg-black text-white px-5 py-3 text-center shrink-0">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#F59E0B]">
                REWARD TIERS
              </div>
              <div className="text-xl sm:text-2xl font-black mt-0.5 text-white">
                5% / 7% / 10%
              </div>
            </div>
          </div>

          {/* Section 1: The Big Idea */}
          <div
            style={{ backgroundColor: "#F7F7F5", color: "#000000" }}
            className="rounded-2xl border-2 border-[#F59E0B] bg-[#F7F7F5] text-black p-6 sm:p-7 shadow-sm"
          >
            <div
              style={{ color: "#000000" }}
              className="text-xs font-extrabold uppercase tracking-widest text-black"
            >
              1. THE BIG IDEA IN ONE SENTENCE
            </div>
            <p
              style={{ color: "#000000" }}
              className="text-base sm:text-lg font-bold text-black mt-2 leading-relaxed"
            >
              Partners sign up to get a personal Partner Code, introduce clients
              across Xtreme Cardz, Identifine, and Xtreme Cr8tivity (CR8), earn
              5% to 10% (or Custom Deal %) on paid invoices, and withdraw
              directly to their bank once earnings reach ₦20,000.
            </p>
          </div>

          {/* Section 2: The 3 Roles in the System */}
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-black border-b-2 border-neutral-200 pb-2">
              2. The 3 Roles in the System
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border-2 border-neutral-200 bg-neutral-50 p-5 space-y-1.5">
                <div className="inline-block rounded-full bg-[#F59E0B] text-black px-3 py-1 text-xs font-extrabold uppercase">
                  1. The Partner
                </div>
                <div className="text-base font-extrabold text-black pt-1">
                  The Introducer
                </div>
                <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                  Signs up to earn{" "}
                  <strong className="font-extrabold text-black">
                    5% (Standard), 7% (Premium), 10% (Luxury), or Custom %
                  </strong>{" "}
                  commission by introducing paying clients across all 3 businesses.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-neutral-200 bg-neutral-50 p-5 space-y-1.5">
                <div className="inline-block rounded-full bg-[#F59E0B] text-black px-3 py-1 text-xs font-extrabold uppercase">
                  2. The Client
                </div>
                <div className="text-base font-extrabold text-black pt-1">
                  Prospective Customer
                </div>
                <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                  A person or organisation purchasing cards, identity systems,
                  or bespoke corporate memorabilia using a Partner&apos;s{" "}
                  <strong className="font-extrabold text-black">
                    Partner Code
                  </strong>{" "}
                  or referral link.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-neutral-200 bg-neutral-50 p-5 space-y-1.5">
                <div className="inline-block rounded-full bg-[#F59E0B] text-black px-3 py-1 text-xs font-extrabold uppercase">
                  3. The Admin
                </div>
                <div className="text-base font-extrabold text-black pt-1">
                  Identifine Network Team
                </div>
                <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                  Chats with the client on WhatsApp, creates tiered invoices,
                  marks payments received, and transfers partner payouts
                  directly to bank.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Commission Tiers */}
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-black border-b-2 border-neutral-200 pb-2">
              3. Commission Tiers Across All 3 Businesses
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  name: "Standard",
                  rate: "5%",
                  desc: "Plastic IDs, PVC badges, lanyards & accessories",
                },
                {
                  name: "Premium",
                  rate: "7%",
                  desc: "Staff ID rollouts, Access Control, CR8 & Identifine",
                },
                {
                  name: "Luxury",
                  rate: "10%",
                  desc: "24K Gold & Metal NFC cards, Executive gift suites",
                },
                {
                  name: "Custom Deal",
                  rate: "Agreed %",
                  desc: "Enterprise & strategic multi-department tenders",
                },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className="rounded-2xl border-2 border-neutral-200 bg-white p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                      {tier.name}
                    </span>
                    <span className="text-sm font-black text-[#D97706]">
                      {tier.rate}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-neutral-700 leading-relaxed">
                    {tier.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Step-by-Step Workflow */}
          <div className="space-y-5">
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-black border-b-2 border-neutral-200 pb-2">
              4. Step-by-Step: How a Deal Happens
            </h2>

            <div className="space-y-4">
              {/* STEP 1 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    1
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    The Partner Signs Up &amp; Gets a Personal Partner Code
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    Clicks{" "}
                    <strong className="font-extrabold text-black">
                      Become a Partner
                    </strong>
                    , selects focus areas (Xtreme Cardz, Identifine, Xtreme
                    Cr8tivity) and profile type, then completes their details.
                  </li>
                  <li>
                    Receives a personal Partner Dashboard, unique{" "}
                    <strong className="font-extrabold text-black">
                      Partner Code
                    </strong>{" "}
                    (e.g. <strong className="font-black">JOSHUA-842</strong>),
                    and shareable tracking link.
                  </li>
                  <li>
                    Saves their Nigerian{" "}
                    <strong className="font-extrabold text-black">
                      Bank Name, 10-digit Account Number, and Account Name
                    </strong>{" "}
                    for receiving direct bank payouts.
                  </li>
                </ul>
              </div>

              {/* STEP 2 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    2
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    Introducing a Client (Code, Link or Share Icon) &amp; 90-Day Lock
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    Client clicks{" "}
                    <strong className="font-extrabold text-black">
                      &ldquo;Were you referred? Enter Referral Code&rdquo;
                    </strong>
                    , enters <strong className="font-black">JOSHUA-842</strong>{" "}
                    and their Name / Business Name, or clicks the Partner&apos;s
                    shared link via the Share icon.
                  </li>
                  <li>
                    Automatically locks that client under the Partner with a{" "}
                    <strong className="font-extrabold text-black">
                      90-day First-Touch Attribution Lock
                    </strong>{" "}
                    (matched across Business Name, Phone, or Email).
                  </li>
                  <li>
                    Opens WhatsApp directly to the Identifine Network desk (
                    <strong className="font-black">09030001851</strong>) with
                    the Partner&apos;s referral code pre-filled.
                  </li>
                </ul>
              </div>

              {/* STEP 3 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    3
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    Team Chats With Client &amp; Admin Creates the Tiered Invoice
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    Our team chats with the client on WhatsApp (
                    <strong className="font-black">09030001851</strong>) and
                    agrees on the product or service and deal value (e.g.{" "}
                    <strong className="font-black">₦500,000</strong>).
                  </li>
                  <li>
                    Admin opens{" "}
                    <strong className="font-extrabold text-black">
                      Admin Control Center → Client Invoices → Create Invoice
                    </strong>{" "}
                    and selects the product/tier (Standard 5%, Premium 7%,
                    Luxury 10%, or Custom Deal %).
                  </li>
                  <li>
                    The Partner&apos;s dashboard immediately updates to display
                    the Client Billed amount, tier tag, and Expected Commission.
                  </li>
                </ul>
              </div>

              {/* STEP 4 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    4
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    The Client Pays &amp; the Partner&apos;s Wallet Is Credited Automatically
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    Once the client completes payment, Admin clicks{" "}
                    <strong className="font-extrabold text-black">
                      Mark Paid
                    </strong>{" "}
                    on that invoice in the Admin Portal.
                  </li>
                  <li>
                    The system automatically computes the exact tier commission
                    (e.g. 7% = ₦35,000 or 10% = ₦50,000) and credits the
                    Partner&apos;s wallet balance immediately.
                  </li>
                </ul>
              </div>

              {/* STEP 5 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    5
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    The Progress Bar &amp; Withdrawal Unlock at ₦20,000
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    Inside the Partner Dashboard (
                    <strong className="font-extrabold text-black">
                      My Payouts
                    </strong>
                    ), the Minimum Withdrawal Progress Bar is set to{" "}
                    <strong className="font-black">₦20,000</strong> (Gold under
                    50%, Green at 50% and above).
                  </li>
                  <li>
                    Below ₦20,000 the Request Withdrawal button stays locked;
                    once balance reaches{" "}
                    <strong className="font-extrabold text-black">
                      ₦20,000 or more
                    </strong>
                    , withdrawals unlock immediately.
                  </li>
                </ul>
              </div>

              {/* STEP 6 */}
              <div className="rounded-2xl border-2 border-neutral-200 p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-[#F59E0B] font-black text-sm">
                    6
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-black">
                    Direct Bank Payout to the Partner (Within 3 Working Hours)
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base font-medium text-neutral-800 list-disc pl-6">
                  <li>
                    When the Partner clicks{" "}
                    <strong className="font-extrabold text-black">
                      Request Withdrawal
                    </strong>
                    , their request appears in{" "}
                    <strong className="font-extrabold text-black">
                      Admin Portal → Withdrawals
                    </strong>{" "}
                    (credited within 3 working hours).
                  </li>
                  <li>
                    Admin clicks{" "}
                    <strong className="font-extrabold text-black">
                      Copy Account No
                    </strong>
                    , transfers directly from their banking app to the
                    Partner&apos;s saved Nigerian bank account, and clicks{" "}
                    <strong className="font-extrabold text-black">
                      Confirm Transferred
                    </strong>
                    .
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
