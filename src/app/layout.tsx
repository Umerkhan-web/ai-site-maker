import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Site Maker",
  description: "Generate, edit, and export landing pages with AI.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* app-bg gives the smokey purple/black texture from globals.css */}
      <body className={`${geistSans.variable} ${geistMono.variable} app-bg antialiased text-gray-100 min-h-screen`}>
        <Header />
        {children}
      </body>
    </html>
  );
}
