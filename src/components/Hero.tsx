import { PERSON, entries } from "@/content/catalogue";
import { Eyepieces } from "./Eyepieces";
import { Text } from "./Text";

export function Hero() {
    const lately = entries.filter((e) => e.thread?.band === "now");
    return (
        <header className="hero" data-anchor>
            <h1 className="hero__name">{PERSON.name}</h1>
            <p className="hero__sub">{PERSON.subtitle}</p>
            <ul className="hero__essentials" aria-label="In short">
                {PERSON.essentials.map((s) => (
                    <li key={s}>{s}</li>
                ))}
            </ul>
            <p className="hero__intro depth-30">
                <Text>{PERSON.intro}</Text>
            </p>
            <nav className="hero__links" aria-label="Contact">
                {PERSON.contact.map((l) => (
                    <a key={l.label} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {l.label}
                    </a>
                ))}
            </nav>
            <Eyepieces />

            {/* The five-second version stops here. */}
            <section className="only-5s five" aria-label="Lately">
                <h2 className="five__h">Lately</h2>
                <ul>
                    {lately.map((e) => (
                        <li key={e.id}>{e.title}</li>
                    ))}
                </ul>
                <p className="five__note">That&apos;s the five-second version.</p>
            </section>
        </header>
    );
}
