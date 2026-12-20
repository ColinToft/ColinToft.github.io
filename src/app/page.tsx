import { SiteProvider } from "@/components/Site";
import { Hero } from "@/components/Hero";
import { Sky } from "@/components/Sky";
import { Threads } from "@/components/Threads";
import { Horizon } from "@/components/Horizon";
import { Footer } from "@/components/Footer";

// One evening, read backwards: late night (now) at the top, back through the years,
// down to the glow at the horizon, where it started.
export default function Home() {
    return (
        <SiteProvider>
            <main className="page">
                <Hero />
                <Sky />
                <Threads />
                <Horizon />
            </main>
            <Footer />
        </SiteProvider>
    );
}
