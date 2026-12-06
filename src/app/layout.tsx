import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "katex/dist/katex.min.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const metadataBase = new URL(siteUrl);

export const metadata: Metadata = {
  title: "Andrew Cheng | Researcher & Engineer",
  description: "Researcher and engineer working across artificial intelligence, computer vision, and web development.",
  metadataBase,
  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/images/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f8fa] font-sans text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}