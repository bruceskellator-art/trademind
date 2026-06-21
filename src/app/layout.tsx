import type { Metadata } from "next";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppFooter } from "@/components/layout/AppFooter";
import { isDemoMode } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TradeMind — honest stock research",
  description:
    "An honest stock-research companion for everyday investors. Source-grounded memos, calibrated confidence, and a public track record.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const isDemo = isDemoMode();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-bg text-text">
        <ThemeScript />
        <AppHeader isDemo={isDemo} />
        <main className="flex-1">{children}</main>
        <AppFooter isDemo={isDemo} />
      </body>
    </html>
  );
}
