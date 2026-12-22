import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Varela_Round } from "next/font/google";
import "./globals.css";

const body = Nunito_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Varela_Round({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "PetCard · Pet photo collection",
  description: "Help the PetCard team test pet recognition by sharing photos of your pet.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#C2410C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
