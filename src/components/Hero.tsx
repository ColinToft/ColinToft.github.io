"use client";

import { site } from "@/content/catalogue";
import { Bugged, useVisualBug } from "./Bugged";
import { Rich } from "./Rich";
import { useToys } from "./ToyProvider";

export const TANGLE_EVENT = "toybox:tangle";

export function Hero() {
    const kerning = useVisualBug("name-kerning");
    const { openSideTask, startHunt, hunting } = useToys();

    return (
        <header className='hero'>
            <h1 className='hero-name'>
                {kerning.active ? (
                    <span className='bug' {...kerning.props}>
                        <span aria-hidden='true'>
                            Colin <span style={{ letterSpacing: "0.14em" }}>To</span>ft
                        </span>
                        <span className='sr-only'>{site.name}</span>
                    </span>
                ) : (
                    site.name
                )}
            </h1>
            <p className='mono hero-sub'>
                <Bugged bug='subtitle-typo' source='subtitle' />
            </p>
            <nav className='mono hero-links' aria-label='Contact'>
                <a href={site.links.email}>email</a>
                <a href={site.links.linkedin} target='_blank' rel='noopener noreferrer'>
                    linkedin
                </a>
                <a href={site.links.github} target='_blank' rel='noopener noreferrer'>
                    github
                </a>
                <a href={site.links.resume}>résumé</a>
            </nav>

            <p className='intro'>
                <Rich text={site.intro} />
            </p>

            {/* DRAFT: Colin to approve (toy shelf copy) */}
            <p className='mono shelf'>
                <span className='shelf-label'>this page is a toybox:</span>{" "}
                <button type='button' className='shelf-toy' onClick={openSideTask}>
                    side task
                </button>
                <span aria-hidden='true'> · </span>
                <button
                    type='button'
                    className='shelf-toy'
                    onClick={() => {
                        document.getElementById("made")?.scrollIntoView({ block: "start" });
                        window.dispatchEvent(new Event(TANGLE_EVENT));
                    }}
                >
                    untangle the sky
                </button>
                <span aria-hidden='true'> · </span>
                <button type='button' className='shelf-toy' onClick={startHunt} disabled={hunting}>
                    run the validator
                </button>
                <span className='shelf-hidden'> · and two that hide</span>
            </p>
        </header>
    );
}
