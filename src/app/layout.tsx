import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const instrument = localFont({
  src: [
    {
      path: "../../public/fonts/instrument-serif-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/instrument-serif-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tree to Sea — The Studio | An interactive concept by ANEN Builds",
  description:
    "An independent interactive concept exploring handcrafted wooden surfboards in 3D. Crafted by nature, shaped for the ocean.",
  metadataBase: new URL("https://tree-to-sea-concept.vercel.app"),
  openGraph: {
    title: "Tree to Sea — The Studio",
    description:
      "An interactive concept exploring the shape, texture and detail of handcrafted wooden surfboards.",
    type: "website",
    siteName: "Tree to Sea — The Studio",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f8f7f4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-AU"
      className={`${GeistSans.variable} ${GeistMono.variable} ${instrument.variable}`}
      style={{ colorScheme: "light" }}
    >
      <body>{children}</body>
    </html>
  );
}
