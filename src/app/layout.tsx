import type { Metadata, Viewport } from "next";
import { Orbitron, Rajdhani, Share_Tech_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { BRAND } from "@/config/site";
import { CartProvider } from "@/components/providers/CartProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ToastContainer } from "@/components/ui/ToastContainer";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-orbitron",
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-share-tech-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  applicationName: BRAND.name,
  title: {
    default: "SuggestionHub | MAKAUT Semester-Wise Exam Suggestions",
    template: "%s | SuggestionHub",
  },
  description:
    "Explore MAKAUT B.Tech semester-wise exam suggestions, subject previews, important topics and academic resources. Powered by SN Security.",
  keywords: [
    "SuggestionHub",
    "SN Security",
    "MAKAUT",
    "B.Tech",
    "exam suggestions",
    "semester-wise suggestions",
    "CSE",
    "CSE-AI",
    "CSE-CS",
    "Cyber Security",
    "7th Semester",
  ],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "SuggestionHub | MAKAUT Semester-Wise Exam Suggestions",
    description:
      "Explore MAKAUT B.Tech semester-wise exam suggestions, subject previews, important topics and academic resources. Powered by SN Security.",
    type: "website",
    siteName: BRAND.name,
    images: [
      {
        url: "/assets/branding/suggestionhub-og.png",
        width: 1200,
        height: 630,
        alt: "SuggestionHub — Powered by SN Security",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SuggestionHub | MAKAUT Semester-Wise Exam Suggestions",
    description:
      "Explore MAKAUT B.Tech semester-wise exam suggestions, subject previews, important topics and academic resources. Powered by SN Security.",
    images: ["/assets/branding/suggestionhub-og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#090d18",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${rajdhani.variable} ${shareTechMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Prevent first-visit homepage flash before KnowledgePortalIntro hydrates (never hides checkout or repeat visits) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(location.pathname!=='/')return;if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(sessionStorage.getItem('suggestion_intro_session_seen_v1')==='1')return;document.documentElement.dataset.introPending='1';setTimeout(function(){delete document.documentElement.dataset.introPending;},4000);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="relative bg-obsidian text-steel-100 antialiased">
        {/* Global ambient backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
        >
          <div className="bg-grid-masked absolute inset-0 opacity-70" />
          <div className="absolute -left-40 -top-40 h-[460px] w-[460px] rounded-full bg-cyan-neon/10 blur-[130px]" />
          <div className="absolute -right-40 top-1/3 h-[520px] w-[520px] rounded-full bg-violet-electric/10 blur-[150px]" />
          <div className="absolute bottom-0 left-1/3 h-[340px] w-[520px] rounded-full bg-blue-600/10 blur-[140px]" />
        </div>

        <CartProvider>
          <div className="app-shell relative flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 pt-16 lg:pt-[88px]">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
          <ToastContainer />
        </CartProvider>
      </body>
    </html>
  );
}
