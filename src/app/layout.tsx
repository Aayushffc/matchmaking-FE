import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { PlatformProvider } from "@/components/providers/platform-provider";
import { MotionProvider } from "@/components/ui/motion";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Concord | Matchmaking Operations Platform",
    template: "%s | Concord",
  },
  description:
    "Internal matchmaking platform for member profiles, explainable compatibility recommendations, and two-stage email introductions.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground flex flex-col">
        <MotionProvider>
          <PlatformProvider>{children}</PlatformProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
