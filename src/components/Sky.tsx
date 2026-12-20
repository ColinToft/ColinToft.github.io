"use client";

// "Things I've made": the project constellation. Lines join projects that share
// an idea; stars that share nothing stay on their own. Click a star and its card
// opens right beside it (flipping near the edges). Phones get a taller layout.

import { useEffect, useState } from "react";
import { EDGES, GROUPS, SKY_DESKTOP, SKY_PHONE, stars, type SkyLayout } from "@/content/catalogue";
import { placeCard, type CardMode } from "@/lib/geometry";
import { useSite } from "./Site";
import { Text } from "./Text";

const STARS = stars();

function Card({ id, layout, mode }: { id: string; layout: SkyLayout; mode: CardMode }) {
    const { look, setStar } = useSite();
    const e = STARS.find((s) => s.id === id)!;
    const pos = placeCard(layout[id], mode);
    return (
        <div className={`card card--${mode}`} style={pos} role="dialog" aria-label={e.star.name}>
            <button type="button" className="card__close" aria-label="Close" onClick={() => setStar(null)}>
                ×
            </button>
            <h3 className="card__name">{e.star.name}</h3>
            <p className="card__status">
                <Text>{e.star.status}</Text>
            </p>
            <p className="card__text">
                <Text>{look === "5m" && e.long ? e.long : e.short}</Text>
            </p>
            <div className="chips">
                {e.star.tags.map((t) => (
                    <span key={t} className="chip">
                        {t}
                    </span>
                ))}
            </div>
            {(e.links || e.thread) && (
                <p className="card__links">
                    {e.links?.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label}
                        </a>
                    ))}
                    {e.thread && (
                        <a href={`#row-${e.id}`} onClick={() => setStar(null)}>
                            on the threads ↓
                        </a>
                    )}
                </p>
            )}
        </div>
    );
}

function Chart({ layout, mode, hoverGroup }: { layout: SkyLayout; mode: CardMode; hoverGroup: string | null }) {
    const { star, setStar } = useSite();
    const lit = (id: string) =>
        star === id || (hoverGroup !== null && GROUPS.find((g) => g.id === hoverGroup)!.members.includes(id));
    return (
        <div className={`chart chart--${mode}`}>
            <svg className="chart__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {EDGES.map((ed) => {
                    const a = layout[ed.a];
                    const b = layout[ed.b];
                    const on = (ed.group !== undefined && ed.group === hoverGroup) || star === ed.a || star === ed.b;
                    return (
                        <line
                            key={`${ed.a}-${ed.b}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            className={on ? "on" : undefined}
                            vectorEffect="non-scaling-stroke"
                        />
                    );
                })}
            </svg>
            {GROUPS.map((g) => {
                const pts = g.members.map((m) => layout[m]);
                const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
                const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
                return (
                    <span key={g.id} className="chart__group" style={{ left: `${cx + 2}%`, top: `${cy}%` }} aria-hidden="true">
                        {g.name}
                    </span>
                );
            })}
            {STARS.map((s) => {
                const p = layout[s.id];
                return (
                    <button
                        key={s.id}
                        type="button"
                        className={`star${p.left ? " star--left" : ""}${lit(s.id) ? " star--lit" : ""}`}
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                        aria-pressed={star === s.id}
                        aria-label={`${s.star.name}, show details`}
                        onClick={() => setStar(star === s.id ? null : s.id)}
                    >
                        <span className="star__dot" aria-hidden="true" />
                        <span className="star__name" aria-hidden="true">{s.star.name}</span>
                    </button>
                );
            })}
            {star && <Card id={star} layout={layout} mode={mode} />}
        </div>
    );
}

export function Sky() {
    const { star, setStar, look } = useSite();
    const [hoverGroup, setHoverGroup] = useState<string | null>(null);

    useEffect(() => {
        if (!star) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setStar(null);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [star, setStar]);

    const bridges = EDGES.filter((e) => e.group === undefined);
    const name = (id: string) => STARS.find((s) => s.id === id)!.star.name;

    return (
        <section className="sky depth-30" id="sky" aria-labelledby="sky-h" data-anchor>
            <h2 id="sky-h" className="section-h">
                Things I&apos;ve made
            </h2>
            <p className="section-sub">Click a star. Lines join projects that share an idea.</p>
            <Chart layout={SKY_DESKTOP} mode="beside" hoverGroup={hoverGroup} />
            <Chart layout={SKY_PHONE} mode="below" hoverGroup={hoverGroup} />
            <ul className="legend">
                {GROUPS.map((g) => (
                    <li key={g.id}>
                        <button
                            type="button"
                            className="legend__group"
                            onMouseEnter={() => setHoverGroup(g.id)}
                            onMouseLeave={() => setHoverGroup(null)}
                            onFocus={() => setHoverGroup(g.id)}
                            onBlur={() => setHoverGroup(null)}
                        >
                            {g.name}
                        </button>{" "}
                        <span className="legend__members">{g.members.map(name).join(", ")}.</span> {g.blurb}
                    </li>
                ))}
                {bridges.map((b) => (
                    <li key={`${b.a}-${b.b}`}>
                        <span className="legend__group legend__group--plain">
                            {name(b.a)} – {name(b.b)}
                        </span>{" "}
                        {b.why}
                    </li>
                ))}
            </ul>
            {look === "5m" && (
                <dl className="catalogue">
                    {STARS.map((s) => (
                        <div key={s.id} className="catalogue__row">
                            <dt>
                                {s.star.name}{" "}
                                <span className="catalogue__status">
                                    <Text>{s.star.status}</Text>
                                </span>
                            </dt>
                            <dd>
                                <Text>{s.long ?? s.short}</Text>
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
        </section>
    );
}
