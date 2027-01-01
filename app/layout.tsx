import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const title = "2026 — Muhammad Usman";
const description = "My first year as a professional developer.";
const image = {
  url: "/2026-in-code.jpg",
  width: 1200,
  height: 630,
  alt: "Muhammad Usman's 2026 personal archive beside a lamp-lit developer desk.",
};
const host =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (host ? `https://${host}` : "http://localhost:3000"),
  ),
  title,
  description,
  openGraph: { type: "website", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
    >
      <body>
        <div className="archive-scroll">{children}</div>
      </body>
    </html>
  );
}
