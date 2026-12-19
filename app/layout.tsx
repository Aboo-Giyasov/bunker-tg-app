import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bunker — Telegram Mini App",
  description: "Bunker shou o‘yini uchun Telegram Mini App",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
