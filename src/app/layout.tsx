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

const SITE_URL = "https://sagarsen2003.github.io/antarctica-x-atlas/";
const OG_IMAGE_URL =
  "https://sagarsen2003.github.io/antarctica-x-atlas/og-preview.png";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ANTARCTICA X ATLAS — Polar Telemetry, Stations & Expedition Explorer",
  description:
    "Interactive 3D polar globe of Antarctica, 30 international Antarctic research stations directory with live Open-Meteo weather telemetry, landmarks, austral season planner, and expedition logistics.",
  keywords: [
    "Antarctica",
    "Antarctica X Atlas",
    "Antarctica map",
    "3D Antarctica globe",
    "Antarctic research stations",
    "Antarctica live weather",
    "South Pole telemetry",
    "McMurdo Station",
    "Bharati Station",
    "Maitri Station",
    "Antarctica expedition guide",
  ],
  authors: [{ name: "Sagar Sengupta", url: "https://github.com/Sagarsen2003" }],
  alternates: {
    canonical: SITE_URL,
  },
  verification: {
    google: "M9568Q_irqaByhw9EhIf06S3ZhXMhtU2l9Aau2XEfJ8",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "ANTARCTICA X ATLAS",
    title: "ANTARCTICA X ATLAS — Polar Telemetry, Stations & Expedition Explorer",
    description:
      "Explore Antarctica in interactive 3D & 2D polar stereographic projection with 30 research stations, live Open-Meteo weather, iconic landmarks, and expedition logistics.",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1440,
        height: 860,
        alt: "ANTARCTICA X ATLAS interactive 3D polar globe and research stations dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ANTARCTICA X ATLAS — Interactive 3D Polar Globe & Research Stations",
    description:
      "Interactive 3D Antarctica globe, 30 international research stations with live weather telemetry, landmarks, and austral summer expedition planner.",
    images: [OG_IMAGE_URL],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "ANTARCTICA X ATLAS",
  alternateName: ["Antarctica X Atlas", "Antarctica Atlas"],
  url: SITE_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web Browser",
  description:
    "Interactive 3D polar globe of Antarctica, 30 international Antarctic research stations directory with live Open-Meteo weather telemetry, landmarks, austral season planner, and expedition logistics.",
  about: {
    "@type": "Place",
    name: "Antarctica",
  },
  author: {
    "@type": "Person",
    name: "Sagar Sengupta",
    url: "https://github.com/Sagarsen2003",
  },
  image: OG_IMAGE_URL,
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
