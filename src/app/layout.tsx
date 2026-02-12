import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MantineProvider, ColorSchemeScript, createTheme } from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dropzone/styles.css";
import "./globals.css";
import { LanguageProvider } from "./LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OEE Analyzer | Overall Equipment Effectiveness Calculator",
  description: "Professional OEE (Overall Equipment Effectiveness) calculator tool for measuring manufacturing efficiency. Analyze availability, performance, and quality metrics.",
  keywords: ["OEE", "Overall Equipment Effectiveness", "manufacturing", "efficiency", "production", "metrics"],
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
};

const theme = createTheme({
  primaryColor: "blue",
  fontFamily: "Inter, sans-serif",
  defaultRadius: "md",
  colors: {
    dark: [
      "#f1f5f9",
      "#e2e8f0",
      "#94a3b8",
      "#64748b",
      "#475569",
      "#334155",
      "#1e293b",
      "#0f172a",
      "#0a0f1a",
      "#050810",
    ],
  },
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning data-mantine-color-scheme="dark">
      <head>
        <ColorSchemeScript defaultColorScheme="dark" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <MantineProvider theme={theme} defaultColorScheme="dark">
          <LanguageProvider>
            {children}
          </LanguageProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
