import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Macial — Post Once, Publish Everywhere",
  description:
    "Macial is the all-in-one social media management platform. Schedule, bulk upload, AI-optimize captions and publish to every platform from one dashboard.",
  metadataBase: new URL("https://macial.io"),
  openGraph: {
    title: "Macial — Post Once, Publish Everywhere",
    description:
      "Manage all your social media from one dashboard. Schedule, bulk upload, AI-optimize captions and publish to every platform with a single click.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-ink antialiased">{children}</body>
    </html>
  );
}
