"use client";

import React, { useState, useEffect, useRef } from "react";

const WORDS = ["Your network", "Your influence", "New opportunities"];

// 48 Dynamic Golden Ember Particles with precise card assembly coordinates
const PARTICLES = Array.from({ length: 48 }).map((_, i) => {
  const angle = (i / 48) * 2 * Math.PI + (i % 3) * 0.25;
  const distance = 160 + (i % 8) * 45;
  const x = Math.round(Math.cos(angle) * distance);
  const y = Math.round(Math.sin(angle) * (distance * 0.65));
  const z = Math.round(((i % 5) - 2) * 50);
  const size = 4 + (i % 4) * 2.5;
  const delay = (i % 8) * 30;

  // Grid coordinates on the card face (card dimensions approx 380x226)
  const cols = 8;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const cardX = Math.round((col - 3.5) * 44);
  const cardY = Math.round((row - 2.5) * 34);

  return { id: i, x, y, z, size, delay, cardX, cardY };
});

type PreloaderPhase =
  | "typing"
  | "scatter"       // 1. Text turns into gold particles
  | "forming"       // 2. Particles visibly converge to assemble the Gold Metal Mesh card
  | "card_ready"    // 3. Clear showcase of the 24K Gold Metal Mesh card in center
  | "intro_open"    // 4. Shutters open WHILE card turns back to particles flying to hero
  | "hero_dissolve" // 5. Particles dissolve directly into the hero headline text
  | "finished";

interface SitePreloaderProps {
  onGlideStart?: () => void;
  onComplete?: () => void;
}

let hasPlayedInClientSession = false;

// Clear any stale sessionStorage flag from previous sessions so refreshes always show the intro
if (typeof window !== "undefined") {
  try {
    sessionStorage.removeItem("has_seen_preloader");
  } catch (e) {}
}

export function getHasPlayedInClientSession() {
  return hasPlayedInClientSession;
}

export function SitePreloader({ onGlideStart, onComplete }: SitePreloaderProps) {
  const [alreadySeen, setAlreadySeen] = useState<boolean>(() => hasPlayedInClientSession);
  const [phase, setPhase] = useState<PreloaderPhase>("typing");
  const [lineIndex, setLineIndex] = useState<number>(0);
  const [charIndex, setCharIndex] = useState<number>(0);
  const [cardTransform, setCardTransform] = useState<React.CSSProperties>({});
  const [headlineOffset, setHeadlineOffset] = useState({ x: 0, y: -220 });
  const [scatterFactor, setScatterFactor] = useState<number>(1);

  const cardRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const onGlideStartRef = useRef(onGlideStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onGlideStartRef.current = onGlideStart;
    onCompleteRef.current = onComplete;
  });

  const hasStartedRef = useRef(false);

  useEffect(() => {
    // If already played during this client-side session (internal link navigation), skip
    if (hasPlayedInClientSession) {
      setAlreadySeen(true);
      onGlideStartRef.current?.();
      onCompleteRef.current?.();
      return;
    }

    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    // Immediately preload the authentic 24K Gold Metal Mesh card image in browser cache
    if (typeof window !== "undefined") {
      const preloadImg = new Image();
      preloadImg.src = "/images/products/gold-metal-mesh-pure.webp";
    }

    // Lock body scroll during preloader
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
      setScatterFactor(window.innerWidth < 640 ? 0.55 : 1);
    }

    let isCancelled = false;
    let currentLine = 0;
    let currentChar = 0;

    // Sequential Phase Engine
    const beginIntroSequence = () => {
      if (isCancelled) return;

      // 1. Text turns into glowing golden particles that scatter outward (650ms)
      setPhase("scatter");

      timerRef.current = setTimeout(() => {
        if (isCancelled) return;

        // 2. Particles converge magnetically to assemble the Gold Metal Mesh card (650ms)
        setPhase("forming");

        timerRef.current = setTimeout(() => {
          if (isCancelled) return;

          // 3. Clear, unmistakable showcase of the 24K Gold Metal Mesh card (1400ms)
          setPhase("card_ready");

          timerRef.current = setTimeout(() => {
            if (isCancelled) return;

            // Measure position of hero headline
            const cEl = cardRef.current;
            const hEl = document.getElementById("hero-headline");
            let deltaX = 0;
            let deltaY = -220;

            if (cEl && hEl) {
              const cRect = cEl.getBoundingClientRect();
              const hRect = hEl.getBoundingClientRect();
              if (cRect.width > 0 && hRect.width > 0) {
                const calcX = hRect.left + hRect.width / 2 - (cRect.left + cRect.width / 2);
                const calcY = hRect.top + hRect.height / 2 - (cRect.top + cRect.height / 2);
                if (!isNaN(calcX) && !isNaN(calcY) && isFinite(calcX) && isFinite(calcY)) {
                  deltaX = calcX;
                  deltaY = calcY;
                }
              }
            }
            setHeadlineOffset({ x: deltaX, y: deltaY });

            // 4. THEN THE INTRO SECTION OPENS, WHILE THE CARD TURNS TO PARTICLES BACK
            setPhase("intro_open");
            onGlideStartRef.current?.();

            // Card shatters / bursts into particles
            setCardTransform({
              transform: `translate3d(0, -30px, 0) scale(1.06)`,
              opacity: 0,
              filter: "drop-shadow(0 0 60px rgba(245,158,11,1)) blur(12px) brightness(1.7)",
              transition: "transform 350ms ease-out, opacity 300ms ease-out, filter 300ms ease-out",
            });

            // 5. Particles stream up to hero headline and dissolve into the text (850ms)
            timerRef.current = setTimeout(() => {
              if (isCancelled) return;
              setPhase("hero_dissolve");

              // 6. Complete preloader and release page (650ms)
              timerRef.current = setTimeout(() => {
                if (isCancelled) return;
                document.body.style.overflow = originalOverflow;
                hasPlayedInClientSession = true;
                setPhase("finished");
                onCompleteRef.current?.();
              }, 650);
            }, 850);
          }, 1400); // 1.4 seconds showcase: user clearly sees the Gold Metal Mesh card!
        }, 650); // 650ms particles converging to assemble card
      }, 650); // 650ms text scattering
    };

    const typeNextChar = () => {
      if (isCancelled) return;

      const targetWord = WORDS[currentLine];

      if (currentChar < targetWord.length) {
        currentChar++;
        setLineIndex(currentLine);
        setCharIndex(currentChar);
        timerRef.current = setTimeout(typeNextChar, 24);
      } else {
        if (currentLine < WORDS.length - 1) {
          timerRef.current = setTimeout(() => {
            if (isCancelled) return;
            currentLine++;
            currentChar = 0;
            setLineIndex(currentLine);
            setCharIndex(0);
            timerRef.current = setTimeout(typeNextChar, 24);
          }, 45);
        } else {
          // Completed all 6 words! Briefly hold, then trigger particle scatter sequence
          timerRef.current = setTimeout(beginIntroSequence, 180);
        }
      }
    };

    // Kick off typing after 50ms
    timerRef.current = setTimeout(typeNextChar, 50);

    // Emergency fail-safe: guarantee the preloader unblocks after 10s
    const emergencyTimer = setTimeout(() => {
      if (!isCancelled) {
        setPhase("finished");
        document.body.style.overflow = originalOverflow;
        onGlideStartRef.current?.();
        onCompleteRef.current?.();
      }
    }, 10000);

    return () => {
      isCancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      clearTimeout(emergencyTimer);
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (alreadySeen || phase === "finished") return null;

  const handleSkip = () => {
    hasPlayedInClientSession = true;
    onGlideStartRef.current?.();
    setPhase("intro_open");
    setCardTransform({
      transform: "translate3d(0, -100px, 0) scale(0.5)",
      opacity: 0,
      transition: "transform 250ms ease-out, opacity 200ms ease-out",
    });
    setTimeout(() => {
      document.body.style.overflow = "";
      setPhase("finished");
      onCompleteRef.current?.();
    }, 300);
  };

  const isShuttersOpen = phase === "intro_open" || phase === "hero_dissolve";

  return (
    <div
      data-dark="true"
      onClick={handleSkip}
      className="fixed inset-0 z-[9999] cursor-pointer select-none overflow-hidden [perspective:1400px]"
    >
      {/* 1. LEFT BLACK SHUTTER: Solid pure black (#000000) */}
      <div
        className={`absolute inset-y-0 left-0 w-[51%] z-10 bg-black transition-transform duration-[1200ms] ${
          isShuttersOpen ? "-translate-x-full" : "translate-x-0"
        }`}
        style={{
          backgroundColor: "#000000",
          transitionTimingFunction: "cubic-bezier(0.85, 0, 0.15, 1)",
        }}
      />

      {/* 2. RIGHT BLACK SHUTTER: Solid pure black (#000000) */}
      <div
        className={`absolute inset-y-0 right-0 w-[51%] z-10 bg-black transition-transform duration-[1200ms] ${
          isShuttersOpen ? "translate-x-full" : "translate-x-0"
        }`}
        style={{
          backgroundColor: "#000000",
          transitionTimingFunction: "cubic-bezier(0.85, 0, 0.15, 1)",
        }}
      />

      {/* 3. CENTER STAGE: Elevated to z-20 above shutters */}
      <div className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-none">
        {/* A. TYPED TEXT STACK (Dissolves into particles upon completion) */}
        <div
          className={`absolute z-30 flex flex-col items-center justify-center text-center py-2 transition-all duration-300 ${
            phase === "scatter"
              ? "opacity-0 scale-105 blur-sm"
              : phase === "forming" || phase === "card_ready" || phase === "intro_open" || phase === "hero_dissolve"
              ? "opacity-0 pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          {WORDS.map((word, i) => {
            const isVisible = i <= lineIndex;
            const showCursor =
              phase === "typing" &&
              i === lineIndex &&
              charIndex < word.length;
            const currentTyped =
              i < lineIndex ? word : i === lineIndex ? word.slice(0, charIndex) : "";

            if (!isVisible && phase === "typing") {
              return null;
            }

            return (
              <div
                key={word}
                className="flex items-center justify-center py-0.5 sm:py-1 will-change-transform"
              >
                <span
                  style={{ color: "#FFFFFF", opacity: 1 }}
                  className="inline-block font-bold sm:font-extrabold tracking-tight leading-[1.12] text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white select-none"
                >
                  {currentTyped || word}
                  {showCursor && (
                    <span className="inline-block w-[3.5px] sm:w-[4px] h-[0.75em] bg-white ml-2 align-baseline animate-pulse shadow-[0_0_8px_#ffffff]" />
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* B. GOLDEN PARTICLES (Dissolves from text, forms card, and bursts back out to dissolve into hero headline) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {PARTICLES.map((p) => {
            let pStyle: React.CSSProperties = {
              width: `${p.size}px`,
              height: `${p.size}px`,
              transform: "translate3d(0, 0, 0) scale(0)",
              opacity: 0,
            };

            if (phase === "scatter") {
              // 1. Scatter outward in 3D space
              pStyle = {
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: `translate3d(${p.x * scatterFactor}px, ${p.y * scatterFactor}px, ${p.z}px) scale(1.15)`,
                opacity: 1,
                transition: `transform 650ms cubic-bezier(0.16, 1, 0.3, 1) ${p.delay * 0.25}ms, opacity 400ms ease-out`,
              };
            } else if (phase === "forming") {
              // 2. Converge magnetically to assemble the Gold Metal Mesh card surface!
              pStyle = {
                width: `${p.size * 1.2}px`,
                height: `${p.size * 1.2}px`,
                transform: `translate3d(${p.cardX}px, ${p.cardY}px, 0) scale(1)`,
                opacity: 1,
                transition: `transform 650ms cubic-bezier(0.34, 1.56, 0.64, 1) ${p.delay * 0.15}ms, opacity 250ms ease-in`,
              };
            } else if (phase === "card_ready") {
              // 3. Card is formed and visible, particles settle gently into the gold card
              pStyle = {
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: `translate3d(${p.cardX}px, ${p.cardY}px, 0) scale(0.6)`,
                opacity: 0,
                transition: "opacity 300ms ease-out, transform 300ms ease-out",
              };
            } else if (phase === "intro_open") {
              // 4. CARD TURNS BACK INTO PARTICLES & STREAMS UP TO HERO HEADLINE!
              pStyle = {
                width: `${p.size * 1.7}px`,
                height: `${p.size * 1.7}px`,
                transform: `translate3d(${headlineOffset.x + p.x * 2.2}px, ${headlineOffset.y + p.y * 0.75}px, ${p.z}px) scale(1.35)`,
                opacity: 1,
                transition: `transform 850ms cubic-bezier(0.16, 1, 0.3, 1) ${p.delay * 0.2}ms, opacity 300ms ease-out`,
              };
            } else if (phase === "hero_dissolve") {
              // 5. PARTICLES DISSOLVE DIRECTLY INTO THE HERO HEADLINE TEXT
              pStyle = {
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: `translate3d(${headlineOffset.x + p.x * 0.3}px, ${headlineOffset.y + p.y * 0.15}px, 0) scale(0)`,
                opacity: 0,
                transition: `transform 650ms cubic-bezier(0.7, 0, 0.2, 1) ${p.delay * 0.15}ms, opacity 500ms ease-out ${p.delay * 0.15}ms`,
              };
            }

            return (
              <span
                key={p.id}
                style={pStyle}
                className="absolute rounded-full bg-gradient-to-tr from-amber-400 via-amber-200 to-yellow-100 shadow-[0_0_16px_rgba(245,158,11,1)] will-change-transform"
              />
            );
          })}
        </div>

        {/* C. THE AUTHENTIC 24K GOLD METAL MESH CARD: Clean floating card with NO border and NO container box */}
        <div
          ref={cardRef}
          style={{
            transformOrigin: "center center",
            filter:
              phase === "card_ready"
                ? "drop-shadow(0 25px 50px rgba(0,0,0,0.95)) drop-shadow(0 0 45px rgba(245,158,11,0.7))"
                : phase === "forming"
                ? "drop-shadow(0 15px 30px rgba(245,158,11,0.5))"
                : undefined,
            ...cardTransform,
          }}
          className={`relative w-[72vw] max-w-[270px] sm:w-[82vw] sm:max-w-[400px] md:max-w-[460px] aspect-[1165/690] will-change-transform transition-all ${
            phase === "intro_open" || phase === "hero_dissolve"
              ? "" // Controlled by cardTransform (burst & dissolve)
              : phase === "card_ready"
              ? "opacity-100 scale-100 duration-500 ease-out"
              : phase === "forming"
              ? "opacity-100 scale-100 duration-650 ease-out"
              : "opacity-0 scale-85 pointer-events-none duration-250"
          }`}
        >
          {/* Authentic 24K Gold Metal Mesh Card - pure cutout card with zero background */}
          <img
            src="/images/products/gold-metal-mesh-pure.webp"
            alt="Xtreme Cardz 24K Gold Metal Mesh Card"
            className="w-full h-full object-contain select-none pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
}
