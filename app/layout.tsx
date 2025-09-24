import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { PWAProvider } from "@/components/pwa-provider";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";
import "./globals.css";

export const metadata: Metadata = {
  title: "budgy - Personal Finance Tracker",
  description: "Simple budgeting app for tracking expenses",
  generator: "Nitish",
  manifest: "/manifest.json",
  themeColor: "#ffffff",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "budgy",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "budgy",
    title: "budgy - Personal Finance Tracker",
    description: "Simple budgeting app for tracking expenses",
  },
  twitter: {
    card: "summary",
    title: "budgy - Personal Finance Tracker",
    description: "Simple budgeting app for tracking expenses",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="budgy" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <PWAProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <PWAInstallPrompt />
          <Analytics />
        </PWAProvider>
      </body>
    </html>
  );
}
