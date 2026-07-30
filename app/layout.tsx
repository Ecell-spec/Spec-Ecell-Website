import type { Metadata } from "next";
import "./globals.css";
import GridBackground from "@/components/GridBackground";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "SPEC E-CELL | Empowering Innovators & Entrepreneurs",
  description: "Official Entrepreneurship Cell of St. Peter's Engineering College. Empowering the next generation of innovators and entrepreneurs.",
  keywords: ["SPEC ECELL", "St Peters Engineering College", "Entrepreneurship Cell", "Startups", "Innovation", "Hyderabad"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased dark">
      <body className="relative min-h-screen flex flex-col bg-black text-white selection:bg-white selection:text-black">
        {/* Fixed Interactive Canvas 2D Grid Background */}
        <GridBackground />

        {/* Floating Pill Navigation */}
        <Navbar />

        {/* Main Content Area */}
        <main className="relative z-10 flex-grow pt-24 pb-16">
          {children}
        </main>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
