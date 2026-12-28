import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UIT Fresher Welcome 2027 | Royalty Voting",
  description: "Vote for the UIT Fresher Welcome King and Queen.",
  openGraph: {
    title: "UIT Fresher Welcome 2027",
    description: "Choose one King nominee and one Queen nominee.",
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
