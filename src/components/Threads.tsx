"use client";

// "Lately" and "Before this", as threads running down through the evening. Each
// lane is one thread of Colin's work; the lanes still alive now meet at the top.

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { LANES, entries, type Band, type LaneId } from "@/content/catalogue";
import { layoutThreads, type PlacedItem } from "@/lib/threads";
import { useSite } from "./Site";
import { Text } from "./Text";
import { Detail } from "./Detail";

const laneLabel = (id: LaneId) => LANES.find((l) => l.id === id)!.label;

function Item({ item, lane }: { item: PlacedItem; lane: LaneId }) {
    const { look, setStar } = useSite();
    const [open, setOpen] = useState(false);
    const e = item.entry;
    const canOpen = e.long !== undefined && look !== "5m";
    const side = LANES.find((l) => l.id === lane)!.side;
    return (
        <div
            id={`row-${e.id}`}
            data-anchor
            className={`item${item.above ? " item--above" : ""}${item.below ? " item--below" : ""}${side ? " item--side" : ""}`}
        >
            <span className="item__dot" aria-hidden="true" />
            <p className="item__lane">{laneLabel(lane)}</p>
            <h3 className="item__title">
                {canOpen ? (
                    <button
                        type="button"
                        className="item__toggle"
                        aria-expanded={open}
                        aria-controls={`detail-${e.id}`}
                        onClick={() => setOpen(!open)}
                    >
                        <Text>{e.title}</Text>
                        <span className="item__sign" aria-hidden="true">
                            {open ? "−" : "+"}
                        </span>
                    </button>
                ) : (
                    <Text>{e.title}</Text>
                )}
            </h3>
            {e.dates !== "now" && (
                <p className="item__dates">
                    <Text>{e.dates}</Text>
                </p>
            )}
            <p className="item__short">
                <Text>{e.short}</Text>
            </p>
            <Detail entry={e} open={open} />
            {(e.links || e.star) && (
                <p className="item__links">
                    {e.links?.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                            {l.label}
                        </a>
                    ))}
                    {e.star && (
                        <button
                            type="button"
                            className="linkish"
                            onClick={() => {
                                setStar(e.id);
                                document.getElementById("sky")?.scrollIntoView({ block: "start" });
                            }}
                        >
                            ★ in the sky
                        </button>
                    )}
                </p>
            )}
        </div>
    );
}

const bandLabel = (b: Band) => (b === "now" ? "now" : String(b));

export function Threads() {
    const layout = useMemo(() => layoutThreads(entries), []);
    const gridRef = useRef<HTMLDivElement>(null);
    const [fan, setFan] = useState<{ w: number; xs: number[] } | null>(null);

    // The fan where the live threads meet: measure each lane head's dot.
    useLayoutEffect(() => {
        const grid = gridRef.current;
        if (!grid) return;
        const measure = () => {
            const box = grid.getBoundingClientRect();
            const dots = [...grid.querySelectorAll<HTMLElement>(".head__dot")];
            if (dots.length === 0 || dots[0].offsetParent === null) return setFan(null);
            setFan({ w: box.width, xs: dots.map((d) => d.getBoundingClientRect().left + d.offsetWidth / 2 - box.left) });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(grid);
        return () => ro.disconnect();
    }, []);

    const FAN_H = 72;
    const meetX = fan ? (fan.xs[0] + fan.xs[fan.xs.length - 1]) / 2 : 0;

    return (
        <section className="threads depth-30" aria-labelledby="lately-h">
            <div className="threads__grid" ref={gridRef} style={{ paddingTop: FAN_H }}>
                {fan && (
                        <svg className="fan" width={fan.w} height={FAN_H} aria-hidden="true">
                            <circle cx={meetX} cy={6} r={3} className="fan__meet" />
                            {fan.xs.map((x, i) => (
                                <path key={i} d={`M ${meetX} 6 C ${meetX} ${FAN_H * 0.6}, ${x} ${FAN_H * 0.4}, ${x} ${FAN_H}`} />
                            ))}
                        </svg>
                    )}
                <div className="rail rail--head">
                    <h2 id="lately-h" className="section-h">
                        Lately
                    </h2>
                </div>
                <div className="heads">
                    {layout.heads.map((h) => (
                        <div key={h.lane} className={`head${h.reachesNow ? " head--now" : ""}`}>
                            {h.reachesNow && <span className="head__dot" aria-hidden="true" />}
                            <span className="head__label">{laneLabel(h.lane)}</span>
                        </div>
                    ))}
                </div>

                {layout.rows.map((row) => (
                    <div key={String(row.band)} className={`band band--${row.band === "now" ? "now" : "past"}`}>
                        <div className="rail">
                            {row.band === 2026 && <h2 className="section-h">Before this</h2>}
                            <p className="rail__year">{bandLabel(row.band)}</p>
                        </div>
                        {row.cells.map((cell) => (
                            <div key={cell.lane} className={`cell${cell.items.length === 0 ? " cell--empty" : ""}`}>
                                {cell.items.map((it) => (
                                    <Item key={it.entry.id} item={it} lane={cell.lane} />
                                ))}
                                {cell.continues && <span className="cell__run" aria-hidden="true" />}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}
