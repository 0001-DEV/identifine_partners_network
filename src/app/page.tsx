"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MarketingNav } from "@/components/MarketingNav";
import { MarketingFooter } from "@/components/MarketingFooter";
import { SitePreloader, getHasPlayedInClientSession } from "@/components/SitePreloader";
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  DollarSign,
  Star,
  Users,
  Building2,
  Briefcase,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [isPreloaderFinished, setIsPreloaderFinished] = useState(() => getHasPlayedInClientSession());
  const [isHeroHeadlineRevealed, setIsHeroHeadlineRevealed] = useState(() => getHasPlayedInClientSession());

  const handleGlideStart = useCallback(() => {
    setIsHeroHeadlineRevealed(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setIsHeroHeadlineRevealed(true);
    setIsPreloaderFinished(true);
  }, []);

  useEffect(() => {
    if (isPreloaderFinished) return;
    const fallbackTimer = setTimeout(() => {
      setIsHeroHeadlineRevealed(true);
      setIsPreloaderFinished(true);
    }, 9500);
    return () => clearTimeout(fallbackTimer);
  }, [isPreloaderFinished]);

  // =========================================================================
  // PINNED HORIZONTAL SCROLL FOR HERO SECTION (PARTNER IMAGES MOVE ON SCROLL)
  // =========================================================================
  const heroSectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [maxTranslate, setMaxTranslate] = useState(1600);

  const updateMaxTranslate = () => {
    if (trackRef.current) {
      const fullWidth = trackRef.current.scrollWidth;
      const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1200;
      setMaxTranslate(Math.max(0, fullWidth - viewportWidth + 120));
    }
  };

  useEffect(() => {
    updateMaxTranslate();
    const t1 = setTimeout(updateMaxTranslate, 300);
    const t2 = setTimeout(updateMaxTranslate, 1000);
    window.addEventListener("resize", updateMaxTranslate);

    let rafId: number | null = null;
    const handleScroll = () => {
      if (!heroSectionRef.current) return;
      const section = heroSectionRef.current;
      const rect = section.getBoundingClientRect();
      // Sticky top offset matches top-16 (64px) on mobile and top-20 (80px) on sm+
      const stickyTop = window.innerWidth < 640 ? 64 : 80;
      const totalScrollableDistance = section.offsetHeight - (window.innerHeight - stickyTop);
      if (totalScrollableDistance <= 0) return;

      const scrolled = stickyTop - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollableDistance));
      setScrollProgress(progress);
    };

    // Keep scroll progress in sync with Lenis smooth-scroll requestAnimationFrame
    const onTick = () => {
      handleScroll();
      rafId = requestAnimationFrame(onTick);
    };
    rafId = requestAnimationFrame(onTick);

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateMaxTranslate);
    };
  }, []);

  // 6 Focused Partner Establishment Cards (Black American Professionals & Business Partners)
  const partnerShowcase = [
    {
      id: "hr-professionals",
      role: "HR Professionals",
      image: "/images/partners/black-corporate-executives.webp",
    },
    {
      id: "hr-consultants",
      role: "HR Consultants",
      image: "/images/partners/black-csuite-boardroom.webp",
    },
    {
      id: "recruitment-firms",
      role: "Recruitment Firms",
      image: "/images/partners/black-creative-agency.webp",
    },
    {
      id: "business-consultants",
      role: "Business Consultants",
      image: "/images/partners/black-tech-startup.webp",
    },
    {
      id: "corporate-service-providers",
      role: "Corporate Service Providers",
      image: "/images/partners/black-corporate-service-providers.webp",
    },
    {
      id: "complementary-businesses",
      role: "Complementary Businesses",
      image: "/images/partners/black-complementary-businesses.webp",
    },
  ];

  // Authentic, Full-Color Enterprise Client Roster (Zero monochrome / Zero black-and-white)
  const clientLogosRow1 = [
    {
      name: "Guinness Nigeria",
      industry: "Luxury FMCG & Hospitality",
      logo: "/images/clients/logo-guinness-nigeria.webp",
    },
    {
      name: "Seplat Energy",
      industry: "Energy & Infrastructure",
      logo: "/images/clients/logo-seplat-energy.webp",
    },
    {
      name: "Nova Bank",
      industry: "Commercial Banking & Treasury",
      logo: "/images/clients/logo-nova-bank.webp",
    },
    {
      name: "Rainoil Limited",
      industry: "Petroleum & Downstream Logistics",
      logo: "/images/clients/logo-rainoil.webp",
    },
    {
      name: "Ikeja Electric",
      industry: "Power Utilities & Distribution",
      logo: "/images/clients/logo-ikeja-electric.webp",
    },
    {
      name: "Sapetro Oil",
      industry: "Deepwater Exploration & Production",
      logo: "/images/clients/logo-sapetro-oil.webp",
    },
    {
      name: "TVC Communications",
      industry: "National Broadcast & Media Network",
      logo: "/images/clients/logo-tvc-communications.webp",
    },
    {
      name: "Credit Direct",
      industry: "Consumer Credit & Financial Services",
      logo: "/images/clients/logo-credit-direct.webp",
    },
  ];

  const clientLogosRow2 = [
    {
      name: "NECA Nigeria",
      industry: "Employers Consultative Network",
      logo: "/images/clients/logo-neca-nigeria.webp",
    },
    {
      name: "Optiva Capital",
      industry: "Wealth Management & Advisory",
      logo: "/images/clients/logo-optiva-capital.webp",
    },
    {
      name: "Invera Energy",
      industry: "Renewable & Clean Energy",
      logo: "/images/clients/logo-invera-energy.webp",
    },
    {
      name: "Sterling Capital",
      industry: "Investment Banking & Assets",
      logo: "/images/clients/logo-sterling-capital.webp",
    },
    {
      name: "Apex Synergy",
      industry: "Corporate Real Estate & Assets",
      logo: "/images/clients/logo-apex-synergy.webp",
    },
    {
      name: "Falcon Oil",
      industry: "Marine Logistics & Energy",
      logo: "/images/clients/logo-falcon-oil.webp",
    },
    {
      name: "Horizon Group",
      industry: "Conglomerate & Strategic Assets",
      logo: "/images/clients/logo-horizon-group.svg",
    },
    {
      name: "IOGC Petroleum",
      industry: "Oilfield Services & Engineering",
      logo: "/images/clients/logo-iogc-petroleum.webp",
    },
  ];

  // Showcase Products Extracted from Identifine, Xtreme Cardz & CR8 Websites
  const [activeProductCard, setActiveProductCard] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<"all" | "identifine" | "xtremecardz" | "cr8">("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const brandParam = params.get("brand");
    if (
      brandParam === "identifine" ||
      brandParam === "xtremecardz" ||
      brandParam === "cr8" ||
      brandParam === "all"
    ) {
      setSelectedBrand(brandParam);
      if (window.location.hash === "#products") {
        setTimeout(() => {
          const el = document.getElementById("products");
          if (el) {
            const targetY = el.getBoundingClientRect().top + window.scrollY - 70;
            window.scrollTo({ top: targetY, behavior: "smooth" });
          }
        }, 120);
      }
    }

    const onSelectBrand = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (
        detail === "identifine" ||
        detail === "xtremecardz" ||
        detail === "cr8" ||
        detail === "all"
      ) {
        setSelectedBrand(detail);
      }
    };
    window.addEventListener("xtrem-select-brand", onSelectBrand);
    return () => window.removeEventListener("xtrem-select-brand", onSelectBrand);
  }, []);

  const showcaseProducts = [
    // --- IDENTIFINE PRODUCTS ---
    {
      id: "identifine-smart-id",
      brand: "identifine",
      brandLabel: "Identifine",
      name: "Smart Identity Systems",
      tag: "NFC Digital Profile",
      image: "/images/products/identifine-smart-id.webp",
      description:
        "NFC-enabled contactless corporate credentials, digital portfolios, and encrypted instant contact sync without requiring an app.",
    },
    {
      id: "identifine-rfid-suite",
      brand: "identifine",
      brandLabel: "Identifine",
      name: "RFID Facility Access Suite",
      tag: "Access Control",
      image: "/images/products/identifine-access-control.webp",
      description:
        "Enterprise encrypted RFID smart credentials for high-security doors, corporate turnstiles, executive elevators, and VIP suites.",
    },
    {
      id: "identifine-corp-id",
      brand: "identifine",
      brandLabel: "Identifine",
      name: "Corporate ID Infrastructure",
      tag: "Staff Identification",
      image: "/images/products/identifine-smart-card-reader.webp",
      description:
        "Multi-site organizational staff identification, badge issuance workflows, and centralized employee security tiering.",
    },
    {
      id: "identifine-vcard",
      brand: "identifine",
      brandLabel: "Identifine",
      name: "Cloud vCard & QR Solutions",
      tag: "Dynamic Cloud QR",
      image: "/images/products/identifine-digital-identity.webp",
      description:
        "Real-time updateable cloud vCards with branded dynamic QR codes and analytics for modern corporate networking teams.",
    },

    // --- XTREME CARDZ PRODUCTS ---
    {
      id: "xtreme-metal-cards",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Black Matte Metal Cards",
      tag: "Metal Matte & Gunmetal",
      image: "/images/products/black-matte-metal.webp",
      description:
        "Premium metal cards crafted in Metal Matte, Gunmetal, and Titanium Steel finishes, made for organizations that demand an unforgettable first impression.",
    },
    {
      id: "xtreme-gold-mirror",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Gold Metal Cards",
      tag: "24K Gold Plated",
      image: "/images/products/gold-metal-mesh.webp",
      description:
        "Ultra-exclusive mirror-finish brass plated in pure 24K gold, precision-etched with sub-millimeter CNC craftsmanship for VIP clientele.",
    },
    {
      id: "xtreme-corporate-id",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Corporate ID Systems",
      tag: "Eggshell & Nubis",
      image: "/images/products/card-corporate-id-system.webp",
      description:
        "Reliable, versatile cards in soft Eggshell, Frosted Translux, and textured Nubis finishes designed for executive staff and organizational prestige.",
    },
    {
      id: "xtreme-smart-cards",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Access & Smart Cards",
      tag: "De-Titan 3-in-1",
      image: "/images/products/card-access-smart-nfc.webp",
      description:
        "Technology-enabled 3-in-1 multifunctional credentials combining ID card, physical access badge, and tap-and-connect NFC smart card.",
    },
    {
      id: "xtreme-membership",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Membership & Special Purpose",
      tag: "VIP Club Suites",
      image: "/images/products/card-membership-special.webp",
      description:
        "Distinctive VIP, private club, and luxury hospitality membership cards engineered with custom serialized security chips.",
    },
    {
      id: "xtreme-accessories",
      brand: "xtremecardz",
      brandLabel: "Xtreme Cardz",
      name: "Bespoke Accessories & Holders",
      tag: "Custom Packaging",
      image: "/images/products/card-accessories-lanyard.webp",
      description:
        "Complete identity systems with aerospace aluminum card holders, braided custom lanyards, and handcrafted presentation boxes.",
    },

    // --- CR8 (XTREME CR8TIVITY) PRODUCTS & SERVICES ---
    {
      id: "cr8-brand-memorability",
      brand: "cr8",
      brandLabel: "CR8",
      name: "Brand Memorability",
      tag: "Identity & Architecture",
      image: "/images/products/cr8-brand-memorability.webp",
      description:
        "Building brands with clarity, character, and distinction. From brand strategy and architecture to visual identity systems and creative direction.",
    },
    {
      id: "cr8-tangible-thinking",
      brand: "cr8",
      brandLabel: "CR8",
      name: "Tangible Thinking",
      tag: "Product & Industrial Design",
      image: "/images/products/cr8-tangible-thinking.webp",
      description:
        "Transforming opportunities and concepts into physical products, industrial objects, custom trophies, and tangible interactive brand experiences.",
    },
    {
      id: "cr8-brand-signatures",
      brand: "cr8",
      brandLabel: "CR8",
      name: "Brand Signatures & Memorabilia",
      tag: "Executive Gifting",
      image: "/images/products/cr8-brand-signatures.webp",
      description:
        "Distinctive physical expressions of brands: corporate executive gifting, commemorative identities, anniversary coin suites, and limited-edition objects.",
    },
    {
      id: "cr8-creative-direction",
      brand: "cr8",
      brandLabel: "CR8",
      name: "Creative Direction & Campaigns",
      tag: "Experiential Design",
      image: "/images/products/cr8-creative-direction.webp",
      description:
        "High-impact multi-channel campaign creative direction, high-fidelity 3D industrial renderings, and memorable physical-meets-digital brand narratives.",
    },
  ];

  const productScrollRef = useRef<HTMLDivElement>(null);
  const scrollProducts = (dir: "left" | "right") => {
    if (productScrollRef.current) {
      const offset = dir === "left" ? -300 : 300;
      productScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col selection:bg-[#F59E0B] selection:text-black">
      {!isPreloaderFinished && (
        <SitePreloader
          onGlideStart={handleGlideStart}
          onComplete={handlePreloaderComplete}
        />
      )}
      <MarketingNav />

      <main className="flex-1">
        {/* =========================================================================
            1. HERO SECTION: TEXT ONLY (Increased headline height, reduced copy height)
           ========================================================================= */}
        <section id="hero" className="pt-14 sm:pt-[clamp(3.25rem,8vh,7.5rem)] pb-14 sm:pb-[clamp(3.25rem,8vh,6.5rem)] px-4 sm:px-6 bg-white">
          <div className="mx-auto max-w-5xl text-center space-y-5 sm:space-y-6">
            <h1
              id="hero-headline"
              className={`space-y-1.5 text-4xl sm:text-6xl md:text-7xl lg:text-[78px] xl:text-[88px] font-normal tracking-tight leading-[1.08] transition-all duration-1000 ease-out ${
                isHeroHeadlineRevealed
                  ? "opacity-100 scale-100 translate-y-0 text-black drop-shadow-none"
                  : "opacity-0 scale-90 translate-y-2 text-[#F59E0B] drop-shadow-[0_0_35px_rgba(245,158,11,0.9)]"
              }`}
            >
              <span className="block">Your network</span>
              <span className="block">Your influence</span>
              <span className="block">New opportunities</span>
            </h1>

            <div className="space-y-3 max-w-2xl mx-auto pt-4 sm:pt-6">
              <p className="text-lg sm:text-2xl md:text-3xl text-black font-normal tracking-tight leading-[1.18]">
                Turn your professional relationships into valuable business opportunities.
              </p>
              <p className="text-sm sm:text-base md:text-[17px] text-neutral-600 font-normal leading-relaxed">
                Partner with Xtreme Cardz, Identifine and Xtreme Cr8tivity to connect businesses and organisations to distinctive card products and broader identity solutions.
              </p>
              <p className="text-sm sm:text-base md:text-[17px] text-neutral-600 font-normal leading-relaxed">
                You identify opportunities and introduce prospective clients. We bring the expertise, solutions and fulfilment. You earn agreed commercial rewards on eligible business successfully generated.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-4 pb-6 sm:pb-10 w-full sm:w-auto">
              <Link
                href="/portal?tab=register"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="w-full sm:w-auto text-center rounded-full bg-black hover:bg-neutral-800 text-white px-7 py-3.5 sm:px-9 sm:py-4 text-sm sm:text-base font-medium shadow-md hover:scale-105 transition"
              >
                Become a Partner
              </Link>
              <Link
                href="/how-it-works"
                style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                className="btn-white w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-black px-7 py-3.5 sm:px-9 sm:py-4 text-sm sm:text-base font-medium shadow-sm hover:scale-105 transition"
              >
                <span>Explore How It Works</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            1A. PINNED HORIZONTAL CONTAINER OF PICTURES (MOVES ON SCROLL)
                Uses stable 100svh so mobile scrolling up & down stays smooth with zero hang
           ========================================================================= */}
        <section
          ref={heroSectionRef}
          id="partners-scroll"
          className="relative w-full h-[320svh] sm:h-[420svh] bg-white border-b border-neutral-200"
        >
          {/* Sticky Viewport: Pins beneath header as user scrolls, animating cards horizontally */}
          <div className="sticky top-16 sm:top-20 h-[calc(100svh-64px)] sm:h-[calc(100svh-80px)] w-full flex flex-col justify-center gap-2 sm:gap-4 py-2 sm:py-4 overflow-hidden bg-white">
            {/* people who partner with us: CENTER ALIGNED directly attached to images */}
            <div className="w-full text-center px-4 shrink-0">
              <p className="text-[clamp(1.35rem,3.6vh,2.85rem)] text-black font-normal tracking-tight lowercase leading-tight">
                people who partner with us
              </p>
            </div>

            <div className="relative w-full overflow-hidden py-1 shrink-0">
              <div
                ref={trackRef}
                className="flex items-start gap-5 sm:gap-8 lg:gap-10 px-5 sm:px-14 will-change-transform transition-transform duration-75"
                style={{
                  transform: `translateX(-${scrollProgress * maxTranslate}px)`,
                }}
              >
                {partnerShowcase.map((partner) => (
                  <div
                    key={partner.id}
                    className="w-[78vw] max-w-[310px] sm:max-w-none sm:w-[clamp(270px,34vw,440px)] shrink-0 flex flex-col group"
                  >
                    {/* Picture Container: Scales with viewport height so partner names always remain visible */}
                    <div className="relative h-[clamp(160px,42svh,420px)] w-full rounded-3xl overflow-hidden bg-neutral-950 shadow-xl group-hover:shadow-2xl transition-all duration-500">
                      <img
                        src={partner.image}
                        alt={partner.role}
                        onLoad={updateMaxTranslate}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>

                    {/* Text outside the container: PROMINENT NAME OF WHAT IT REPRESENTS */}
                    <div className="pt-2.5 sm:pt-3.5 pb-1 px-1 shrink-0">
                      <h3 className="font-semibold text-[clamp(1rem,2.4vh,1.45rem)] text-black tracking-tight leading-snug">
                        {partner.role}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Animated Scroll Indicator: Obsidian & 24K Gold */}
            <div className="flex flex-col items-center justify-center gap-2 select-none shrink-0">
              {/* Animated Scroll Device Pill */}
              <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#121214] border border-neutral-800 shadow-[0_4px_16px_rgba(0,0,0,0.18)]">
                {/* Animated Mouse Capsule with Rolling Gold Wheel */}
                <div className="relative w-4 h-6 rounded-full border-[1.5px] border-[#F59E0B]/70 flex justify-center pt-1 overflow-hidden shrink-0">
                  <span className="w-1 h-1.5 bg-[#F59E0B] rounded-full animate-scroll-wheel shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                </div>

                {/* Swipe/Scroll Text with Animated 24K Gold Directional Glide */}
                <div className="flex items-center gap-1.5 text-xs text-neutral-300 font-medium">
                  <span>scroll to explore</span>
                  <span className="inline-block animate-swipe-glide text-[#F59E0B] font-bold">→</span>
                </div>
              </div>

              {/* Dynamic Horizontal Progress Bar */}
              <div className="w-36 sm:w-44 h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F59E0B] transition-all duration-75 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                  style={{ width: `${Math.max(10, scrollProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            1B. THREE BUSINESSES / DIFFERENT CAPABILITIES / MULTIPLE WAYS TO CREATE VALUE
           ========================================================================= */}
        <section id="businesses" className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-t border-neutral-100">
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-4">
              <div className="space-y-1.5 text-2xl sm:text-4xl md:text-5xl font-normal tracking-tight text-black leading-[1.12]">
                <p>Three Businesses</p>
                <p>Different Capabilities</p>
                <p>Multiple Ways to Create Value</p>
              </div>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed pt-2">
                Each participating business retains its own products, pricing, and delivery excellence. Our Partner Network gives you one commercial gateway across all three.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {[
                {
                  name: "XTREME CARDZ",
                  subtitle: "Premium card products and specialised card solutions.",
                  desc: "Metal cards, plastic cards, employee identification, executive business cards, smart NFC cards and specialised card applications.",
                  tag: "Card Product Partnership",
                  href: "/products/xtremecardz",
                },
                {
                  name: "IDENTIFINE",
                  subtitle: "Identity strategy, design and solutions.",
                  desc: "Identity consultation, corporate identity design, identity creation, integration and organisational identity experience.",
                  tag: "Identity Solutions Partnership",
                  href: "/?brand=identifine#products",
                },
                {
                  name: "XTREME CR8TIVITY (CR8)",
                  subtitle: "Design, innovation and bespoke corporate solutions.",
                  desc: "Corporate memorabilia, bespoke diaries, journals, notebooks, creative design, innovation and customised brand experiences.",
                  tag: "Design & Corporate Solutions",
                  href: "/products/cr8",
                },
              ].map((biz) => (
                <div
                  key={biz.name}
                  data-dark="true"
                  style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                  className="group rounded-3xl border border-white/15 bg-black p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:border-[#F59E0B]/60 hover:shadow-2xl"
                >
                  <div>
                    <div className="flex items-center justify-end mb-5">
                      <span
                        style={{ backgroundColor: "#F59E0B", color: "#000000" }}
                        className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F59E0B] text-black border border-[#F59E0B]"
                      >
                        {biz.tag}
                      </span>
                    </div>
                    <h3 style={{ color: "#FFFFFF" }} className="text-xl sm:text-2xl font-semibold tracking-tight !text-white">
                      {biz.name}
                    </h3>
                    <p style={{ color: "#FFFFFF" }} className="text-sm font-medium !text-white opacity-90 mt-2">
                      {biz.subtitle}
                    </p>
                    <p style={{ color: "#D1D5DB" }} className="text-sm !text-neutral-300 leading-relaxed mt-3">
                      {biz.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-white/15 flex items-center justify-between">
                    <Link
                      href={biz.href}
                      onClick={(e) => {
                        if (biz.name === "IDENTIFINE") {
                          setSelectedBrand("identifine");
                          const el = document.getElementById("products");
                          if (el) {
                            e.preventDefault();
                            const targetY = el.getBoundingClientRect().top + window.scrollY - 70;
                            window.scrollTo({ top: targetY, behavior: "smooth" });
                          }
                        }
                      }}
                      style={{ color: "#FFFFFF" }}
                      className="text-xs font-semibold !text-white inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>Explore Solutions (Products)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/portal?tab=register"
                      className="text-xs font-semibold text-[#FBBF24] hover:text-white transition"
                    >
                      Partner &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            1C. OUR CLIENTS SECTION (Continuous Kinetic Horizon Stream)
                Outer section with dark background and pure white text;
                Small container holding the logos has a clean white background.
           ========================================================================= */}
        <section id="clients" data-dark="true" className="py-20 sm:py-24 bg-[#17171A] border-y border-white/10 w-full overflow-hidden relative">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_30%,rgba(255,255,255,0.03),transparent_75%)] pointer-events-none" />

          {/* Reduced-width Centered Container */}
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 relative z-20">
            {/* Outer Section Text: Pure White on Dark Background */}
            <div className="mb-12 sm:mb-14 text-center">
              <h2
                style={{ color: "#FFFFFF", opacity: 1 }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal !text-white tracking-tight leading-[1.05]"
              >
                Clients We Have Worked With
              </h2>
              <p
                style={{ color: "#FFFFFF", opacity: 1 }}
                className="text-sm sm:text-base !text-white mt-4 font-normal max-w-lg mx-auto leading-relaxed"
              >
                Our encrypted smart credentials and bespoke hardware suites power identification, networking, and access for leading luxury brands, hotel establishments, and corporate enterprises.
              </p>
            </div>

            {/* Small Container: Clean Pure White Background with Subtle Shadow */}
            <div className="marquee-track relative w-full overflow-hidden select-none rounded-2xl bg-white shadow-2xl border border-neutral-100 py-6">
              {/* Upper Track: Standard Linear Marquee (Glides Left) */}
              <div className="relative w-full overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
                <div className="animate-standard-marquee-left gap-5 sm:gap-14 md:gap-20 flex items-center will-change-transform">
                  {[...clientLogosRow1, ...clientLogosRow1].map((client, idx) => (
                    <div
                      key={`${client.name}-${idx}`}
                      className="relative flex flex-col items-center justify-center shrink-0 group/logo cursor-pointer py-2"
                    >
                      <img
                        src={client.logo}
                        alt={client.name}
                        className="h-10 sm:h-12 md:h-14 max-w-[130px] sm:max-w-[160px] w-auto object-contain drop-shadow-sm group-hover/logo:scale-110 group-hover/logo:drop-shadow-md transition-all duration-300"
                      />
                      {/* Micro Industry Domain Badge */}
                      <span className="opacity-0 group-hover/logo:opacity-100 transition-all duration-300 transform translate-y-1 group-hover/logo:translate-y-0 text-[10px] tracking-wider uppercase font-semibold text-neutral-800 bg-neutral-100/90 backdrop-blur-md px-2.5 py-0.5 rounded-full shadow-sm border border-neutral-200 mt-2 whitespace-nowrap text-center pointer-events-none">
                        {client.industry}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lower Track: Standard Linear Marquee (Glides Right) */}
              <div className="relative w-full overflow-hidden py-2 mt-1 sm:mt-2 [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
                <div className="animate-standard-marquee-right gap-5 sm:gap-14 md:gap-20 flex items-center will-change-transform">
                  {[...clientLogosRow2, ...clientLogosRow2].map((client, idx) => (
                    <div
                      key={`${client.name}-${idx}`}
                      className="relative flex flex-col items-center justify-center shrink-0 group/logo cursor-pointer py-2"
                    >
                      <img
                        src={client.logo}
                        alt={client.name}
                        className="h-10 sm:h-12 md:h-14 max-w-[130px] sm:max-w-[160px] w-auto object-contain drop-shadow-sm group-hover/logo:scale-110 group-hover/logo:drop-shadow-md transition-all duration-300"
                      />
                      {/* Micro Industry Domain Badge */}
                      <span className="opacity-0 group-hover/logo:opacity-100 transition-all duration-300 transform translate-y-1 group-hover/logo:translate-y-0 text-[10px] tracking-wider uppercase font-semibold text-neutral-800 bg-neutral-100/90 backdrop-blur-md px-2.5 py-0.5 rounded-full shadow-sm border border-neutral-200 mt-2 whitespace-nowrap text-center pointer-events-none">
                        {client.industry}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. OUR PRODUCTS & SERVICES SECTION
               (Hero typography: font-normal tracking-tight leading-[1.05])
               (Extracted authentic offerings from Identifine, Xtreme Cardz & CR8)
           ========================================================================= */}
        <section id="products" className="py-16 sm:py-32 bg-[#F8F9FA] text-neutral-900 border-b border-neutral-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header Text Section: Increased height, spacious and grand */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 py-4 sm:py-10 mb-8 sm:mb-14">
              <div>
                <h2 className="text-4xl sm:text-6xl md:text-8xl lg:text-[90px] font-normal text-black tracking-tight leading-[1.08] sm:leading-[1.05]">
                  Our Products &amp; Services
                </h2>
                <p className="text-base sm:text-2xl text-neutral-600 mt-4 sm:mt-5 font-normal max-w-3xl leading-relaxed">
                  Promote verified hardware credentials, identity architectures, and brand systems engineered across the ecosystem.
                </p>
              </div>

              {/* Option 3: Obsidian & 24K Gold Luxury Navigation Arrows */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => scrollProducts("left")}
                  aria-label="Scroll left"
                  className="group relative h-12 w-12 rounded-full bg-[#121214] border border-neutral-800 hover:border-[#F59E0B] text-[#F59E0B] hover:text-[#FBBF24] flex items-center justify-center transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.2)] hover:shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                </button>
                <button
                  onClick={() => scrollProducts("right")}
                  aria-label="Scroll right"
                  className="group relative h-12 w-12 rounded-full bg-[#121214] border border-neutral-800 hover:border-[#F59E0B] text-[#F59E0B] hover:text-[#FBBF24] flex items-center justify-center transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.2)] hover:shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>

            {/* Brand Filter Tabs: Shifted 4px from the left */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 no-scrollbar pl-[4px]">
              {[
                { id: "all", label: "All Offerings" },
                { id: "identifine", label: "Identifine" },
                { id: "xtremecardz", label: "Xtreme Cardz" },
                { id: "cr8", label: "CR8 (Xtreme Cr8tivity)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedBrand(tab.id as any)}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
                    selectedBrand === tab.id
                      ? "bg-black text-white shadow-md scale-105"
                      : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 hover:text-black"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Horizontal Product Track */}
            <div
              ref={productScrollRef}
              className="flex items-stretch overflow-x-auto pb-8 scroll-smooth no-scrollbar"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {showcaseProducts
                .filter((p) => selectedBrand === "all" || p.brand === selectedBrand)
                .map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => setActiveProductCard(activeProductCard === prod.id ? null : prod.id)}
                    className="w-[82vw] max-w-[300px] sm:max-w-none sm:w-[380px] md:w-[420px] shrink-0 bg-transparent flex flex-col group cursor-pointer m-2 sm:m-[16px]"
                  >
                    {/* Container: image inside */}
                    <div className="relative h-80 sm:h-96 md:h-[420px] w-full bg-neutral-950 overflow-hidden rounded-2xl shadow-md">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Hover / Click Overlay: Changes to white background with description */}
                      <div
                        className={`absolute inset-0 bg-white p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 z-20 ${
                          activeProductCard === prod.id
                            ? "opacity-100 pointer-events-auto"
                            : "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto"
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs sm:text-sm font-bold text-amber-800">
                            {prod.brandLabel} • {prod.tag}
                          </div>

                          <h3 className="font-black text-2xl sm:text-3xl lg:text-4xl text-neutral-950 leading-tight">
                            {prod.name}
                          </h3>

                          <p className="text-base sm:text-lg text-neutral-700 leading-relaxed font-medium">
                            {prod.description}
                          </p>
                        </div>

                        <div className="pt-6 border-t border-neutral-200 flex items-center justify-end">
                          <Link
                            href={`/portal?tab=register&product=${prod.id}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                            className="rounded-full bg-black text-white hover:bg-neutral-800 px-6 py-2.5 text-xs sm:text-sm font-extrabold transition shadow-md"
                          >
                            Refer Offering
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Name & Brand under image */}
                    <div className="pt-4 pb-2 px-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded">
                          {prod.brandLabel}
                        </span>
                        <span className="text-xs font-semibold text-neutral-400">• {prod.tag}</span>
                      </div>
                      <h3 className="font-bold text-xl sm:text-2xl text-neutral-900 tracking-tight">
                        {prod.name}
                      </h3>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. HOW IT WORKS SECTION
           ========================================================================= */}
        <section
          id="how-it-works"
          data-dark="true"
          className="relative overflow-hidden py-20 sm:py-32 bg-black text-white border-b border-white/10"
        >
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Heading */}
            <div className="text-center mb-14 sm:mb-20">
              <div
                style={{ backgroundColor: "#F59E0B", color: "#000000" }}
                className="inline-flex items-center rounded-full border border-[#F59E0B] bg-[#F59E0B] px-5 py-2 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-black mb-6 shadow-sm"
              >
                <span className="text-black" style={{ color: "#000000" }}>
                  The Partnership Journey
                </span>
              </div>
              <h2
                style={{ color: "#FFFFFF" }}
                className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal !text-white tracking-tight leading-[1.08] sm:leading-[1.05]"
              >
                How It Works
              </h2>
              <p
                style={{ color: "#FFFFFF" }}
                className="mt-5 text-base sm:text-xl !text-white font-normal opacity-80 max-w-2xl mx-auto"
              >
                You bring the relationships. We bring the solutions. Together, we create value.
              </p>
            </div>

            {/* Steps */}
            <div className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {[
                  {
                    step: "01",
                    title: "Apply to Become a Partner",
                    desc: "Tell us about your business, professional background, and the market opportunities you can access.",
                    Icon: Users,
                  },
                  {
                    step: "02",
                    title: "Get Equipped",
                    desc: "Receive onboarding, product knowledge, marketing materials, and partner platform access.",
                    Icon: Zap,
                  },
                  {
                    step: "03",
                    title: "Identify Opportunities",
                    desc: "Discover potential client requirements across Xtreme Cardz, Identifine, and Xtreme Cr8tivity.",
                    Icon: Compass,
                  },
                  {
                    step: "04",
                    title: "Introduce Prospective Clients",
                    desc: "Register and introduce prospective clients through your designated partner channel or unique tracking link, or click on the share icon to share directly to the client.",
                    Icon: Briefcase,
                  },
                  {
                    step: "05",
                    title: "We Develop & Deliver",
                    desc: "The relevant business handles consultation, proposals, pricing, production, and fulfilment.",
                    Icon: ShieldCheck,
                  },
                  {
                    step: "06",
                    title: "Earn Your Commercial Reward",
                    desc: "Receive your agreed partner reward when qualifying business is successfully completed.",
                    Icon: DollarSign,
                  },
                ].map(({ step, title, desc, Icon }) => (
                  <div
                    key={step}
                    data-light-card="true"
                    style={{ backgroundColor: "#FFFFFF", color: "#000000" }}
                    className="group relative flex flex-col items-center text-center rounded-3xl border border-neutral-200 bg-white px-7 py-9 shadow-xl transition-all duration-500 hover:-translate-y-2 hover:border-[#F59E0B] hover:shadow-[0_20px_60px_-15px_rgba(245,158,11,0.35)]"
                  >
                    {/* Icon medallion */}
                    <div className="relative z-10 mb-6">
                      <div className="absolute inset-0 rounded-full bg-[#F59E0B]/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative h-14 w-14 rounded-full bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#B45309] p-[1.5px] shadow-[0_8px_24px_-6px_rgba(245,158,11,0.5)]">
                        <div className="h-full w-full rounded-full bg-black flex items-center justify-center text-[#FBBF24] group-hover:bg-transparent group-hover:text-black transition-colors duration-500">
                          <Icon className="w-6 h-6" strokeWidth={2} />
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#D97706] mb-2">
                      Stage {step}
                    </div>
                    <h3 style={{ color: "#000000" }} className="font-bold text-xl sm:text-2xl !text-black tracking-tight leading-snug">
                      {title}
                    </h3>
                    <p style={{ color: "#4B5563" }} className="text-base sm:text-[17px] !text-neutral-600 leading-relaxed mt-3 max-w-[300px]">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust strip & Full How It Works CTA */}
            <div className="mt-14 sm:mt-16 flex flex-col items-center gap-6">
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
                {[
                  "Dedicated partner support",
                  "Transparent commercial rewards",
                  "3 complementary businesses",
                ].map((t) => (
                  <div key={t} className="flex items-center gap-2 text-white/80">
                    <CheckCircle2 className="w-4 h-4 text-[#F59E0B]" />
                    <div>{t}</div>
                  </div>
                ))}
              </div>
              <Link
                href="/how-it-works"
                style={{ backgroundColor: "#F59E0B", color: "#000000" }}
                className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B] bg-[#F59E0B] hover:bg-[#FBBF24] text-black px-7 py-3.5 text-sm font-bold transition shadow-md hover:scale-105"
              >
                <span className="text-black" style={{ color: "#000000" }}>
                  Explore How It Works in Full
                </span>
                <ArrowRight className="w-4 h-4 text-black" />
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. READY TO START EARNING (CTA BANNER)
           ========================================================================= */}
        <section id="earnings" className="bg-[#F8F9FA] py-20 px-4 sm:px-6 border-b border-neutral-200">
          <div className="mx-auto max-w-6xl">
            <div className="rounded-3xl bg-white border border-neutral-200/90 p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-xl">
              <div className="space-y-3">
                <h2
                  style={{ color: "#000000" }}
                  className="text-3xl sm:text-4xl md:text-5xl font-normal text-black tracking-tight leading-[1.05]"
                >
                  Your Network Has Value. Let&apos;s Create More of It.
                </h2>
                <p
                  style={{ color: "#4B5563" }}
                  className="text-sm sm:text-base text-neutral-600 font-normal"
                >
                  Join the Identifine Partner Network across Xtreme Cardz, Identifine &amp; Xtreme Cr8tivity.
                </p>
              </div>

              <Link
                href="/portal?tab=register"
                style={{ backgroundColor: "#000000", color: "#FFFFFF" }}
                className="w-full sm:w-auto justify-center shrink-0 inline-flex items-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white border border-neutral-800 px-8 sm:px-9 py-4 text-sm font-bold shadow-xl transition hover:scale-105"
              >
                <span>Become a Partner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
