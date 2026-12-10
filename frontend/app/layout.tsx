import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yash AI · Voice Assistant",
  description: "Talk to Yash AI, your friendly voice assistant.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
