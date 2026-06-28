import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CarFixHist",
  description: "Vehicle Maintenance Intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
