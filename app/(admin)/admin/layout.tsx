import type { Metadata } from "next";
import "../../globals.css";
import { display, mono } from "@/lib/fonts";

export const metadata: Metadata = {
  title: {
    default: "Studio — Zidan Mubarak",
    template: "%s · Studio",
  },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-svh bg-surface text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
