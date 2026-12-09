import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { DesktopCursor } from "@/components/desktop-cursor";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Daksh Shahani",
    description: "Welcome to my portfolio!",
};

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className="h-full bg-background">
        <body
        className={`${geistSans.variable} antialiased h-full bg-background`}
        >
        <DesktopCursor />
        <main className="min-h-screen bg-background">{children}</main>
        </body>
        </html>
    );
}