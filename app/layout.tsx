import type { Metadata } from "next";
import { Crimson_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const crimson = Crimson_Pro({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "BaZi Reading | 八字命理",
  description:
    "Discover your Four Pillars of Destiny with AI-powered BaZi readings. Explore personality, relationships, career, and 9 more life prospects based on ancient Chinese astrology.",
  keywords: ["bazi", "八字", "four pillars", "chinese astrology", "fortune telling", "destiny"],
  openGraph: {
    title: "BaZi Reading | 八字命理",
    description: "Discover your Four Pillars of Destiny",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${crimson.variable} ${jetbrains.variable} antialiased font-serif`}
      >
        {children}
      </body>
    </html>
  );
}
