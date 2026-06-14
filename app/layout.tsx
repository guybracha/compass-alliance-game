import type { Metadata } from "next";
import { Bangers, Press_Start_2P } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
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
      <body className={`${bangers.variable} ${pressStart.variable}`}>
        <div id="mobile-warn">
          <div className="mw-icon">🖥️</div>
          <div className="mw-title">Desktop Required</div>
          <div className="mw-sub">
            This game is designed for keyboard &amp; mouse.<br />
            Please open it on a <strong>desktop or laptop</strong> for the full experience.
          </div>
          <div className="mw-badge">⌨️ &nbsp; Best played on a desktop browser</div>
          <div className="mw-credit">Compass Alliance — Hero Run · Comic Edition</div>
        </div>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
