import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Usage | Operations",
  description: "Thirty day service usage, reliability, latency, cost, and data quality overview.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
