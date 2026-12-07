// Root layout for ORANGE: loads Inter font, ThemeProvider, and MotionProvider globally.
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SidebarPrePaintScript } from "@/components/shell/sidebar-pre-paint-script";
import { ThemePrePaintScript } from "@/components/theme/theme-pre-paint-script";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ORANGE",
    template: "%s · ORANGE",
  },
  description:
    "Official college information and student hangout platform for verified campus members.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ORANGE",
  },
};

export const viewport: Viewport = {
  themeColor: "#17251f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="relative flex min-h-full flex-col font-sans">
        <ThemePrePaintScript />
        <SidebarPrePaintScript />
        <ThemeProvider>
          <MotionProvider>
            <div className="relative z-10 flex min-h-full flex-1 flex-col">
              {children}
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
