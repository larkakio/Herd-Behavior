import type { Metadata, Viewport } from "next";
import { Orbitron, Space_Grotesk } from "next/font/google";

import { Providers } from "@/components/providers";
import { baseAppId, siteUrl } from "@/lib/env";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Herd Behavior",
  description:
    "Swipe to steer a neon drone herd through the grid. Daily sync on Base.",
  icons: [{ url: "/app-icon.jpg", type: "image/jpeg" }],
  openGraph: {
    images: [{ url: "/app-thumbnail.jpg", width: 1528, height: 800 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${orbitron.variable} h-full antialiased`}
    >
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body className="min-h-dvh flex flex-col bg-bg-deep">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
