import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OOLONG - The Convenience Store of DeFi",
  description: "Grab a strategy. Always open. From staking classics to looping specials — refresh your bag with our curated shelf of DeFi opportunities.",
  icons: {
    icon: "/oolong.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
