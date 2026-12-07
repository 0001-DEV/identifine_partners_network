"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  MessageSquare,
} from "lucide-react";

export interface DeckChapter {
  label: string;
  slide: number; // 1-indexed
}

export interface SlideLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

interface ExactPdfDeckViewerProps {
  brandTitle: string;
  subtitle: string;
  slideBasePath: string; // e.g. "/slides/xtremecardz"
  totalSlides: number;
  chapters: DeckChapter[];
  /** Optional clickable links displayed cleanly directly beneath specific slide numbers */
  linksUnderSlide?: Record<number, SlideLinkItem[]>;
  /** Optional accent color for active chapter pill */
  accentHex?: string;
  /** Optional bottom CTA link */
  ctaHref?: string;
  ctaLabel?: string;
}

export function ExactPdfDeckViewer({
  brandTitle,
  subtitle,
  slideBasePath,
  totalSlides,
  chapters,
  linksUnderSlide = {},
  accentHex = "#C8A14B",
  ctaHref = "/portal?tab=register",
  ctaLabel = "Become a Partner",
}: ExactPdfDeckViewerProps) {
  const [viewMode, setViewMode] = useState<"scroll" | "deck">("scroll");
  const [currentSlide, setCurrentSlide] = useState<number>(1);

  const slides = Array.from({ length: totalSlides }, (_, idx) => idx + 1);

  const pad = (n: number) => String(n).padStart(2, "0");

  // Handle hash deep links like #slide-12
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleHash = () => {
      const m = window.location.hash.match(/^#slide-(\d+)$/);
      if (m) {
        const num = Math.min(totalSlides, Math.max(1, Number(m[1])));
        setCurrentSlide(num);
        const el = document.getElementById(`slide-${pad(num)}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [totalSlides]);

  // Keyboard left/right in deck presentation mode
  useEffect(() => {
    if (viewMode !== "deck") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setCurrentSlide((s) => Math.min(totalSlides, s + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentSlide((s) => Math.max(1, s - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, totalSlides]);

  const jumpToSlide = (slideNum: number) => {
    setCurrentSlide(slideNum);
    if (viewMode === "scroll") {
      const el = document.getElementById(`slide-${pad(slideNum)}`);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 130;
        window.scrollTo({ top, behavior: "smooth" });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-white">
      {/* MAIN CONTENT */}
      {viewMode === "deck" ? (
        <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 sm:py-10 space-y-5">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl">
            <img
              src={`${slideBasePath}/slide-${pad(currentSlide)}.webp`}
              alt={`${brandTitle} — Page ${currentSlide}`}
              className="w-full h-auto block select-none"
            />
          </div>

          {/* Links directly under slide if defined */}
          {linksUnderSlide[currentSlide] && (
            <div className="rounded-2xl border border-white/10 bg-[#15171F] p-4 flex flex-wrap items-center gap-2">
              {linksUnderSlide[currentSlide].map((lnk) =>
                lnk.external ? (
                  <a
                    key={lnk.href + lnk.label}
                    href={lnk.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-neutral-100 transition"
                  >
                    <span>{lnk.label}</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                ) : (
                  <Link
                    key={lnk.href + lnk.label}
                    href={lnk.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-neutral-100 transition"
                  >
                    <span>{lnk.label}</span>
                  </Link>
                )
              )}
            </div>
          )}

          {/* Slide Prev / Next Bar */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentSlide <= 1}
              onClick={() => setCurrentSlide((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 hover:bg-white/15 disabled:opacity-40 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <div className="font-mono text-xs font-bold text-neutral-300">
              Page {currentSlide} / {totalSlides}
            </div>

            <button
              type="button"
              disabled={currentSlide >= totalSlides}
              onClick={() =>
                setCurrentSlide((s) => Math.min(totalSlides, s + 1))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 hover:bg-white/15 disabled:opacity-40 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-6xl px-2.5 sm:px-6 py-5 sm:py-8 space-y-4 sm:space-y-6">
          {slides.map((num) => (
            <section
              key={num}
              id={`slide-${pad(num)}`}
              className="scroll-mt-36 space-y-2.5"
            >
              <div className="relative rounded-xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#141519] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                <img
                  src={`${slideBasePath}/slide-${pad(num)}.webp`}
                  alt={`${brandTitle} — Page ${num}`}
                  loading={num <= 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="w-full h-auto block"
                />
              </div>

              {/* Clickable links directly under the slide when available */}
              {linksUnderSlide[num] && linksUnderSlide[num].length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-[#15171F] px-4 py-3 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mr-1">
                    Direct Links:
                  </span>
                  {linksUnderSlide[num].map((lnk) =>
                    lnk.external ? (
                      <a
                        key={lnk.href + lnk.label}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1 text-[11px] font-semibold text-neutral-100 transition"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        key={lnk.href + lnk.label}
                        href={lnk.href}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1 text-[11px] font-semibold text-neutral-100 transition"
                      >
                        <span>{lnk.label}</span>
                      </Link>
                    )
                  )}
                </div>
              )}
            </section>
          ))}

          {/* Bottom WhatsApp & Partner Action Strip */}
          <div className="rounded-3xl border border-white/10 bg-[#15171F] p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-sm sm:text-base font-extrabold text-white">
                Ready to introduce clients to {brandTitle}?
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Join the Partner Network to get your personal referral link and earn commissions on every paid order.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="https://wa.me/2349030001851"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp HQ</span>
              </a>
              <Link
                href={ctaHref}
                style={{ backgroundColor: accentHex, color: "#111216" }}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold transition hover:brightness-110"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{ctaLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
