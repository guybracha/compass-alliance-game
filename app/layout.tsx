import type { Metadata } from "next";
import { Bangers, Press_Start_2P } from "next/font/google";
import "./globals.css";

const bangers    = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-bangers" });
const pressStart = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-arcade" });

export const metadata: Metadata = {
  title: "Compass Alliance — Hero Run",
  description: "Compass Alliance: Hero Run — Comic Edition",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${bangers.variable} ${pressStart.variable}`}>{children}</body>
    </html>
  );
}
