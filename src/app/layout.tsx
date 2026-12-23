import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drinktin",
  description:
    "Six small-batch canned beers from Bengaluru. One can, one scroll, one story.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
