import type React from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import dynamic from "next/dynamic";
import "./globals.css";
import { Navigation } from "@/components/ui/navigation";
import { Toaster } from "@/components/ui/toaster";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { Analytics } from "@vercel/analytics/next"

// Dynamic imports for non-critical UI components
const AccessibilityMenu = dynamic(
  () =>
    import("@/components/accessibility-menu").then(
      (mod) => mod.AccessibilityMenu
    ),
  { ssr: !!false }
);
const BackToTop = dynamic(
  () => import("@/components/back-to-top").then((mod) => mod.BackToTop),
  { ssr: !!false }
);

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  weight: ["400", "600", "700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Culturele INTROWEEK MBO 2026 | Amsterdam",
  description:
    "Meer dan 60 culturele instellingen openen hun deuren voor alle mbo-studenten in Amsterdam. 31 augustus - 4 september 2026.",
  keywords: [
    "MBO",
    "Amsterdam",
    "Cultuur",
    "Introweek",
    "Onderwijs",
    "Culturele instellingen",
    "Musea",
    "Kunst",
    "Theater",
    "Workshops",
    "Evenementen",
    "Studenten",
    "Welkom",
    "Oriëntatie",
    "Netwerken",
    "Creativiteit",
    "Educatie",
    "Stadsverkenning",
    "Cultuurprogramma",
    "MBO Amsterdam",
    "INTROWEEK 2026",
    "Culturele activiteiten",
    "Studentenleven",
    "Amsterdamse cultuur",
    "MBO evenementen",
    "Kunst en cultuur",
    "Culturele tours",
    "MBO community",
    "Introductieweek",
    "Culturele workshops",
    "Stedelijke cultuur",
    "MBO studentenactiviteiten",
    "Cultuur ontdekken",
    "Amsterdam introweek",
    "MBO culturele week",
    "Roc van Amsterdam",
    "INTROWEEK evenementen",
    "Culturele beleving",
    "MBO netwerkevenementen",
    "Amsterdamse musea",
    "Kunstzinnige activiteiten",
    "MBO introductieprogramma",
    "Culturele excursies",
    "Studentencultuur",
    "Amsterdam cultuurprogramma",
    "MBO creatieve week",
    "Culturele oriëntatie",
    "INTROWEEK activiteiten",
    "MBO studentenleven Amsterdam",
    "Culturele evenementen MBO",
    "Amsterdamse kunstscene",
    "MBO culturele ervaringen",
    "Introductieweek Amsterdam",
    "Culturele integratie MBO",
    "MBO culturele initiatieven",
    "Amsterdamse cultuurbeleving",
    "MBO studentenintroweek",
    "Culturele participatie MBO",
    "INTROWEEK kunst en cultuur",
    "MBO culturele diversiteit",
    "Amsterdamse culturele hotspots",
    "MBO creatieve evenementen",
    "Culturele oriëntatieweek",
    "INTROWEEK studentenactiviteiten",
    "MBO culturele samenwerking",
    "Amsterdamse cultuurfestivals",
    "MBO culturele ontdekkingen",
    "Introductieweek kunst en cultuur",
    "Culturele evenementen Amsterdam",
    "MBO studenten cultuurprogramma",
    "Amsterdamse culturele evenementen",
    "MBO culturele verkenning",
    "INTROWEEK culturele tours",
    "MBO creatieve workshops",
    "Culturele integratie Amsterdam",
    "MBO culturele festivals",
    "Amsterdamse kunst en cultuur",
    "MBO culturele netwerken",
    "Introductieweek creatieve activiteiten",
    "Culturele participatie Amsterdam",
    "MBO studenten kunstbeleving",
    "Amsterdamse culturele initiatieven",
    "MBO culturele evenementenweek",
    "INTROWEEK culturele ervaringen",
    "MBO creatieve ontdekkingen",
    "Culturele oriëntatieweek Amsterdam",
    "MBO studenten culturele integratie",
    "Amsterdamse culturele diversiteit",
    "MBO culturele participatieweek",
    "INTROWEEK creatieve evenementen",
    "MBO culturele samenwerking Amsterdam",
    "Amsterdamse cultuur en kunst",
    "Roc van Amsterdam INTROWEEK",
    "ROCvA",
    "INTROWEEK ROCvA",
    "ROCvA cultuurprogramma",
    "MBO Amsterdam INTROWEEK",
    "ROC van Amsterdam Flevoland"
  ],
  authors: [{ name: "Team CUCO" }],
  openGraph: {
    title: "Culturele INTROWEEK MBO 2026",
    description:
      "Ontdek Amsterdam door kunst en cultuur. 31 augustus - 4 september 2026.",
    type: "website",
    locale: "nl_NL",
    siteName: "Culturele INTROWEEK MBO",
    images: [
      {
        url: "/hero-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Culturele INTROWEEK MBO 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Culturele INTROWEEK MBO 2026",
    description:
      "Ontdek Amsterdam door kunst en cultuur. 31 augustus - 4 september 2026.",
    images: ["/hero-banner.jpg"],
  },
  robots: "index, follow",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className={`${inter.variable} ${poppins.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#8a8a8a" />
        <meta
          name="apple-mobile-web-app-title"
          content="Culturele INTROWEEK MBO"
        />

        {/* DNS Prefetch for external resources */}
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://maps.googleapis.com" />
        <link rel="dns-prefetch" href="https://www.instagram.com" />

        {/* Preconnect for critical external resources */}
        <link
          rel="preconnect"
          href="https://www.youtube.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://maps.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">
        <AnalyticsTracker />
        <Analytics />
        <Navigation />
        {children}
        <BackToTop />
        <AccessibilityMenu />
        <Toaster />
      </body>
    </html>
  );
}
