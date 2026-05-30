import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Cosmic Queue",
  description: "playlist based on the stars",
  openGraph: {
    title: "Cosmic Queue",
    description: "playlist based on the stars",
    images: [
      {
        url: "/cosmic-queue-share.png",
        width: 1920,
        height: 1080,
        alt: "Cosmic Queue"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Cosmic Queue",
    description: "playlist based on the stars",
    images: ["/cosmic-queue-share.png"]
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
