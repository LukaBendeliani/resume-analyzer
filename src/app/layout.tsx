import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Resume Analyzer | AI-Powered Resume Review",
  description: "Get instant AI-powered feedback on your resume. Improve your ATS score, identify skill gaps, and land more interviews.",
  keywords: ["resume analyzer", "resume review", "ATS checker", "resume feedback", "AI resume", "career tools"],
  authors: [{ name: "Luka Bendeliani" }],
  openGraph: {
    title: "Resume Analyzer | AI-Powered Resume Review",
    description: "Get instant AI-powered feedback on your resume. Improve your ATS score and land more interviews.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
