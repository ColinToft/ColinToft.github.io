"use client";

import { site } from "@/content/catalogue";
import { Bugged } from "./Bugged";
import { Odometer } from "./Odometer";

export function Footer() {
    return (
        <footer className='footer'>
            <span>
                <Bugged bug='copyright-year' source='footer.copyright' />
            </span>
            <nav className='footer-links' aria-label='Elsewhere'>
                <a href={site.links.linkedin} target='_blank' rel='noopener noreferrer'>
                    LinkedIn
                </a>
                <a href={site.links.github} target='_blank' rel='noopener noreferrer'>
                    <Bugged bug='github-typo' source='footer.github' />
                </a>
                <a href={site.links.email}>Email</a>
                <a href={site.links.resume}>Résumé</a>
            </nav>
            <Odometer />
        </footer>
    );
}
