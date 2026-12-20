import { PERSON } from "@/content/catalogue";

export function Footer() {
    return (
        <footer className="footer">
            <span>© {new Date().getFullYear()} {PERSON.name}</span>
            <nav aria-label="Contact" className="footer__links">
                {PERSON.contact.map((l) => (
                    <a key={l.label} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {l.label}
                    </a>
                ))}
            </nav>
        </footer>
    );
}
