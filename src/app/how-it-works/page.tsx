"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Fingerprint,
  Users,
  Briefcase,
  ShieldCheck,
  DollarSign,
  Headphones,
  FileText,
  Layers,
  Award,
} from "lucide-react";
import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";

const journeyStages = [
  {
    step: "01",
    title: "Apply to Become a Partner",
    desc: "Tell us about your business, professional background, and the client opportunities you can access across our three businesses.",
  },
  {
    step: "02",
    title: "Get Equipped",
    desc: "Receive your partner identification, dashboard access, product information, commercial guidelines, and opportunity-tracking tools.",
  },
  {
    step: "03",
    title: "Identify Opportunities",
    desc: "Spot organisations that need premium card products, corporate identity solutions, or bespoke brand experiences.",
  },
  {
    step: "04",
    title: "Introduce Prospective Clients",
    desc: "Register and introduce prospective clients through your designated partner channel or unique tracking link, or click on the share icon to share directly to the client.",
  },
  {
    step: "05",
    title: "We Develop & Deliver",
    desc: "Xtreme Cardz, Identifine, and Xtreme Cr8tivity engage the prospective client, handle consultation, proposals, pricing, production, and delivery.",
  },
  {
    step: "06",
    title: "Earn Your Commercial Reward",
    desc: "Receive your agreed commercial reward when qualifying business is successfully paid and completed, in line with our commission policy.",
  },
];

const businesses = [
  {
    num: "01",
    name: "XTREME CARDZ",
    category: "Card Product Partnership",
    subtitle: "Premium card products and specialised card solutions.",
    desc: "Metal cards, plastic cards, employee ID cards, executive business cards, smart NFC cards, access control cards, and specialised card applications.",
    Icon: CreditCard,
    href: "/products/xtremecardz",
  },
  {
    num: "02",
    name: "IDENTIFINE",
    category: "Identity Solutions Partnership",
    subtitle: "Identity strategy, design and solutions.",
    desc: "Identity consultation, corporate identity design, identity creation, smart digital identity integration, and organisational identity experience.",
    Icon: Fingerprint,
    href: "/#products",
  },
  {
    num: "03",
    name: "XTREME CR8TIVITY (CR8)",
    category: "Design & Corporate Solutions",
    subtitle: "Design, innovation and bespoke corporate solutions.",
    desc: "Corporate memorabilia, bespoke diaries, journals, notebooks, creative design, industrial innovation, and customised brand experiences.",
    Icon: Layers,
    href: "/products/cr8",
  },
];

const partnerCategories = [
  {
    partner: "HR professionals & consultants",
    opportunities: "Employee ID cards, identity solutions, onboarding packs and staff credentials",
  },
  {
    partner: "Recruitment companies",
    opportunities: "New employee identification and corporate welcome kit requirements",
  },
  {
    partner: "Branding & design agencies",
    opportunities: "Corporate identity projects, executive business cards and bespoke brand merchandise",
  },
  {
    partner: "IT & access-control companies",
    opportunities: "Smart NFC/RFID cards and compatible facility access solutions",
  },
  {
    partner: "Business consultants",
    opportunities: "Corporate identity systems, card requirements, memorabilia and executive products",
  },
  {
    partner: "Procurement consultants",
    opportunities: "Corporate diaries, journals, branded products and recurring staff card supplies",
  },
  {
    partner: "Event & membership organisations",
    opportunities: "Membership cards, VIP passes, access credentials and commemorative event memorabilia",
  },
  {
    partner: "Marketing agencies & corporate service providers",
    opportunities: "Brand experiences, promotional products, identity solutions and recurring enterprise orders",
  },
];

const earningDetails = [
  {
    title: "Opportunity Attribution",
    desc: "Every opportunity introduced via your unique partner link, referral code, or Partner Dashboard lead form is permanently tagged to your partner ID.",
  },
  {
    title: "Reward Calculation",
    desc: "Commercial rewards are calculated as an agreed percentage of the verified invoice value across Standard, Premium, High-Margin, and Custom project tiers.",
  },
  {
    title: "Across All Three Businesses",
    desc: "Reward tiers vary by product line and engagement level, whether you introduce a card order (Xtreme Cardz), an identity project (Identifine), or a bespoke CR8 suite.",
  },
  {
    title: "When Rewards Become Payable",
    desc: "Commission is credited to your partner wallet as soon as the client's invoice payment (deposit or full settlement) is confirmed on our official invoice system.",
  },
  {
    title: "Withdrawal Threshold & Payouts",
    desc: "Withdraw your earned balance directly to your Nigerian bank account once you meet the minimum withdrawal threshold, with transparent status tracking in your dashboard.",
  },
  {
    title: "Repeat Business & Active Accounts",
    desc: "Partners who introduce repeat-buying corporate accounts or actively co-develop enterprise opportunities qualify for structured Professional and Strategic partner tiers.",
  },
];

const supportItems = [
  "Comprehensive product and solution information across all three businesses",
  "Ready-to-use sales presentation decks and pitch materials",
  "Partner-specific opportunity tracking, attribution, and invoice visibility",
  "Access to an assigned partner support contact",
  "Pricing guidance, scoping, and custom proposal assistance",
  "Product samples and live demonstrations where appropriate",
  "Co-branded and digital marketing materials",
  "Regular updates on new products, editions, and commercial opportunities",
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col selection:bg-[#F59E0B] selection:text-black">
      <MarketingNav />

      <main className="flex-1 pt-16 sm:pt-20">
        {/* 1. HERO HEADER */}
        <section className="pt-8 sm:pt-12 pb-20 sm:pb-24 px-4 sm:px-6 bg-white">
          <div className="mx-auto max-w-4xl text-center space-y-8">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-black leading-[1.06]">
              How The Partner Network Works
            </h1>

            <div
              style={{ backgroundColor: "#F7F7F5", color: "#000000" }}
              className="mx-auto max-w-3xl rounded-3xl border border-neutral-200/80 px-6 py-7 sm:px-10 sm:py-9 flex flex-col gap-5 text-center shadow-sm"
            >
              <p className="text-lg sm:text-2xl text-black font-medium leading-snug">
                You bring the relationships. We bring the solutions. Together, we create value.
              </p>
              <p className="text-sm sm:text-base md:text-[17px] text-neutral-700 leading-relaxed">
                Our Partner Network spans Xtreme Cardz, Identifine, and Xtreme Cr8tivity (CR8), connecting professionals and businesses to commercial opportunities across premium card products, identity solutions, and bespoke corporate design.
              </p>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                You don&apos;t need to manufacture cards, manage production, or develop identity solutions yourself. We provide the expertise, products, infrastructure, and fulfilment.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/portal?tab=register"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white px-8 py-3.5 text-sm font-semibold shadow-md transition hover:scale-[1.02]"
              >
                <span>Become a Partner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-black px-8 py-3.5 text-sm font-semibold transition"
              >
                <span>View Partner Rewards</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. THE 6-STAGE PARTNERSHIP JOURNEY */}
        <section
          data-dark="true"
          className="py-20 sm:py-28 px-4 sm:px-6 bg-black text-white border-b border-white/10"
        >
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
              <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-white">
                The Partnership Journey
              </h2>
              <p className="text-base sm:text-lg text-white/75">
                A structured commercial relationship, not just a referral link.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {journeyStages.map((stage) => (
                <div
                  key={stage.step}
                  data-light-card="true"
                  style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                  className="rounded-3xl border border-neutral-200 bg-white hover:border-[#F59E0B] p-7 sm:p-8 shadow-xl transition-all"
                >
                  <div className="mb-3">
                    <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#D97706]">
                      Stage {stage.step}
                    </span>
                  </div>
                  <h3 style={{ color: "#000000" }} className="text-xl sm:text-2xl font-bold !text-black mb-3 leading-snug">
                    {stage.title}
                  </h3>
                  <p style={{ color: "#4B5563" }} className="text-base !text-neutral-600 leading-relaxed">{stage.desc}</p>
                </div>
              ))}
            </div>

            {/* Engagement levels callout */}
            <div className="mt-10 rounded-3xl border border-[#F59E0B]/25 bg-[#F59E0B]/[0.06] p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#FBBF24] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
                <Award className="w-4 h-4" />
                <span>Three Commercial Engagement Levels</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                <div>
                  <div className="font-semibold text-white mb-1">1. Referral Partner</div>
                  <p className="text-white/70 leading-relaxed">
                    Introduce a prospective client via your partner channel and let our team manage the full engagement from discovery to fulfilment.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-white mb-1">2. Qualified Opportunity Partner</div>
                  <p className="text-white/70 leading-relaxed">
                    Identify and warm-introduce verified corporate opportunities with clear project scope, timelines, and decision-maker access.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-white mb-1">3. Strategic Account Partner</div>
                  <p className="text-white/70 leading-relaxed">
                    Actively participate alongside our team in developing and managing multi-project enterprise accounts under tailored commercial terms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. THREE BUSINESSES. THREE COMPLEMENTARY OPPORTUNITIES */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-neutral-200">
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14 space-y-3">
              <span
                style={{ backgroundColor: "#D3A22A", color: "#000000" }}
                className="inline-block rounded-full border border-[#D3A22A] bg-[#D3A22A] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-black shadow-sm"
              >
                What Partners Can Offer
              </span>
              <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-black leading-[1.12]">
                Three Businesses
                <br />
                Three Complementary Opportunities
              </h2>
              <p className="text-sm sm:text-base text-neutral-600">
                Each business retains its own products, pricing, and delivery excellence. Your partner account gives you a single gateway to introduce clients across all three.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {businesses.map(({ num, name, category, subtitle, desc, Icon, href }) => (
                <div
                  key={num}
                  data-dark="true"
                  style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                  className="rounded-3xl border border-white/15 bg-black p-7 sm:p-8 flex flex-col justify-between hover:shadow-2xl hover:border-[#F59E0B]/60 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="h-11 w-11 rounded-2xl bg-white/10 text-[#FBBF24] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        style={{ backgroundColor: "#D3A22A", color: "#000000" }}
                        className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#D3A22A] text-black border border-[#D3A22A]"
                      >
                        {category}
                      </span>
                    </div>
                    <h3 style={{ color: "#FFFFFF" }} className="text-xl sm:text-2xl font-semibold !text-white">{name}</h3>
                    <p style={{ color: "#FFFFFF" }} className="text-sm font-medium !text-white opacity-90 mt-2">{subtitle}</p>
                    <p style={{ color: "#D1D5DB" }} className="text-sm !text-neutral-300 leading-relaxed mt-3">{desc}</p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-white/15">
                    <Link
                      href={href}
                      style={{ color: "#FFFFFF" }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold !text-white hover:text-[#FBBF24] transition"
                    >
                      <span>View Offerings</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. WHO CAN BECOME A PARTNER? */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-[#F8F9FA] border-b border-neutral-200">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl mb-10 sm:mb-12 space-y-3">
              <span
                style={{ backgroundColor: "#D3A22A", color: "#000000" }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D3A22A] bg-[#D3A22A] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black shadow-sm"
              >
                <Users className="w-3.5 h-3.5 text-black" />
                <span className="text-black">Who This Is For</span>
              </span>
              <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-black">
                Who Can Become a Partner?
              </h2>
              <p className="text-sm sm:text-base text-neutral-600">
                Professionals, consultants, and organisations who already advise or serve corporate decision-makers. This is not an exclusive list.
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm max-w-3xl">
              <div className="bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] px-6 py-4">
                <div>Potential Partners</div>
              </div>
              <div className="divide-y divide-neutral-200">
                {partnerCategories.map((row) => (
                  <div
                    key={row.partner}
                    className="bg-white px-6 py-4 hover:bg-neutral-50 transition flex items-center gap-3"
                  >
                    <Briefcase className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span className="font-semibold text-sm sm:text-base text-black">
                      {row.partner}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOW DO PARTNERS EARN? */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-neutral-200">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <span
                  style={{ backgroundColor: "#D3A22A", color: "#000000" }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D3A22A] bg-[#D3A22A] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black shadow-sm"
                >
                  <DollarSign className="w-3.5 h-3.5 text-black" />
                  <span className="text-black">Commercial Terms</span>
                </span>
                <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-black">
                  How Do Partners Earn?
                </h2>
                <p className="text-sm sm:text-base text-neutral-600">
                  Clear attribution, transparent invoice tracking, and straightforward payouts. Nothing left vague.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white px-6 py-3 text-xs sm:text-sm font-semibold transition"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Commission Tiers</span>
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-black px-6 py-3 text-xs sm:text-sm font-semibold transition"
                >
                  <Layers className="w-4 h-4" />
                  <span>Read Partner Guide</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {earningDetails.map((item) => (
                <div
                  key={item.title}
                  className="rounded-3xl border border-neutral-200 bg-[#FAFAFB] p-6 sm:p-7 space-y-2.5"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-black">{item.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. WHAT SUPPORT DO PARTNERS RECEIVE? */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-[#F8F9FA] border-b border-neutral-200">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <span
                  style={{ backgroundColor: "#D3A22A", color: "#000000" }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D3A22A] bg-[#D3A22A] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-black shadow-sm"
                >
                  <Headphones className="w-3.5 h-3.5 text-black" />
                  <span className="text-black">Partner Enablement</span>
                </span>
                <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-black leading-[1.08]">
                  What Support Do Partners Receive?
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  You are never left on your own after signing up. Our commercial and technical teams back you from initial client introduction through final delivery.
                </p>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-2xl px-4 py-3">
                  <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                  <span>Full consultation, production &amp; fulfilment handled by our team.</span>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {supportItems.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-neutral-200 bg-white p-5 flex items-start gap-3 shadow-sm"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                    <span className="text-sm text-neutral-800 leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. BOTTOM CTA BANNER */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
          <div className="mx-auto max-w-5xl">
            <div className="rounded-3xl bg-[#0E0E10] text-white p-8 sm:p-14 text-center space-y-5 shadow-2xl border border-white/10">
              <h2 className="text-3xl sm:text-5xl font-normal tracking-tight text-white leading-[1.08]">
                YOUR NETWORK HAS VALUE.
                <br />
                LET&apos;S CREATE MORE OF IT.
              </h2>
              <p className="text-sm sm:text-base text-white/75 max-w-2xl mx-auto">
                Join the Identifine Partner Network across Xtreme Cardz, Identifine, and Xtreme Cr8tivity.
              </p>
              <div className="pt-2">
                <Link
                  href="/portal?tab=register"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D3A22A] hover:bg-[#DFB13E] text-black px-9 py-4 text-sm font-bold shadow-lg transition hover:scale-105"
                >
                  <span>BECOME A PARTNER</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
