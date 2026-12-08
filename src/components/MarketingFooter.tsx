"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, ExternalLink, ArrowRight } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer data-dark="true" className="border-t border-white/10 bg-[#17171A] text-white text-xs py-16 transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        {/* Main 5-Column Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 pb-14 border-b border-white/10">
          {/* Column 1: Brand & Duality */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2 sm:gap-3 select-none flex-nowrap group">
              {/* Identifine Official Logo */}
              <img
                src="/identifine_logo.webp"
                alt="Identifine Logo"
                className="h-4 sm:h-6.5 w-auto object-contain shrink-0"
              />
              <span className="text-white/30 font-light text-xs sm:text-base shrink-0">|</span>
              {/* Xtreme Cardz Official Logo (Icon + Text Lockup) */}
              <div className="flex items-center gap-1 sm:gap-1.5 h-4 sm:h-6.5 shrink-0">
                <img
                  src="/xtreme-cardz-icon.webp"
                  alt="Xtreme Cardz Icon"
                  className="h-4 sm:h-6.5 w-auto object-contain shrink-0"
                />
                <img
                  src="/xtreme-cardz-text-white.webp"
                  alt="Xtreme Cardz Text"
                  className="h-2 sm:h-3.5 w-auto object-contain shrink-0"
                />
              </div>
              <span className="text-white/30 font-light text-xs sm:text-base shrink-0">|</span>
              {/* CR8 Official Logo */}
              <img
                src="/cr8-logo-white.svg"
                alt="CR8"
                className="h-3.5 sm:h-5.5 w-auto object-contain shrink-0 opacity-95 hover:opacity-100 transition-opacity"
              />
            </Link>
            <p style={{ color: "#FFFFFF" }} className="!text-white text-xs leading-relaxed max-w-sm">
              The premier luxury smart card and digital identity affiliate network in Nigeria. An initiative powered by Identifine, Xtreme Cardz, and Xtreme Cr8tivity (CR8), connecting enterprise brands, VIP venues, and affiliates with automated instant commission payouts.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span style={{ color: "#FFFFFF" }} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] !text-white font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Instant Direct Settlement
              </span>
              <span style={{ color: "#FFFFFF" }} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] !text-white font-medium">
                <Lock className="w-3.5 h-3.5 text-amber-400" /> 256-Bit SSL
              </span>
            </div>
          </div>

          {/* Column 2: Platform */}
          <div className="space-y-3">
            <h4 style={{ color: "#FFFFFF" }} className="!text-white font-bold text-xs uppercase tracking-wider">
              Navigation
            </h4>
            <ul className="space-y-2 text-white font-medium">
              <li>
                <Link href="/#hero" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Card Catalog
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Commission Earnings
                </Link>
              </li>
              <li>
                <Link href="/portal?tab=register" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Partner Tracking
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions */}
          <div className="space-y-3">
            <h4 style={{ color: "#FFFFFF" }} className="!text-white font-bold text-xs uppercase tracking-wider">
              Products
            </h4>
            <ul className="space-y-2 text-white font-medium">
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  De-Titan Hybrid Cards
                </Link>
              </li>
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  24K Gold Mirror Cards
                </Link>
              </li>
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Corporate ID Systems
                </Link>
              </li>
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Black Matte Titanium
                </Link>
              </li>
              <li>
                <Link href="/#products" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  RFID VIP Suites
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Products & Support */}
          <div className="space-y-3">
            <h4 style={{ color: "#FFFFFF" }} className="!text-white font-bold text-xs uppercase tracking-wider">
              Products &amp; Support
            </h4>
            <ul className="space-y-2 text-white font-medium">
              <li>
                <Link href="/products/xtremecardz" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Xtreme Cardz Product Manual
                </Link>
              </li>
              <li>
                <Link href="/products/cr8" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  CR8 2025 / 2026 Works
                </Link>
              </li>
              <li>
                <Link href="/faq" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Partner FAQ
                </Link>
              </li>
              <li>
                <Link href="/pricing" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Commission Calculator
                </Link>
              </li>
              <li>
                <Link href="/portal?tab=login" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Affiliate Portal Login
                </Link>
              </li>
              <li>
                <Link href="/portal?tab=register" style={{ color: "#FFFFFF" }} className="!text-white hover:text-amber-400 transition">
                  Activate Affiliate Link
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-bar */}
        <div style={{ color: "#FFFFFF" }} className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 !text-white text-[11px]">
          <div style={{ color: "#FFFFFF" }} className="!text-white">
            &copy; {new Date().getFullYear()} Identifine, Xtreme Cardz &amp; Xtreme Cr8tivity Partner Network. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/faq" style={{ color: "#FFFFFF" }} className="!text-white hover:underline transition">
              Privacy Policy
            </Link>
            <Link href="/faq" style={{ color: "#FFFFFF" }} className="!text-white hover:underline transition">
              Terms of Service
            </Link>
            <Link href="/portal?tab=register" style={{ color: "#FFFFFF" }} className="!text-white hover:text-[#F59E0B] font-bold transition">
              Become a Partner &rarr;
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
