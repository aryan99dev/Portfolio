
import type { Metadata } from "next";
import { Geist, Geist_Mono, Amarante, Jost, Potta_One } from "next/font/google";
import { Syne_Mono } from "next/font/google";
import "./globals.css";
import Grain from "@/components/Background/Grain";
import Navbar from "@/components/NavBar/navbar";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import { ProgressiveBlur } from "@/components/motion-primitives/progressive-blur";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const amarante = Amarante({
  variable: "--font-amarante",
  subsets: ["latin"],
  weight: "400",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const pottaOne = Potta_One({
  variable: "--font-potta",
  subsets: ["latin"],
  weight: "400",
});

const syneMono = Syne_Mono({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Aryan Sharma",
  description:
    "Full-stack developer and software engineer passionate about creating innovative web applications and digital solutions. Explore my projects, skills, and experience in modern web technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${amarante.variable} ${jost.variable} ${pottaOne.variable} ${syneMono.variable} antialiased bg-gradient-to-t from-[#242424] to-[#020202]`}
      >
        <SmoothScrollProvider>
          <Navbar />
          {/* <SideText /> */}
          {children}
          <Grain />
          <ProgressiveBlur
        className='pointer-events-none fixed bottom-0 left-0 h-[30%] w-full'
        blurIntensity={5}
        />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
