"use client";

// "Lately" and "Before this": short rows that expand in place (Layout A).

import { useState } from "react";
import { entriesIn, entryById, type Entry } from "@/content/catalogue";
import Text from "./Text";
import { openStar } from "./Constellation";

function SkyLink({ id }: { id: string }) {
    const target = entryById(id);
    if (!target.star) throw new Error(`"${id}" is not a star`);
    return (
        <a
            className='sky-link'
            href={`#star-${id}`}
            onClick={(e) => {
                e.preventDefault();
                openStar(id);
            }}
        >
            ✦ {target.star.name}, in the sky below
        </a>
    );
}

function Row({ entry, dated }: { entry: Entry; dated: boolean }) {
    const [open, setOpen] = useState(false);
    const panel = `row-${entry.id}`;
    const skyIds = [...(entry.star ? [entry.id] : []), ...(entry.related ?? []).filter((id) => entryById(id).star)];
    return (
        <li className='row'>
            <button
                className={dated ? "row-head dated" : "row-head"}
                aria-expanded={open}
                aria-controls={panel}
                onClick={() => setOpen((o) => !o)}
            >
                {dated ? <span className='row-when'>{entry.when}</span> : <span className='row-dot' aria-hidden='true' />}
                <span className='row-title'>{entry.title}</span>
                <span className='row-sign' aria-hidden='true'>
                    {open ? "−" : "+"}
                </span>
            </button>
            <div id={panel} className={dated ? "row-more dated" : "row-more"} hidden={!open}>
                {entry.details.map((d, i) => (
                    <p key={i}>
                        {d.lead && <b>{d.lead}</b>}
                        <Text>{d.body}</Text>
                    </p>
                ))}
                {skyIds.map((id) => (
                    <SkyLink key={id} id={id} />
                ))}
            </div>
        </li>
    );
}

export default function Rows() {
    return (
        <div className='columns'>
            <section aria-labelledby='lately'>
                <h2 id='lately'>Lately</h2>
                <p className='hint'>Click any line for more.</p>
                <ul className='rows'>
                    {entriesIn("lately").map((e) => (
                        <Row key={e.id} entry={e} dated={false} />
                    ))}
                </ul>
            </section>
            <section aria-labelledby='before'>
                <h2 id='before'>Before this</h2>
                <p className='hint'>Click any line for more.</p>
                <ul className='rows'>
                    {entriesIn("before").map((e) => (
                        <Row key={e.id} entry={e} dated={true} />
                    ))}
                </ul>
            </section>
        </div>
    );
}
