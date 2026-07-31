import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { MotionProvider } from "@/components/providers/motion-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "North Star - Performance Auto Parts",
    template: "%s | North Star",
  },
  description:
    "Precision-fit performance and OEM auto parts. Brakes, suspension, engine, wheels, exhaust and electrical - matched to your exact vehicle.",
};

export const viewport: Viewport = {
  themeColor: "#08090b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontVariables} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-carbon text-chrome">
        <MotionProvider>
          <SmoothScroll />
          {children}
          <Toaster position="bottom-right" />
        </MotionProvider>
      </body>
    </html>
  );
}
