"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { XtremLogo } from "./XtremLogo";
import { ThemeToggle } from "./ThemeToggle";
import { LogOut, Moon, Sun } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [isDark, setIsDark] = useState<boolean>(false);

  const syncUser = () => {
    if (typeof window === "undefined") return;
    setCurrentUserId(localStorage.getItem("xtrem_user_id"));
    setUserName(localStorage.getItem("xtrem_user_name") || "");
    setUserRole(localStorage.getItem("xtrem_user_role") || "");
    setIsDark(localStorage.getItem("theme") === "dark");
    setMounted(true);
  };

  useEffect(() => {
    syncUser();
    const syncTheme = () => {
      setIsDark(localStorage.getItem("theme") === "dark");
    };
    window.addEventListener("xtrem-auth-change", syncUser);
    window.addEventListener("theme-change", syncTheme);
    return () => {
      window.removeEventListener("xtrem-auth-change", syncUser);
      window.removeEventListener("theme-change", syncTheme);
    };
  }, [pathname]);

  const toggleDashboardTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    const nextTheme = nextDark ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    const root = document.documentElement;
    if (nextDark) {
      root.classList.remove("light");
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
    window.dispatchEvent(new Event("theme-change"));
  };

  const isPublicRoute =
    pathname === "/" ||
    pathname === "/how-it-works" ||
    pathname === "/pricing" ||
    pathname === "/faq" ||
    pathname === "/portal" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/guide" ||
    pathname?.startsWith("/products") ||
    pathname?.startsWith("/r/") ||
    pathname?.startsWith("/invoice/");

  useEffect(() => {
    if (!mounted) return;
    if (!currentUserId && !isPublicRoute) {
      router.replace("/login");
      return;
    }
    if (
      currentUserId &&
      userRole !== "ADMIN" &&
      pathname?.startsWith("/admin")
    ) {
      router.replace("/dashboard");
    }
  }, [mounted, currentUserId, userRole, isPublicRoute, pathname, router]);

  const handleLogout = async () => {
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

  // If on a public route, render directly without the authenticated app bar
  if (
    !currentUserId ||
    pathname === "/" ||
    pathname === "/how-it-works" ||
    pathname === "/pricing" ||
    pathname === "/faq" ||
    pathname === "/portal" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/guide" ||
    pathname?.startsWith("/products") ||
    pathname?.startsWith("/invoice/") ||
    pathname?.startsWith("/r/")
  ) {
    const hasOwnNav =
      pathname === "/" ||
      pathname === "/how-it-works" ||
      pathname === "/pricing" ||
      pathname === "/faq" ||
      pathname === "/login" ||
      pathname === "/register" ||
      pathname === "/portal" ||
      pathname?.startsWith("/products");

    return (
      <div className="min-h-[100dvh] bg-[#070708] text-white relative">
        {!hasOwnNav && (
          <div className="absolute top-4 right-4 z-50 no-print">
            <ThemeToggle />
          </div>
        )}
        {children}
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: isDark ? "#0D0F14" : "#E5E7EB" }}
      className={`${
        isDark
          ? "dashboard-shell-dark bg-[#0D0F14] text-neutral-100"
          : "dashboard-shell-light bg-[#E5E7EB] text-neutral-900"
      } min-h-[100dvh] w-full max-w-full overflow-x-clip transition-colors duration-300`}
    >
      {/* Clean App Bar with Synced Light/Dark Mode Toggle */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? "border-neutral-700/60 bg-[#13161E]/95"
            : "border-neutral-500/40 bg-[#ECEEF2]/95"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3.5">
          <Link href={userRole === "ADMIN" ? "/admin" : "/dashboard"} className="shrink-0 max-w-[130px] sm:max-w-none">
            <XtremLogo variant={isDark ? "light" : "dark"} size="sm" showSubtitle={false} />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <span
              className={`hidden md:inline max-w-[160px] truncate text-xs font-bold ${
                isDark ? "text-neutral-200" : "text-neutral-700"
              }`}
            >
              {userName}
            </span>
            <button
              type="button"
              onClick={toggleDashboardTheme}
              aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="btn-3d-obsidian shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full pl-1.5 pr-3 sm:pr-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              <span className="icon-3d-orb-dark flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-neutral-200" />
                )}
              </span>
              <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
            </button>
            {pathname?.startsWith("/admin") && (
              <button
                onClick={handleLogout}
                className="lg:hidden btn-3d-obsidian shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full pl-1.5 pr-2.5 sm:pr-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer"
              >
                <span className="icon-3d-orb-dark flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                  <LogOut className="w-3.5 h-3.5" />
                </span>
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-2.5 sm:px-6 pt-3 pb-24 sm:pt-6 lg:pb-8">
        {children}
      </main>
    </div>
  );
}
