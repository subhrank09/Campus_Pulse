
import type { Metadata } from "next";
// @ts-expect-error Next.js handles global CSS imports during builds.
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusPulse | Your Campus Food Ecosystem",
  description:
    "Discover affordable food, join group orders and unlock student rewards with CampusPulse.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
