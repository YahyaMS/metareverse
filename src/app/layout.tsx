import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import Navigation from "@/components/navigation";
import { Providers } from "@/components/session-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MetaReverse - Health Tracking Platform",
  description: "Medical-grade coaching for diabetes/obesity reversal through diet, intermittent fasting, and exercise",
  keywords: ["MetaReverse", "Health Tracking", "Diabetes", "Obesity", "Health Coaching", "Nutrition"],
  authors: [{ name: "MetaReverse Team" }],
  openGraph: {
    title: "MetaReverse - Health Tracking Platform",
    description: "Medical-grade coaching for diabetes/obesity reversal",
    url: "https://metareverse.app",
    siteName: "MetaReverse",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MetaReverse - Health Tracking Platform",
    description: "Medical-grade coaching for diabetes/obesity reversal",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          <div className="flex">
            <Navigation />
            <main className="flex-1 md:ml-64 min-h-screen">
              {children}
            </main>
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
