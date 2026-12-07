"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import {
  HelpCircle,
  Plus,
  Minus,
  MessageSquare,
  ArrowRight,
} from "lucide-react";

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<{ [key: number]: boolean }>({
    0: true,
  });

  const toggleItem = (idx: number) => {
    setOpenItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const faqItems = [
    {
      q: "What is the Identifine, Xtreme Cardz, and Xtreme Cr8tivity Partner Network?",
      a: "It is a commercial partner network that enables professionals, consultants, agencies, and business owners to earn agreed commercial rewards by introducing organisations to Xtreme Cardz (premium smart and metal cards), Identifine (corporate identity strategy, design, and solutions), and Xtreme Cr8tivity / CR8 (bespoke corporate memorabilia, diaries, journals, creative design, and brand experiences).",
    },
    {
      q: "Who can become a partner?",
      a: "Professionals and organisations with access to corporate decision makers, including HR professionals and consultants, recruitment firms, branding and design agencies, IT and access control companies, business and procurement consultants, event and membership organisations, and marketing agencies.",
    },
    {
      q: "Is registration free?",
      a: "Yes. Joining the Identifine Partner Network is 100% free with zero registration fees, zero subscription costs, and zero hidden deductions.",
    },
    {
      q: "What products and solutions can I introduce across Xtreme Cardz, Identifine, and Xtreme Cr8tivity?",
      a: "You can introduce opportunities across all three businesses: Xtreme Cardz (Duplex Card Lite, Business Cards with QR Code, Smart NFC Cards, De-Titan Cards, Plastic ID & Business Cards, Metal ID/Membership Cards, Lanyards & Holders), Identifine (Identity Strategy, Identity Design, Identity Solutions, Identity Creation & Experience, and Organisational Identity Solutions), and Xtreme Cr8tivity / CR8 (corporate memorabilia, bespoke diaries, journals, notebooks, and customised brand experiences).",
    },
    {
      q: "How do I introduce a prospective client?",
      a: "Once registered, you receive your unique Partner Code and personal referral link inside your Partner Dashboard. Share your code or link with prospective clients so every opportunity across Xtreme Cardz, Identifine, or Xtreme Cr8tivity is attributed directly to your Partner ID.",
    },
    {
      q: "How much commercial reward do I earn?",
      a: "Rewards depend on the product tier on the client's verified invoice: Standard items earn 5%, Premium items (including smart NFC cards and Brand Identity Systems) earn 7%, Luxury (reserved for upcoming luxury editions) earns 10%, and bespoke enterprise or Xtreme Cr8tivity (CR8) projects can be structured under agreed Custom Deal percentages.",
    },
    {
      q: "When is my reward approved and credited?",
      a: "Your commercial reward is credited to your live Partner Dashboard wallet immediately after the referred client's payment is confirmed on their official company invoice.",
    },
    {
      q: "How can I withdraw my earnings?",
      a: "Once your available balance reaches the active minimum withdrawal threshold, submit a withdrawal request from your Partner Dashboard. Approved payouts are transferred directly into your registered Nigerian bank account.",
    },
  ];

  return (
    <div style={{ backgroundColor: "#000000" }} className="min-h-screen text-white flex flex-col selection:bg-[#F59E0B] selection:text-black transition-colors duration-200">
      <MarketingNav />

      <main className="flex-1">
        {/* =========================================================================
            1. HERO: FREQUENTLY ASKED QUESTIONS (EXACT MATCH TO MOCKUP)
           ========================================================================= */}
        <section style={{ backgroundColor: "#000000" }} className="py-16 md:py-20 border-b border-white/10 relative overflow-hidden">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Left Title */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-6xl md:text-7xl font-normal text-white tracking-tight leading-[1.05]">
                  Frequently Asked Questions
                </h1>
                <p className="text-sm sm:text-base text-white font-medium">
                  Get answers to common questions about the Identifine, Xtreme Cardz, and Xtreme Cr8tivity Partner Network.
                </p>
              </div>

              {/* Right Hero Graphic: 3D Speech bubbles with question mark */}
              <div className="flex justify-center md:justify-end">
                <img
                  src="/images/products/faq-speech-bubbles.png"
                  alt="Frequently Asked Questions"
                  className="max-h-[180px] w-auto object-contain drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. 8 ACCORDION QUESTIONS (WHITE CLEAN SECTION FROM MOCKUP)
           ========================================================================= */}
        <section
          style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
          className="py-16 md:py-24 bg-white text-black border-b border-neutral-200"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {faqItems.map((item, idx) => {
                const isOpen = !!openItems[idx];
                return (
                  <div key={idx} className="py-4">
                    <button
                      onClick={() => toggleItem(idx)}
                      className="w-full flex items-center justify-between text-left py-2 gap-4 text-sm sm:text-base font-bold text-black hover:text-[#D97706] transition"
                    >
                      <span style={{ color: "#000000" }}>{item.q}</span>
                      <span className="text-[#D97706] shrink-0 h-6 w-6 rounded-full border border-neutral-200 flex items-center justify-center">
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div
                        style={{ color: "#000000" }}
                        className="pt-2 pb-3 text-xs sm:text-sm text-black leading-relaxed animate-[slideUpFade_0.3s_ease-out]"
                      >
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Support Callout Card */}
            <div className="mt-14 rounded-2xl bg-black text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex items-center gap-4 text-left">
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-[#F59E0B]">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Still have questions?
                  </h3>
                  <p className="text-xs sm:text-sm text-white">
                    Contact our support team for assistance.
                  </p>
                </div>
              </div>

              <a
                href="https://wa.me/2349030001851?text=Hello%20Identifine%2C%20I%20have%20questions%20about%20the%20Affiliate%20Programme."
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="shrink-0 inline-flex items-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white border border-white/20 px-7 py-3 text-xs font-extrabold transition shadow-md hover:scale-105"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
