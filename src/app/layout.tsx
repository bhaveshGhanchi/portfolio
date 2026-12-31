import type { Metadata } from "next";
import { IBM_Plex_Mono, Source_Sans_3, Syne } from "next/font/google";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const title = "Bhavesh Ghanchi — Network and Distributed Systems";
const description =
  "USC MS CS '26 building network systems, distributed systems, observability, and AI infrastructure. Projects: LEAP, NimbusKV, OTAS, PrepLoop.";
const images = [
  {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: "Bhavesh Ghanchi, network and distributed systems. LEAP, NimbusKV, OTAS.",
  },
];

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-ten-fawn-43.vercel.app"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink">{children}</body>
    </html>
  );
}
