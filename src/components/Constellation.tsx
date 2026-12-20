"use client";

// "Things I've made": the project constellation. Each star's brightness and colour
// encode momentum (see lib/momentum); its card opens right beside it.

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { edges, starEntries, type StarEntry } from "@/content/catalogue";
import { placeCard } from "@/lib/geometry";
import { formatMagnitude, starLook } from "@/lib/momentum";
import Text from "./Text";

const OPEN_EVENT = "planetarium:open-star";

/** Open a star's card from anywhere on the page (e.g. a row's "in the sky" link). */
export function openStar(id: string): void {
    window.dispatchEvent(new CustomEvent<string>(OPEN_EVENT, { detail: id }));
}

function useIsPhone(): boolean {
    const [phone, setPhone] = useState(false);
    useEffect(() => {
        const q = window.matchMedia("(max-width: 640px)");
        const update = () => setPhone(q.matches);
        update();
        q.addEventListener("change", update);
        return () => q.removeEventListener("change", update);
    }, []);
    return phone;
}

function cardStyle(e: StarEntry, layout: "desktop" | "phone"): CSSProperties {
    const { x, y } = e.star[layout];
    const place = placeCard({ x, y }, layout);
    const v: CSSProperties =
        place.vertical === "below" ? { top: `calc(${y}% + 24px)` } : { bottom: `calc(${100 - y}% + 24px)` };
    if (place.mode === "stacked") return { ...v, left: 0, right: 0 };
    return place.horizontal === "right-of-star"
        ? { ...v, left: `calc(${x}% + 20px)` }
        : { ...v, right: `calc(${100 - x}% + 20px)` };
}

export default function Constellation() {
    const stars = starEntries();
    const phone = useIsPhone();
    const layout = phone ? "phone" : "desktop";
    const [selected, setSelected] = useState<string | null>(null);
    const sectionRef = useRef<HTMLElement>(null);
    const buttons = useRef(new Map<string, HTMLButtonElement>());
    const byId = new Map(stars.map((s) => [s.id, s]));
    const sel = selected ? byId.get(selected) : undefined;

    const close = useCallback(() => {
        setSelected((cur) => {
            if (cur) buttons.current.get(cur)?.focus();
            return null;
        });
    }, []);

    useEffect(() => {
        const onOpen = (ev: Event) => {
            const id = (ev as CustomEvent<string>).detail;
            setSelected(id);
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            buttons.current.get(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
            buttons.current.get(id)?.focus({ preventScroll: true });
        };
        const onKey = (ev: KeyboardEvent) => {
            if (ev.key === "Escape") close();
        };
        window.addEventListener(OPEN_EVENT, onOpen);
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener(OPEN_EVENT, onOpen);
            window.removeEventListener("keydown", onKey);
        };
    }, [close]);

    useEffect(() => {
        if (!selected) return;
        const onDown = (ev: PointerEvent) => {
            if (!sectionRef.current?.contains(ev.target as Node)) setSelected(null);
        };
        document.addEventListener("pointerdown", onDown);
        return () => document.removeEventListener("pointerdown", onDown);
    }, [selected]);

    const look = sel ? starLook(sel.star.status) : null;

    return (
        <section className='made' aria-labelledby='made' ref={sectionRef}>
            <h2 id='made'>Things I&apos;ve made</h2>
            <p className='hint'>Click a star. The project opens right beside it.</p>
            <div
                className={`constellation ${layout}`}
                onClick={(e) => {
                    if (e.target === e.currentTarget) setSelected(null);
                }}
            >
                <svg className='edges' viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
                    {edges.map(([a, b]) => {
                        const p = byId.get(a)!.star[layout];
                        const q = byId.get(b)!.star[layout];
                        const lit = selected === a || selected === b;
                        return (
                            <line
                                key={`${a}-${b}`}
                                x1={p.x}
                                y1={p.y}
                                x2={q.x}
                                y2={q.y}
                                className={lit ? "lit" : undefined}
                                vectorEffect='non-scaling-stroke'
                            />
                        );
                    })}
                </svg>
                {stars.map((e) => {
                    const pos = e.star[layout];
                    const l = starLook(e.star.status);
                    const on = selected === e.id;
                    return (
                        <button
                            key={e.id}
                            id={`star-${e.id}`}
                            ref={(el) => {
                                if (el) buttons.current.set(e.id, el);
                                else buttons.current.delete(e.id);
                            }}
                            className={`star label-${pos.label}${on ? " on" : ""}${l.variable ? " variable" : ""}`}
                            style={
                                {
                                    left: `${pos.x}%`,
                                    top: `${pos.y}%`,
                                    "--size": `${on ? l.size + 3 : l.size}px`,
                                    "--glow": `${on ? l.glow + 6 : l.glow}px`,
                                    "--star": l.color,
                                    "--halo": l.halo,
                                } as CSSProperties
                            }
                            aria-pressed={on}
                            aria-controls={on ? "star-card" : undefined}
                            aria-label={`${e.star.name}, ${l.words}`}
                            onClick={() => setSelected(on ? null : e.id)}
                        >
                            <span className='star-dot' aria-hidden='true' />
                            <span className='star-name'>
                                <Text>{e.star.name}</Text>
                            </span>
                        </button>
                    );
                })}
                {sel && look && (
                    <div id='star-card' className='card' role='region' aria-label={sel.star.name} style={cardStyle(sel, layout)}>
                        <button className='card-close' onClick={close} aria-label='Close'>
                            ×
                        </button>
                        <div className='card-title'>{sel.star.name}</div>
                        <div className='card-meta'>
                            <Text>{sel.star.year}</Text>
                            <span aria-hidden='true'> · </span>
                            <span title='Lower magnitude means brighter, like real stars'>
                                {formatMagnitude(look.magnitude)}, {look.words}
                            </span>
                        </div>
                        {sel.details.map((d, i) => (
                            <p key={i}>
                                {d.lead && <b>{d.lead}</b>}
                                <Text>{d.body}</Text>
                            </p>
                        ))}
                        <div className='chips'>
                            {sel.star.tags.map((t) => (
                                <span key={t} className='chip'>
                                    {t}
                                </span>
                            ))}
                        </div>
                        {sel.star.links && (
                            <div className='card-links'>
                                {sel.star.links.map((lnk) => (
                                    <a key={lnk.href} href={lnk.href} target='_blank' rel='noopener noreferrer'>
                                        {lnk.label} ↗
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
            <p className='legend'>
                <span className='legend-key'>magnitude = momentum</span> brighter and bluer means active now, dimmer and
                peach means quiet lately, and the pulsing star is being rebuilt.
            </p>
        </section>
    );
}
