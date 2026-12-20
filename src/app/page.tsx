import Constellation from "@/components/Constellation";
import Rows from "@/components/Rows";
import Sky from "@/components/Sky";
import SkyNote from "@/components/SkyNote";
import SoundToggle from "@/components/SoundToggle";
import Text from "@/components/Text";
import { links, person } from "@/content/catalogue";

const contact = [
    { label: "Email", href: links.email },
    { label: "GitHub", href: links.github },
    { label: "LinkedIn", href: links.linkedin },
    { label: "Résumé", href: links.resume },
];

export default function Home() {
    return (
        <>
            <Sky />
            <main className='page'>
                <header className='hero'>
                    <h1>{person.name}</h1>
                    <p className='subtitle'>{person.subtitle}</p>
                    <p className='intro'>
                        <Text>{person.intro}</Text>
                    </p>
                    <nav className='contact' aria-label='Contact'>
                        {contact.map((c) => (
                            <a key={c.label} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                {c.label}
                            </a>
                        ))}
                    </nav>
                </header>
                <Rows />
                <Constellation />
                <footer className='footer'>
                    <SkyNote />
                    <div className='footer-row'>
                        <span>© 2026 Colin Toft</span>
                        <SoundToggle />
                        <span className='footer-links'>
                            {contact.map((c) => (
                                <a key={c.label} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                    {c.label}
                                </a>
                            ))}
                        </span>
                    </div>
                </footer>
            </main>
        </>
    );
}
