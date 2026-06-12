import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { StoreProvider } from "@/lib/store";
import Confetti from "@/components/Confetti";
import Toasts from "@/components/Toasts";
import BadgeCelebration from "@/components/BadgeCelebration";
import ReminderEngine from "@/components/ReminderEngine";

export const metadata: Metadata = {
  title: "FitCoach AI — Your Personal Nutrition & Fitness Coach",
  description:
    "AI-powered personalized nutrition plans, workout programming, adaptive calorie targets and progress tracking.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10b981",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <ThemeProvider>
          <StoreProvider>
            {children}
            <Toasts />
            <Confetti />
            <BadgeCelebration />
            <ReminderEngine />
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
