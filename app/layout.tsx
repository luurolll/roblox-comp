
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roblox Companion",
  description: "A private dashboard for Roblox profile lookups.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
