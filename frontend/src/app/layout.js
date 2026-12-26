import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google";
import PrecisionCursor from "@/components/PrecisionCursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AWS Student Builder Group · NBKRIST",
  description:
    "A student-led AWS cloud community at NBKRIST — Learn, Build, Connect through workshops, cloud labs, hackathons, and meetups.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PrecisionCursor />
        {children}
      </body>
    </html>
  );
}
