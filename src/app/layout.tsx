import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Lora, Noto_Serif_SC } from "next/font/google";
import { getServerSession } from "next-auth";
import type { ReactNode } from "react";
import { ChatAssistant } from "@/components/chat/ChatAssistant";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PageTransition } from "@/components/ui/PageTransition";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { authOptions } from "@/server/auth/options";
import "./globals.css";

const bodyFont = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const hanziFont = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-hanzi",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#C4241E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description:
    "Nền tảng học tiếng Trung chuẩn HSK 1 đến HSK 4 cho người Việt với Pinyin & 4 thanh điệu, Flashcard, SRS, Ngữ pháp HSK, Từ điển Trung–Việt và Đấu trường Sprite-Stacking 3D.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions).catch(() => null);

  return (
    <html lang="vi" className={`${bodyFont.variable} ${displayFont.variable} ${hanziFont.variable}`} suppressHydrationWarning>
      <body className="graph-paper flex min-h-screen flex-col">
        <AuthProvider session={session}>
          <ThemeProvider>
            <ProgressProvider>
              <Navbar />
              <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:pt-8 lg:pb-10">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
              <MobileBottomNav />
              <ChatAssistant />
            </ProgressProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
