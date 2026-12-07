"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import {
  DollarSign,
  ArrowRight,
  ShieldCheck,
  FileText,
  Landmark,
  Zap,
} from "lucide-react";

export default function PricingEarningsPage() {
  const [salesInput, setSalesInput] = useState<string>("500000");
  const [selectedTier, setSelectedTier] = useState<
    "STANDARD" | "PREMIUM" | "LUXURY" | "CUSTOM"
  >("PREMIUM");
  const [customRate, setCustomRate] = useState<string>("8");
  const [expandedTerms, setExpandedTerms] = useState<Record<number, boolean>>({});

  const activeRate =
    selectedTier === "STANDARD"
      ? 5
      : selectedTier === "PREMIUM"
      ? 7
      : selectedTier === "LUXURY"
      ? 10
      : Math.max(0, Math.min(30, Number(customRate) || 0));

  const activeTierLabel =
    selectedTier === "STANDARD"
      ? "Standard (5%)"
      : selectedTier === "PREMIUM"
      ? "Premium (7%)"
      : selectedTier === "LUXURY"
      ? "Luxury (10%)"
      : `Custom (${activeRate}%)`;

  const cleanSalesNum = Number(salesInput.replace(/[^0-9]/g, "")) || 0;
  const calculatedCommission = Math.round((cleanSalesNum * activeRate) / 100);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const toggleTerm = (idx: number) => {
    setExpandedTerms((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const exampleAmounts = [100000, 500000, 1000000, 5000000];
  const exampleTable = exampleAmounts.map((amt) => ({
    sales: `₦${amt.toLocaleString()}`,
    commission: `₦${Math.round((amt * activeRate) / 100).toLocaleString()}`,
  }));

  return (
    <div className="min-h-screen bg-[#121214] text-white flex flex-col selection:bg-[#F59E0B] selection:text-black transition-colors duration-200">
      <MarketingNav />

      <main className="flex-1">
        {/* =========================================================================
            1. HERO: EARNINGS & COMMISSION (7.5%)
           ========================================================================= */}
        <section className="py-16 md:py-20 border-b border-white/10 bg-[#121214] relative overflow-hidden">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-normal text-white tracking-tight leading-[1.05]">
                Partner Rewards
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 font-medium max-w-2xl mx-auto">
                Commission and commercial terms across Xtreme Cardz, Identifine, and Xtreme Cr8tivity (CR8).
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. PARTNER REWARDS: COMMISSION & COMMERCIAL TERMS (MOVED UP!)
           ========================================================================= */}
        <section className="py-16 md:py-20 bg-white text-neutral-900 border-b border-neutral-200">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal text-black tracking-tight leading-[1.08]">
                Commission &amp; Commercial Terms
              </h2>
              <p className="text-sm sm:text-base text-neutral-600">
                Everything partners need to know about attribution, reward tiers, payouts, and repeat business.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {[
                {
                  title: "How opportunities are attributed",
                  desc: "Partner Network ensures that partners receive recognition and protection for genuine business opportunities they introduce across CR8, Xtreme Cardz and Identifine.",
                  fullDetails: (
                    <div className="space-y-3 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p>
                        Partner Network ensures that partners receive recognition and protection for genuine business opportunities they introduce across CR8, Xtreme Cardz and Identifine.
                      </p>
                      <div>
                        <strong className="text-black block">1. Opportunity Qualification</strong>
                        Partners can receive attribution for direct client introductions, identifying business needs, facilitating meetings, professional referrals and strategic business opportunities.
                      </div>
                      <div>
                        <strong className="text-black block">2. Opportunity Registration</strong>
                        All opportunities must be registered on the Partner Network platform with the client&apos;s details, relevant business, identified requirement and supporting information. The platform serves as the official record of ownership.
                      </div>
                      <div>
                        <strong className="text-black block">3. Approval and Attribution</strong>
                        The relevant business reviews each submission and confirms whether it is accepted, declined or requires additional information. The proposed review period is three working days.
                      </div>
                      <div>
                        <strong className="text-black block">4. Multiple Partners and Existing Clients</strong>
                        Priority ordinarily goes to the first valid registration, subject to evidence of earlier introductions. Existing clients are not automatically excluded; new projects, departments or requirements introduced by a partner may qualify for attribution.
                      </div>
                      <div>
                        <strong className="text-black block">5. Opportunity Protection</strong>
                        Accepted opportunities receive an initial protection period of 120 days, with a possible 60-day extension where progress is demonstrated. Opportunities inactive for 45 days may be reviewed.
                      </div>
                      <div>
                        <strong className="text-black block">6. Cross-Business Opportunities</strong>
                        Where an introduction to one business generates additional opportunities across the other businesses, the original partner retains recognition for their contribution.
                      </div>
                      <div>
                        <strong className="text-black block">7. Partner Collaboration and Repeat Business</strong>
                        Partners who jointly generate opportunities may share attribution through documented agreements. Additional orders and new requirements are handled under the applicable repeat-business policy.
                      </div>
                      <div>
                        <strong className="text-black block">8. Disputes and Transparency</strong>
                        Partners can challenge attribution decisions through a formal review process, with a proposed resolution period of 10 working days. They should also have dashboard access to monitor their registered opportunities, progress and commercial outcomes.
                      </div>
                      <div className="rounded-2xl bg-neutral-100 p-3.5 border border-neutral-200">
                        <strong className="text-black block mb-1">Guiding Principle</strong>
                        A partner should not lose recognition for a genuine business opportunity simply because another person handles the client relationship or closes the sale.
                      </div>
                      <p className="italic text-neutral-500 text-[11px]">
                        All proposed timelines and arrangements are subject to management approval.
                      </p>
                    </div>
                  ),
                },
                {
                  title: "How commission or commercial rewards are calculated",
                  desc: "Rewards are calculated as an agreed percentage of the verified official client invoice: Standard (5%), Premium (7%), Luxury (10%), or an agreed Custom Deal percentage.",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p><strong className="text-black">Standard (5%):</strong> Applied to core everyday card products and accessories.</p>
                      <p><strong className="text-black">Premium (7%):</strong> Applied to smart NFC cards, Duplex/De-Titan cards, Plastic Business Cards, and Brand Identity Systems.</p>
                      <p><strong className="text-black">Luxury (10%):</strong> Reserved tier for upcoming ultra-luxury editions.</p>
                      <p><strong className="text-black">Custom Deal:</strong> Negotiated percentage agreed in advance with Admin for bespoke enterprise or Xtreme Cr8tivity (CR8) commissions.</p>
                    </div>
                  ),
                },
                {
                  title: "Whether rewards differ between card products and identity projects",
                  desc: "Yes. Everyday card and accessory items fall under Standard (5%), while smart NFC cards and Brand Identity Systems earn Premium (7%).",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p><strong className="text-black">Standard (5%) Products:</strong> Business Card with QR Code, Plastic ID Card, Card Holder / Lanyard, Generic / Swift Pack Metal ID / Membership Cards, and Customized Metal ID / Membership Cards.</p>
                      <p><strong className="text-black">Premium (7%) Products:</strong> Duplex Card Lite, Smart Business Card (NFC + QR Code), Duplex Card (NFC + QR Code), De-Titan Card (NFC + QR Code), Plastic Business Card, and Brand Identity System.</p>
                    </div>
                  ),
                },
                {
                  title: "When a commission becomes payable",
                  desc: "Commission is credited directly to your live Partner Dashboard wallet as soon as the referred client's payment is confirmed on their official invoice.",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p>Whether a client pays a verified deposit or settles their full invoice, your proportional commission is logged transparently on your Partner Dashboard alongside the client&apos;s tier tag (Standard, Premium, Luxury, or Custom).</p>
                    </div>
                  ),
                },
                {
                  title: "Minimum withdrawal thresholds",
                  desc: "Once your available wallet balance reaches ₦20,000, you can submit a withdrawal request directly from your Partner Dashboard.",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p>The minimum withdrawal threshold is ₦20,000 per request. Earnings below ₦20,000 remain safely stored in your partner wallet and accumulate across referrals until unlocked.</p>
                    </div>
                  ),
                },
                {
                  title: "Payment frequency and methods",
                  desc: "Approved withdrawals are paid directly into your registered Nigerian commercial or digital bank account via secure bank transfer.",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p>Add or update your 10-digit bank account details anytime inside your Partner Dashboard. Once a withdrawal request is approved by Admin, payouts are transferred directly to your bank account with a payment reference recorded in your history.</p>
                    </div>
                  ),
                },
                {
                  title: "What happens when a client makes repeat purchases",
                  desc: "Attributable repeat orders from clients you introduced remain eligible for ongoing commercial rewards under our repeat-business policy.",
                  fullDetails: (
                    <div className="space-y-2 pt-3 border-t border-neutral-200 text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                      <p>When a client you introduced places repeat orders or expands into another participating business (Xtreme Cardz, Identifine, or Xtreme Cr8tivity), your ongoing commercial reward is governed by your active partner tier and repeat-business terms.</p>
                    </div>
                  ),
                },
              ].map((item, idx) => {
                const isOpen = !!expandedTerms[idx];
                return (
                  <div
                    key={item.title}
                    className={`rounded-3xl border border-neutral-200 bg-[#FAFAFB] p-6 sm:p-7 flex flex-col justify-between gap-4 ${
                      idx === 0 && isOpen ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="space-y-2">
                      <h3 className="text-base sm:text-lg font-bold text-black">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                        {item.desc}
                      </p>
                      {isOpen && item.fullDetails}
                    </div>

                    <div className="flex justify-start pt-1">
                      <button
                        type="button"
                        onClick={() => toggleTerm(idx)}
                        style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black hover:bg-neutral-800 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        <span>{isOpen ? "See Less" : "See More"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. TWO BIG STAT CARDS (5% / 7% / 10% & ₦20,000)
           ========================================================================= */}
        <section className="py-10 bg-[#F8F9FA] text-neutral-900 border-b border-neutral-300/60">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card 1: Commission Rate */}
              <div className="rounded-3xl border border-neutral-300/80 bg-white p-8 text-center space-y-2 shadow-sm">
                <div className="text-sm font-bold text-neutral-600">
                  Commission Tiers
                </div>
                <div className="text-4xl sm:text-5xl font-black text-[#D97706] tracking-tight">
                  5% / 7% / 10%
                </div>
                <div className="text-xs text-neutral-500 font-medium">
                  Standard (5%) • Premium (7%) • Luxury (10%) • Custom Deal
                </div>
              </div>

              {/* Card 2: Minimum Withdrawal */}
              <div className="rounded-3xl border border-neutral-300/80 bg-white p-8 text-center space-y-2 shadow-sm">
                <div className="text-sm font-bold text-neutral-600">
                  Minimum Withdrawal
                </div>
                <div className="text-5xl sm:text-6xl font-black text-[#D97706] tracking-tight">
                  ₦20,000
                </div>
                <div className="text-xs text-neutral-500 font-medium">
                  per request
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. ESTIMATE YOUR EARNINGS (TIER DROPDOWN + CALCULATOR + TABLE)
           ========================================================================= */}
        <section className="py-16 md:py-20 bg-[#F8F9FA] text-neutral-900 border-b border-neutral-300/60">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-1">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal text-neutral-950 tracking-tight leading-[1.05]">
                Estimate Your Earnings
              </h2>
              <p className="text-sm text-neutral-600">
                Select a product tier and enter a sales amount to see your potential commission.
              </p>
            </div>

            {/* Tier Dropdown + Sales Input + Calculate Form */}
            <form
              onSubmit={handleCalculate}
              className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <select
                value={selectedTier}
                onChange={(e) =>
                  setSelectedTier(
                    e.target.value as "STANDARD" | "PREMIUM" | "LUXURY" | "CUSTOM"
                  )
                }
                style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                className="rounded-xl border border-neutral-300 bg-white text-black px-4 py-3 text-sm font-semibold outline-none focus:border-black cursor-pointer"
              >
                <option value="STANDARD">Standard (5%)</option>
                <option value="PREMIUM">Premium (7%)</option>
                <option value="LUXURY">Luxury (10%)</option>
                <option value="CUSTOM">Custom Deal (%)</option>
              </select>

              {selectedTier === "CUSTOM" && (
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={30}
                  value={customRate}
                  onChange={(e) => setCustomRate(e.target.value)}
                  placeholder="Rate %"
                  style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                  className="w-full sm:w-28 rounded-xl border border-neutral-300 bg-white text-black placeholder-neutral-500 px-3.5 py-3 text-sm font-mono font-bold outline-none focus:border-black"
                />
              )}

              <input
                type="text"
                value={salesInput}
                onChange={(e) => setSalesInput(e.target.value)}
                placeholder="Enter sales amount (₦)"
                style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                className="flex-1 rounded-xl border border-neutral-300 bg-white text-black placeholder-neutral-500 px-4 py-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-black/10 transition"
              />
              <button
                type="submit"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="rounded-xl bg-black hover:bg-neutral-800 text-white font-extrabold px-7 py-3 text-sm transition shadow-sm cursor-pointer border border-neutral-700"
              >
                Calculate
              </button>
            </form>

            {/* Calculator Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch max-w-4xl mx-auto">
              {/* Left Result Card */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-8 flex flex-col items-center justify-center text-center space-y-2 shadow-sm">
                <div className="text-xs sm:text-sm font-bold text-neutral-600">
                  Your Estimated Commission
                </div>
                <div className="text-4xl sm:text-5xl font-black text-neutral-950 font-mono">
                  ₦{calculatedCommission.toLocaleString()}
                </div>
                <div className="text-xs text-neutral-500 font-medium">
                  ({activeTierLabel} of your sales)
                </div>
              </div>

              {/* Right Example Earnings Table */}
              <div className="rounded-2xl border border-neutral-300/80 bg-white p-6 shadow-sm">
                <div className="font-extrabold text-sm text-neutral-900 mb-3">
                  Example Earnings ({activeTierLabel})
                </div>
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                      <tr>
                        <th className="py-2.5 px-4">Sales Amount</th>
                        <th className="py-2.5 px-4">Your Commission ({activeRate}%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 bg-white">
                      {exampleTable.map((row, idx) => (
                        <tr key={idx} className="hover:bg-neutral-50 transition">
                          <td className="py-2.5 px-4 font-mono font-medium text-neutral-900">{row.sales}</td>
                          <td className="py-2.5 px-4 font-mono font-bold text-emerald-700">{row.commission}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            5. HOW YOU GET PAID (3 STEPS + PAYSTACK BADGE)
           ========================================================================= */}
        <section className="py-16 md:py-24 bg-[#F8F9FA] text-neutral-900 border-b border-neutral-300/60">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal text-center text-neutral-950 tracking-tight leading-[1.05]">
              How You Get Paid
            </h2>

            {/* 3 Step Icons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706] shadow-sm">
                  <FileText className="w-8 h-8" />
                </div>
                <div className="text-xs font-bold text-neutral-500">1</div>
                <p className="text-sm font-bold text-neutral-900 max-w-[200px]">
                  Reach the minimum threshold (₦20,000)
                </p>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706] shadow-sm">
                  <Landmark className="w-8 h-8" />
                </div>
                <div className="text-xs font-bold text-neutral-500">2</div>
                <p className="text-sm font-bold text-neutral-900 max-w-[200px]">
                  Request a withdrawal
                </p>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706] shadow-sm">
                  <Zap className="w-8 h-8" />
                </div>
                <div className="text-xs font-bold text-neutral-500">3</div>
                <p className="text-sm font-bold text-neutral-900 max-w-[200px]">
                  Receive payment into your bank account
                </p>
              </div>
            </div>

            {/* Paystack Security Badge */}
            <div className="max-w-2xl mx-auto rounded-2xl bg-neutral-950 text-white p-5 flex items-center gap-4 shadow-xl">
              <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-[#F59E0B]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Withdrawals are processed securely via Paystack, with your safety and convenience in mind.
              </p>
            </div>
          </div>
        </section>

        {/* Quick CTA */}
        <section className="bg-[#121214] py-12 px-4 sm:px-6 text-center">
          <div className="mx-auto max-w-4xl space-y-4">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal text-white tracking-tight leading-[1.05]">
              Ready to Start Earning?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400">
              Join thousands of professionals introducing luxury NFC smart cards in Nigeria.
            </p>
            <div className="pt-2">
              <Link
                href="/portal?tab=register"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white border border-white/20 px-8 py-3.5 text-xs font-black shadow-lg transition hover:scale-105"
              >
                <span>Become an Affiliate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
