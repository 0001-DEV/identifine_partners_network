"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, ChevronDown } from "lucide-react";

// Products and Services catalog across Identifine, Xtreme Cardz, and CR8
const identifineServices = [
  {
    title: "Identity Strategy",
    desc: "Strategic identity consultation, positioning & enterprise architecture",
  },
  {
    title: "Identity Design",
    desc: "Corporate identity systems, visual standards & credential design",
  },
  {
    title: "Identity Solutions",
    desc: "End-to-end physical & digital organisational identity solutions",
  },
  {
    title: "Identity Creation & Experience",
    desc: "Bespoke identity creation, seamless integration & brand touchpoints",
  },
  {
    title: "Organisational Identity Solutions",
    desc: "Comprehensive enterprise staff, access & institutional identity programmes",
  },
];

const xtremeCardzServices = [
  {
    title: "Metal Business Cards",
    desc: "Gun Metal, Gold, Black Matte & Brushed Stainless Steel finishes",
    href: "/products/xtremecardz#slide-12",
  },
  {
    title: "Plastic & Corporate ID Cards",
    desc: "Classic Lustre, Carbon Fibre, Eggshell, Frosted Translucent & Nubis",
    href: "/products/xtremecardz#slide-20",
  },
  {
    title: "Smart Cards (NFC)",
    desc: "Black Matte Metal NFC, De-Titan 3-in-1, Du-Plex 2-in-1 & Bamboo NFC",
    href: "/products/xtremecardz#slide-28",
  },
  {
    title: "Access Control Cards",
    desc: "Embedded RFID & NFC chips for security doors, attendance & VIP passes",
    href: "/products/xtremecardz#slide-33",
  },
  {
    title: "Accessories & Lanyards",
    desc: "Leather & metal card holders, silicone cases and custom branded lanyards",
    href: "/products/xtremecardz#slide-38",
  },
];

const cr8Services = [
  {
    title: "Brand Memorability",
    desc: "Bespoke corporate memorabilia for Rainoil, Guinness, Optiva & more",
    href: "/products/cr8#slide-02",
  },
  {
    title: "Tangible Thinking",
    desc: "Industrial design, custom mugs, flasks, journals & desk pieces",
    href: "/products/cr8#slide-08",
  },
  {
    title: "Brand Signatures",
    desc: "Executive gift boxes, custom calendars & commemorative suites",
    href: "/products/cr8#slide-14",
  },
  {
    title: "Creative Direction",
    desc: "Bespoke brand editions for Google, Renaissance & Stanbic IBTC",
    href: "/products/cr8#slide-16",
  },
];

export function MarketingNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const [isOverDark, setIsOverDark] = useState<boolean>(false);
  const [activeCta, setActiveCta] = useState<"login" | "register">("register");
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/login") {
      setActiveCta("login");
    } else if (pathname === "/register") {
      setActiveCta("register");
    }
  }, [pathname]);

  // Navigation items aligned with the 3-business commercial partner network
  const navLinks = [
    { id: "hero", label: "Home", href: "/#hero" },
    { id: "businesses", label: "Our Businesses", href: "/#businesses" },
    { id: "products", label: "Solutions", href: "/#products" },
    { id: "how-it-works", label: "How It Works", href: "/how-it-works" },
    { id: "earnings", label: "Partner Rewards", href: "/pricing" },
    { id: "faq", label: "FAQs", href: "/faq" },
  ];

  // Active section tracking
  const [activeId, setActiveId] = useState<string>("hero");

  // Handle route-specific active state and scrollspy on the home page
  useEffect(() => {
    if (pathname === "/how-it-works") {
      setActiveId("how-it-works");
      setIsOverDark(false);
      return;
    }
    if (pathname === "/faq") {
      setActiveId("faq");
      setIsOverDark(false);
      return;
    }
    if (pathname === "/pricing") {
      setActiveId("earnings");
      setIsOverDark(false);
      return;
    }
    if (pathname?.startsWith("/products")) {
      setActiveId("products");
      setIsOverDark(false);
      return;
    }
    if (pathname !== "/") {
      setIsOverDark(false);
      return;
    }

    const sectionIds = [
      "hero",
      "businesses",
      "partners-scroll",
      "clients",
      "products",
      "how-it-works",
      "earnings",
    ];

    const onScroll = () => {
      const scrollY = window.scrollY;
      const navHeight = 70;
      const probeY = navHeight + 40;

      // 1. Check if near very top of page
      if (scrollY < 80) {
        setActiveId("hero");
        setIsOverDark(false);
        return;
      }

      // 2. Check if near bottom of page
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
        setActiveId("earnings");
        setIsOverDark(false);
        return;
      }

      // 3. Find section currently beneath the top bar probe point
      let currentSectionId: string | null = null;
      let overDarkSection = false;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom > probeY) {
            currentSectionId = id === "partners-scroll" ? "clients" : id;
            if (el.getAttribute("data-dark") === "true") {
              overDarkSection = true;
            }
            break;
          }
        }
      }

      if (currentSectionId) {
        setActiveId(currentSectionId);
      }
      setIsOverDark(overDarkSection);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    const interval = setInterval(onScroll, 100);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(interval);
    };
  }, [pathname]);

  // Smooth scroll handler for anchor links on the homepage
  const handleNavClick = (e: React.MouseEvent, link: (typeof navLinks)[0]) => {
    if (
      pathname === "/" &&
      link.id !== "faq" &&
      link.id !== "earnings" &&
      link.id !== "how-it-works"
    ) {
      const el = document.getElementById(link.id);
      if (el) {
        e.preventDefault();
        const navOffset = 70;
        const targetY = el.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: targetY, behavior: "smooth" });
        setActiveId(link.id);
      }
    }
  };

  const handleProductScroll = (
    e: React.MouseEvent,
    brand?: "all" | "identifine" | "xtremecardz" | "cr8"
  ) => {
    if (pathname === "/") {
      if (brand) {
        window.dispatchEvent(new CustomEvent("xtrem-select-brand", { detail: brand }));
      }
      const el = document.getElementById("products");
      if (el) {
        e.preventDefault();
        const navOffset = 70;
        const targetY = el.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: targetY, behavior: "smooth" });
        setActiveId("products");
      }
    }
    setProductsDropdownOpen(false);
  };

  const handleMouseEnterProducts = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setProductsDropdownOpen(true);
  };

  const handleMouseLeaveProducts = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setProductsDropdownOpen(false);
    }, 150);
  };

  return (
    <header
      className={`sticky top-0 z-50 h-16 sm:h-[68px] transition-colors duration-300 shadow-sm ${
        isOverDark
          ? "bg-[#17171A]/95 text-white border-b border-white/10 backdrop-blur-md"
          : "bg-white/95 text-black border-b border-neutral-200/90 backdrop-blur-md"
      }`}
    >
      <div className="w-full flex h-full items-center justify-between px-3 sm:px-6 md:px-8 lg:px-10">
        {/* Brand Logo: Identifine */}
        <Link
          href="/"
          className="flex items-center gap-2 select-none group shrink-0"
        >
          <img
            src={isOverDark ? "/identifine_logo.webp" : "/identifine_logo_dark.webp"}
            alt="Identifine"
            className="h-7 sm:h-8 w-auto object-contain transition-transform group-hover:scale-105 duration-200"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="relative hidden lg:flex items-stretch h-full">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;

            if (link.id === "products") {
              return (
                <div
                  key={link.id}
                  className="relative h-full flex items-center"
                  onMouseEnter={handleMouseEnterProducts}
                  onMouseLeave={handleMouseLeaveProducts}
                >
                  <Link
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className="relative h-full flex items-center justify-center px-6 text-xs uppercase tracking-wider font-bold select-none group overflow-hidden"
                  >
                    {/* Base text */}
                    <span
                      className={`relative z-10 transition-colors duration-200 flex items-center gap-1.5 ${
                        isActive
                          ? isOverDark
                            ? "text-white font-extrabold"
                            : "text-neutral-700 font-extrabold"
                          : isOverDark
                          ? "text-neutral-400 group-hover:text-white"
                          : "text-neutral-500 group-hover:text-black"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          productsDropdownOpen
                            ? isOverDark
                              ? "rotate-180 text-white"
                              : "rotate-180 text-black"
                            : isOverDark
                            ? "text-neutral-400 group-hover:text-white"
                            : "text-neutral-400 group-hover:text-black"
                        }`}
                      />
                    </span>

                    {/* Animated fill when active */}
                    {isActive && (
                      <div
                        key={`active-bg-${link.id}`}
                        className={`absolute inset-0 z-20 flex items-center justify-center px-6 animate-fill-left-to-right pointer-events-none ${
                          isOverDark ? "bg-white/20 text-white border-y border-white/40 backdrop-blur-xs" : "bg-black text-white"
                        }`}
                      >
                        <span className="font-black uppercase tracking-wider text-xs whitespace-nowrap flex items-center gap-1.5">
                          <span>{link.label}</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Mega Dropdown on Hover */}
                  {productsDropdownOpen && (
                    <div
                      className="fixed top-16 sm:top-[68px] left-1/2 -translate-x-1/2 pt-2 z-50 w-[1080px] max-w-[calc(100vw-32px)] pointer-events-auto animate-in fade-in slide-in-from-top-1 duration-200"
                      onMouseEnter={handleMouseEnterProducts}
                      onMouseLeave={handleMouseLeaveProducts}
                    >
                      <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200/90 overflow-hidden">
                        {/* Gradient Top Line */}
                        <div className="h-1 bg-gradient-to-r from-amber-400 via-neutral-900 to-amber-400" />

                        {/* 3-Column Grid */}
                        <div className="grid grid-cols-3 divide-x divide-neutral-100 p-8 sm:p-9 md:p-10 gap-8 md:gap-10">
                          {/* Column 1: IDENTIFINE */}
                          <div className="space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="pb-3 border-b border-neutral-100">
                                <Link
                                  href="/?brand=identifine#products"
                                  onClick={(e) => handleProductScroll(e, "identifine")}
                                  className="font-black text-base uppercase tracking-wider text-black hover:text-[#F59E0B] transition-colors"
                                >
                                  IDENTIFINE
                                </Link>
                              </div>
                              <p className="text-xs text-neutral-500 font-medium leading-relaxed">
                                Digital identity architecture, encrypted credentials & enterprise verification systems.
                              </p>
                              <ul className="space-y-2.5">
                                {identifineServices.map((item, idx) => (
                                  <li key={idx}>
                                    <Link
                                      href="/?brand=identifine#products"
                                      onClick={(e) => handleProductScroll(e, "identifine")}
                                      className="group/item block rounded-xl p-2.5 -mx-2.5 hover:bg-neutral-50 transition-colors"
                                    >
                                      <div className="text-xs font-bold text-black group-hover/item:text-[#F59E0B] transition-colors flex items-center justify-between">
                                        <span>{item.title}</span>
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover/item:opacity-100 -translate-x-1 group-hover/item:translate-x-0 transition-all text-[#F59E0B]" />
                                      </div>
                                      <div className="text-[11px] text-neutral-500 leading-snug mt-1">
                                        {item.desc}
                                      </div>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-3 border-t border-neutral-100">
                              <Link
                                href="/?brand=identifine#products"
                                onClick={(e) => handleProductScroll(e, "identifine")}
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-black hover:text-[#F59E0B] transition-colors"
                              >
                                <span>Open Identifine Services</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>

                          {/* Column 2: XTREME CARDZ */}
                          <div className="pl-8 md:pl-10 space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="pb-3 border-b border-neutral-100">
                                <Link
                                  href="/products/xtremecardz"
                                  onClick={() => setProductsDropdownOpen(false)}
                                  className="font-black text-base uppercase tracking-wider text-black hover:text-[#F59E0B] transition-colors"
                                >
                                  XTREME CARDZ
                                </Link>
                              </div>
                              <p className="text-xs text-neutral-500 font-medium leading-relaxed">
                                Ultra-luxury metal business cards, corporate ID finishes, smart NFC cards & accessories.
                              </p>
                              <ul className="space-y-2.5">
                                {xtremeCardzServices.map((item, idx) => (
                                  <li key={idx}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setProductsDropdownOpen(false)}
                                      className="group/item block rounded-xl p-2.5 -mx-2.5 hover:bg-neutral-50 transition-colors"
                                    >
                                      <div className="text-xs font-bold text-black group-hover/item:text-[#F59E0B] transition-colors flex items-center justify-between">
                                        <span>{item.title}</span>
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover/item:opacity-100 -translate-x-1 group-hover/item:translate-x-0 transition-all text-[#F59E0B]" />
                                      </div>
                                      <div className="text-[11px] text-neutral-500 leading-snug mt-1">
                                        {item.desc}
                                      </div>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-3 border-t border-neutral-100">
                              <Link
                                href="/products/xtremecardz"
                                onClick={() => setProductsDropdownOpen(false)}
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-black hover:text-[#F59E0B] transition-colors"
                              >
                                <span>Open Xtreme Cardz Products</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>

                          {/* Column 3: CR8 */}
                          <div className="pl-8 md:pl-10 space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="pb-3 border-b border-neutral-100">
                                <Link
                                  href="/products/cr8"
                                  onClick={() => setProductsDropdownOpen(false)}
                                  className="font-black text-base uppercase tracking-wider text-black hover:text-[#F59E0B] transition-colors"
                                >
                                  CR8
                                </Link>
                              </div>
                              <p className="text-xs text-neutral-500 font-medium leading-relaxed">
                                Brand memorability, tangible thinking, brand signatures, and bespoke corporate memorabilia.
                              </p>
                              <ul className="space-y-2.5">
                                {cr8Services.map((item, idx) => (
                                  <li key={idx}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setProductsDropdownOpen(false)}
                                      className="group/item block rounded-xl p-2.5 -mx-2.5 hover:bg-neutral-50 transition-colors"
                                    >
                                      <div className="text-xs font-bold text-black group-hover/item:text-[#F59E0B] transition-colors flex items-center justify-between">
                                        <span>{item.title}</span>
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover/item:opacity-100 -translate-x-1 group-hover/item:translate-x-0 transition-all text-[#F59E0B]" />
                                      </div>
                                      <div className="text-[11px] text-neutral-500 leading-snug mt-1">
                                        {item.desc}
                                      </div>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-3 border-t border-neutral-100">
                              <Link
                                href="/products/cr8"
                                onClick={() => setProductsDropdownOpen(false)}
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-black hover:text-[#F59E0B] transition-colors"
                              >
                                <span>Open CR8 2025 / 2026 Works</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>

                        {/* Bottom Bar */}
                        <div className="bg-neutral-50 px-8 py-3.5 border-t border-neutral-100 flex items-center justify-between text-xs">
                          <span className="text-neutral-500 font-medium">
                            Earn recurring commission payouts by referring corporate clients and brands to any of these ecosystems.
                          </span>
                          <Link
                            href="/#products"
                            onClick={handleProductScroll}
                            className="font-bold text-black hover:text-[#F59E0B] transition-colors inline-flex items-center gap-1.5 shrink-0"
                          >
                            <span>Explore Full Catalog</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className="relative h-full flex items-center justify-center px-6 text-xs uppercase tracking-wider font-bold select-none group overflow-hidden"
              >
                {/* Base text */}
                <span
                  className={`relative z-10 transition-colors duration-200 ${
                    isActive
                      ? isOverDark
                        ? "text-white font-extrabold"
                        : "text-neutral-700 font-extrabold"
                      : isOverDark
                      ? "text-neutral-400 group-hover:text-white"
                      : "text-neutral-500 group-hover:text-black"
                  }`}
                >
                  {link.label}
                </span>

                {/* Animated fill when active */}
                {isActive && (
                  <div
                    key={`active-bg-${link.id}`}
                    className={`absolute inset-0 z-20 flex items-center justify-center px-6 animate-fill-left-to-right pointer-events-none ${
                      isOverDark ? "bg-white/20 text-white border-y border-white/40 backdrop-blur-xs" : "bg-black text-white"
                    }`}
                  >
                    <span className="font-black uppercase tracking-wider text-xs whitespace-nowrap">
                      {link.label}
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions & CTA Toggle Pill */}
        <div
          className={`hidden lg:inline-flex items-center p-1 rounded-full shrink-0 border transition-colors ${
            isOverDark
              ? "bg-white/10 border-white/25"
              : "bg-white border-neutral-300 shadow-sm"
          }`}
        >
          <Link
            href="/portal?tab=login"
            onClick={() => setActiveCta("login")}
            style={
              activeCta === "login"
                ? { backgroundColor: "#000000", color: "#FFFFFF" }
                : { backgroundColor: "#FFFFFF", color: "#000000" }
            }
            className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 ${
              activeCta === "login"
                ? "bg-black text-white shadow-md"
                : "bg-white text-black hover:bg-neutral-100"
            }`}
          >
            Partner Sign In
          </Link>
          <Link
            href="/portal?tab=register"
            onClick={() => setActiveCta("register")}
            style={
              activeCta === "register"
                ? { backgroundColor: "#000000", color: "#FFFFFF" }
                : { backgroundColor: "#FFFFFF", color: "#000000" }
            }
            className={`inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold transition-all duration-300 ${
              activeCta === "register"
                ? "bg-black text-white shadow-md"
                : "bg-white text-black hover:bg-neutral-100"
            }`}
          >
            <span>Become a Partner</span>
          </Link>
        </div>

        {/* Mobile & Tablet Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`rounded-lg p-2 focus:outline-none transition-colors ${
              isOverDark ? "text-white hover:text-neutral-300" : "text-neutral-700 hover:text-black"
            }`}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer (White Theme) */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-neutral-200 bg-white text-black px-4 pt-2 pb-6 space-y-3 shadow-lg max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain">
          <div className="flex flex-col space-y-1.5 pt-2">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;

              if (link.id === "products") {
                return (
                  <div key={link.id} className="space-y-1">
                    <button
                      onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${
                        isActive
                          ? "bg-black text-white font-extrabold"
                          : "text-neutral-700 hover:bg-neutral-100"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobileProductsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {mobileProductsOpen && (
                      <div className="pl-3 pr-1 py-2 space-y-4 border-l-2 border-neutral-200 ml-3">
                        {/* Identifine */}
                        <div>
                          <Link
                            href="/?brand=identifine#products"
                            onClick={(e) => {
                              handleProductScroll(e, "identifine");
                              setMobileMenuOpen(false);
                            }}
                            className="font-black text-xs uppercase tracking-wider text-black hover:text-[#F59E0B] inline-flex items-center gap-1"
                          >
                            <span>IDENTIFINE</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <ul className="mt-1.5 space-y-1">
                            {identifineServices.map((item, idx) => (
                              <li key={idx}>
                                <Link
                                  href="/?brand=identifine#products"
                                  onClick={(e) => {
                                    handleProductScroll(e, "identifine");
                                    setMobileMenuOpen(false);
                                  }}
                                  className="text-xs text-neutral-600 hover:text-black block py-0.5"
                                >
                                  {item.title}
                                </Link>
                              </li>
                            ))}
                            <li className="pt-1">
                              <Link
                                href="/?brand=identifine#products"
                                onClick={(e) => {
                                  handleProductScroll(e, "identifine");
                                  setMobileMenuOpen(false);
                                }}
                                className="inline-flex items-center gap-1 text-xs font-extrabold text-black hover:text-[#F59E0B]"
                              >
                                <span>Open Identifine Services</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Xtreme Cardz */}
                        <div>
                          <Link
                            href="/products/xtremecardz"
                            onClick={() => setMobileMenuOpen(false)}
                            className="font-black text-xs uppercase tracking-wider text-black hover:text-[#F59E0B] inline-flex items-center gap-1"
                          >
                            <span>XTREME CARDZ</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <ul className="mt-1.5 space-y-1">
                            {xtremeCardzServices.map((item, idx) => (
                              <li key={idx}>
                                <Link
                                  href={item.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="text-xs text-neutral-600 hover:text-black block py-0.5"
                                >
                                  {item.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* CR8 */}
                        <div>
                          <Link
                            href="/products/cr8"
                            onClick={() => setMobileMenuOpen(false)}
                            className="font-black text-xs uppercase tracking-wider text-black hover:text-[#F59E0B] inline-flex items-center gap-1"
                          >
                            <span>CR8</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <ul className="mt-1.5 space-y-1">
                            {cr8Services.map((item, idx) => (
                              <li key={idx}>
                                <Link
                                  href={item.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="text-xs text-neutral-600 hover:text-black block py-0.5"
                                >
                                  {item.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    handleNavClick(e, link);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${
                    isActive
                      ? "bg-black text-white font-extrabold"
                      : "text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-neutral-200 flex flex-col gap-2.5">
            <Link
              href="/portal?tab=login"
              onClick={() => {
                setActiveCta("login");
                setMobileMenuOpen(false);
              }}
              style={
                activeCta === "login"
                  ? { backgroundColor: "#000000", color: "#FFFFFF" }
                  : { backgroundColor: "#FFFFFF", color: "#000000" }
              }
              className="w-full text-center rounded-xl border border-neutral-300 py-3 text-xs font-semibold transition"
            >
              Partner Sign In
            </Link>
            <Link
              href="/portal?tab=register"
              onClick={() => {
                setActiveCta("register");
                setMobileMenuOpen(false);
              }}
              style={
                activeCta === "register"
                  ? { backgroundColor: "#000000", color: "#FFFFFF" }
                  : { backgroundColor: "#FFFFFF", color: "#000000" }
              }
              className="w-full text-center rounded-xl border border-neutral-300 py-3 text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>Become a Partner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
