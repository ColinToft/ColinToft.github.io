import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-serif" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });

const description = "Colin Toft: programmer in San Francisco. Compilers at NVIDIA; previously an Anthropic Fellow in AI control.";

export const metadata: Metadata = {
    title: "Colin Toft",
    description,
    openGraph: {
        title: "Colin Toft",
        description,
        url: "https://colintoft.com",
        siteName: "Colin Toft",
        type: "website",
        images: [{ url: "https://colintoft.com/images/cover.webp", width: 1200, height: 630, alt: "Colin Toft" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Colin Toft",
        description,
        images: ["https://colintoft.com/images/cover.webp"],
    },
};

export const viewport: Viewport = { themeColor: "#0e1326" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang='en' className={`${newsreader.variable} ${inter.variable} ${mono.variable}`}>
            <body>{children}</body>
        </html>
    );
}
