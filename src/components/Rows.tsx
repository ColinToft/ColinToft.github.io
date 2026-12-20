"use client";

import { useState } from "react";
import { beforeRows, latelyRows, site, type CatalogueRecord } from "@/content/catalogue";
import type { SourceKey } from "@/content/bugs";
import { Bugged } from "./Bugged";
import { Rich } from "./Rich";
import { useToys } from "./ToyProvider";

/** Which catalogue rows carry a validator bug in their title or years. */
const TITLE_BUGS: Record<string, string> = {
    nvidia: "nvidia-typo",
    run: "february",
    remember: "my-my",
    waterloo: "waterlo",
    anthropic: "contorl",
};
const YEAR_BUGS: Record<string, string> = { blueprint: "years-swap" };

function Title({ rec }: { rec: CatalogueRecord }) {
    const bug = TITLE_BUGS[rec.id];
    if (bug) return <Bugged bug={bug} source={`row:${rec.id}` as SourceKey} />;
    return <Rich text={rec.row!.title} />;
}

function Years({ rec }: { rec: CatalogueRecord }) {
    const bug = YEAR_BUGS[rec.id];
    if (bug) return <Bugged bug={bug} source={`years:${rec.id}` as SourceKey} />;
    return <>{rec.row!.years}</>;
}

/** Toy entry points that live inside a row's details. */
function RowToy({ id }: { id: string }) {
    const { openSideTask } = useToys();
    if (id === "anthropic")
        return (
            <button type='button' className='toy-link mono' onClick={openSideTask}>
                {/* DRAFT: Colin to approve */}
                try the side task game →
            </button>
        );
    return null;
}

function DetailToy({ recId, lead }: { recId: string; lead?: string }) {
    const { startHunt, hunting } = useToys();
    if (recId === "internships" && lead === "NVIDIA")
        return (
            <button type='button' className='toy-link mono' onClick={startHunt} disabled={hunting}>
                {/* DRAFT: Colin to approve */}
                {hunting ? "validator running" : "run the validator on this page →"}
            </button>
        );
    return null;
}

function RowList({ rows, kind }: { rows: CatalogueRecord[]; kind: "lately" | "before" }) {
    const [open, setOpen] = useState<Record<string, boolean>>({});
    return (
        <ul className='rows'>
            {rows.map((rec) => {
                const isOpen = !!open[rec.id];
                const panelId = `row-${rec.id}`;
                return (
                    <li key={rec.id} className='row'>
                        <button
                            type='button'
                            className={`row-head ${kind}`}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => setOpen((o) => ({ ...o, [rec.id]: !o[rec.id] }))}
                        >
                            {kind === "lately" ? (
                                <span className='row-dot' aria-hidden='true' />
                            ) : (
                                <span className='row-years mono'>
                                    <Years rec={rec} />
                                </span>
                            )}
                            <span className='row-title'>
                                <Title rec={rec} />
                            </span>
                            <span className='row-sign mono' aria-hidden='true'>
                                {isOpen ? "−" : "+"}
                            </span>
                        </button>
                        <div id={panelId} className={`row-more ${kind}`} hidden={!isOpen}>
                            {rec.description && (
                                <p>
                                    <Rich text={rec.description} />
                                </p>
                            )}
                            {rec.row!.more?.map((d) => (
                                <p key={d.lead ?? d.body}>
                                    {d.lead && <b>{d.lead} · </b>}
                                    <Rich text={d.body} />
                                    <DetailToy recId={rec.id} lead={d.lead} />
                                </p>
                            ))}
                            <RowToy id={rec.id} />
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

export function Rows() {
    return (
        <div className='columns'>
            <section className='column' aria-labelledby='lately-h'>
                <h2 id='lately-h'>
                    <Bugged bug='lately-heading' source='heading.lately' />
                </h2>
                <p className='hint'>{site.headings.rowHint}</p>
                <RowList rows={latelyRows} kind='lately' />
            </section>
            <section className='column' aria-labelledby='before-h'>
                <h2 id='before-h'>{site.headings.before}</h2>
                <p className='hint'>
                    <Bugged bug='double-period' source='rowHint.before' />
                </p>
                <RowList rows={beforeRows} kind='before' />
            </section>
        </div>
    );
}
