import type { Metadata } from "next";
import "./globals.css";
import RevealObserver from "@/components/RevealObserver";

export const metadata: Metadata = {
  title: "Peak Pursuit | Himalayan Guiding, With Care",
  description:
    "Peak Pursuit is a Nepali-owned and operated trekking company in Kathmandu. Private and small-group treks in the Himalaya, planned around you, with all the logistics handled.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <RevealObserver />
        {children}
      </body>
    </html>
  );
}
