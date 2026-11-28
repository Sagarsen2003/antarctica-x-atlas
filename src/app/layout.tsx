import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ANTARCTICA X ATLAS — Polar Telemetry, Stations & Expedition Explorer",
  description:
    "Interactive 3D polar globe, international Antarctic research stations directory with live Open-Meteo weather telemetry, austral season planner, and expedition logistics.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060B14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark antialiased`}
    >
      <body className="min-h-[100dvh] font-sans selection:bg-[#38BDF8]/30">
        {children}
      </body>
    </html>
  );
}
