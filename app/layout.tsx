import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Dev Tijesunimi | Innovation Hub",
    template: "%s | Dev Tijesunimi",
  },
  description: "Building technology that helps people live better, safer, and longer. Join the waitlist for high-impact tech products including EFAA, Jesus Connect, and Cliva.",
  keywords: [
    "Software Engineer",
    "Frontend Developer",
    "AI SaaS",
    "Health Tech",
    "Next.js",
    "Waitlist",
    "EFAA",
    "Cliva AI",
    "Jesus Connect",
  ],
  authors: [{ name: "Tijesunimi" }],
  creator: "Tijesunimi",
  metadataBase: new URL("https://your-actual-domain.com"), // IMPORTANT: Replace with your deployed URL
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Dev Tijesunimi | Innovation Hub",
    description: "Building technology that helps people live better, safer, and longer. Be part of the story.",
    siteName: "Dev Tijesunimi Portfolio",
    images: [
      {
        url: "/og-image.jpg", // Add a cool 1200x630 image to your /public folder
        width: 1200,
        height: 630,
        alt: "Dev Tijesunimi Innovation Hub Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dev Tijesunimi | Innovation Hub",
    description: "Building technology that helps people live better, safer, and longer.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
