import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "SPORTX — AI-Powered Sports Talent Assessment", template: "%s — SPORTX" },
  description: "Discover sporting potential through AI-assisted movement analysis and performance assessment.",
  keywords: ["sports", "talent", "AI", "assessment", "athlete", "scouting", "SIH"],
  openGraph: {
    title: "SPORTX — AI-Powered Sports Talent Assessment",
    description: "Discover sporting potential through AI-assisted movement analysis and performance assessment.",
    type: "website",
    siteName: "SPORTX"
  }
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
