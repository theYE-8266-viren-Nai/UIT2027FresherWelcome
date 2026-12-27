import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UIT Fresher Welcome 2027 | Queen & Princess",
  description: "Vote for the UIT Fresher Welcome Queen and Princess.",
  openGraph: {
    title: "UIT Fresher Welcome 2027",
    description: "Choose one Queen and one Princess from the ten nominees.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="my">
      <body>{children}</body>
    </html>
  );
}
