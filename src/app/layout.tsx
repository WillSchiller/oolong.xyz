import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "OOLONG - Free STDF to CSV Converter",
  description: "Convert semiconductor test data instantly. Provably private — your data never leaves your browser. Open source.",
  keywords: ["stdf converter", "stdf to csv", "stdf parser", "stdf viewer", "stdf to excel", "semiconductor test data", "stdf v4"],
  icons: {
    icon: "/oolong.png",
  },
  alternates: {
    canonical: "https://oolong.xyz",
    languages: {
      "en-US": "https://oolong.xyz",
      "vi": "https://oolong.xyz/vi",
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
        <link rel="alternate" hrefLang="en-US" href="https://oolong.xyz" />
        <link rel="alternate" hrefLang="vi" href="https://oolong.xyz/vi" />
        <link rel="alternate" hrefLang="x-default" href="https://oolong.xyz" />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-NM17H5WWBL"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-NM17H5WWBL');
          `}
        </Script>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
