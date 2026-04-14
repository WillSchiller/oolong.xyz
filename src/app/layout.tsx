import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OOLONG - Free STDF to CSV Converter",
  description: "Convert semiconductor test data instantly. Provably private — your data never leaves your browser. Open source.",
  keywords: ["stdf converter", "stdf to csv", "stdf parser", "stdf viewer", "stdf to excel", "semiconductor test data", "stdf v4"],
  icons: {
    icon: "/oolong.png",
    apple: "/oolong.png",
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "https://oolong.xyz",
    languages: {
      "en": "https://oolong.xyz",
      "vi": "https://oolong.xyz/vi",
      "zh-TW": "https://oolong.xyz/zh-tw",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
