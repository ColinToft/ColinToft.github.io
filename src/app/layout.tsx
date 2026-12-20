import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import { LOOKS, LOOK_PARAM } from "@/lib/look";
import "./globals.css";

const serif = Newsreader({ subsets: ["latin"], variable: "--font-serif", axes: ["opsz"] });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const description = "Colin Toft: compilers at NVIDIA, previously an Anthropic Fellow in AI control. Waterloo CS.";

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

// Runs before first paint, so a ?look=5s link never flashes the full page first.
const lookScript = `(function(){try{var v=new URLSearchParams(location.search).get(${JSON.stringify(
    LOOK_PARAM,
)});if(${JSON.stringify(LOOKS)}.indexOf(v)>=0)document.documentElement.dataset.look=v;}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" data-look="30s" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: lookScript }} />
            </head>
            <body>
                <div className="stars" aria-hidden="true">
                    <div className="stars__far" />
                    <div className="stars__near" />
                </div>
                {children}
            </body>
        </html>
    );
}
