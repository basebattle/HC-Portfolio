import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, DM_Sans, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Backdrop from "@/components/fx/Backdrop";
import "./globals.css";
import { HEADLINE, SITE_URL } from "@/lib/site";

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // "./" resolves to each page's own path
  alternates: { canonical: "./" },
  title: `Piyush Sharma | ${HEADLINE}`,
  description: "A US healthcare consultant who uses agentic AI to help provider leaders decide where AI pays off.",
  authors: [{ name: "Piyush Sharma" }],
  openGraph: {
    title: HEADLINE,
    description: "Decisions on denials, prior authorization and AI governance, tested with working prototypes.",
    url: "./",
    siteName: "Piyush Sharma",
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary", title: `Piyush Sharma | ${HEADLINE}` },
  icons: {
    icon: "/favicon.ico",
  },
};

// Matches the phone browser's toolbar to the page background
export const viewport: Viewport = { themeColor: "#0F1923" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${dmSerifDisplay.variable} ${dmSans.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <Backdrop />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
