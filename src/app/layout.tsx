import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { SmoothScroll } from "@/components/SmoothScroll";
import { CustomCursor } from "@/components/CustomCursor";

const SITE_URL = "https://partners.identifine.com.ng";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09090B",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Identifine Partner Network | Xtreme Cardz, Identifine & CR8",
    template: "%s | Identifine Partner Network",
  },
  description:
    "Partner with Identifine, Xtreme Cardz, and Xtreme Cr8tivity (CR8) to connect businesses and organisations to premium smart NFC cards, corporate identity solutions, and bespoke corporate memorabilia. Earn 5% to 10% commercial rewards on paid invoices.",
  keywords: [
    "Identifine Partner Network",
    "Xtreme Cardz Nigeria",
    "Xtreme Cr8tivity CR8",
    "Corporate Smart ID Cards Nigeria",
    "Metal NFC Business Cards Nigeria",
    "Commercial Partner Program Nigeria",
    "Corporate Identity Solutions Lagos",
    "Bespoke Corporate Memorabilia Nigeria",
  ],
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "rbLe5y0gAZQRRCgY76xk3U2xEahHX5LA6sSJmqrETnc",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Identifine Partner Network",
    title: "Identifine Partner Network | Xtreme Cardz, Identifine & CR8",
    description:
      "Turn your professional relationships into valuable business opportunities across Xtreme Cardz, Identifine, and Xtreme Cr8tivity (CR8).",
    images: [
      {
        url: "/images/products/gold-metal-mesh-pure.webp",
        width: 1172,
        height: 698,
        alt: "Identifine Partner Network — Xtreme Cardz, Identifine & CR8",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Identifine Partner Network | Xtreme Cardz, Identifine & CR8",
    description:
      "Connect organisations to premium card products, identity systems, and bespoke corporate design across Nigeria.",
    images: ["/images/products/gold-metal-mesh-pure.webp"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Identifine Partner Network",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Identifine Partner Network",
  url: SITE_URL,
  logo: `${SITE_URL}/identifine_logo_dark.webp`,
  description:
    "Commercial partner network uniting Identifine, Xtreme Cardz, and Xtreme Cr8tivity (CR8) for corporate identity systems, smart NFC cards, and bespoke brand memorabilia.",
  areaServed: "NG",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="min-h-[100dvh] bg-[#09090B] text-neutral-100 selection:bg-white selection:text-black">
        <CustomCursor />
        <SmoothScroll />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
