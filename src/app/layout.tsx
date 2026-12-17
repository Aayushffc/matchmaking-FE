import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PlatformProvider } from "@/components/providers/platform-provider";
import { MotionProvider } from "@/components/ui/motion";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground flex flex-col">
        <MotionProvider>
          <PlatformProvider>{children}</PlatformProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
