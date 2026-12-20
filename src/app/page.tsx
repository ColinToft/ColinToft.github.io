import { site } from "@/content/catalogue";
import { Bugged } from "@/components/Bugged";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { PageTwist } from "@/components/PageTwist";
import { Rows } from "@/components/Rows";
import { SideTask } from "@/components/SideTask";
import { Sky } from "@/components/Sky";
import { ToyProvider } from "@/components/ToyProvider";
import { ValidatorHud } from "@/components/ValidatorHud";

export default function Home() {
    return (
        <ToyProvider>
            <div className='starfield'>
                <main id='page' className='page'>
                    <Hero />
                    <Rows />
                    <section id='made' className='made' aria-labelledby='made-h'>
                        <h2 id='made-h'>
                            <Bugged bug='made-heading' source='heading.made' />
                        </h2>
                        <p className='hint'>{site.headings.skyHint}</p>
                        <Sky />
                    </section>
                    <Footer />
                </main>
            </div>
            <SideTask />
            <ValidatorHud />
            <PageTwist targetId='page' />
        </ToyProvider>
    );
}
