"use client";

import { useState } from "react";
import { HORIZON, entryById } from "@/content/catalogue";
import { useSite } from "./Site";
import { Text } from "./Text";

/** The bottom of the evening: the peach glow, where it all started. */
export function Horizon() {
    const uw = entryById(HORIZON.entryId);
    const { look } = useSite();
    const [open, setOpen] = useState(false);
    return (
        <section className="horizon depth-30" aria-labelledby="horizon-h" data-anchor>
            <p className="horizon__when">
                {HORIZON.year} · {HORIZON.place}
            </p>
            <h2 id="horizon-h" className="horizon__title">
                {uw.title}
            </h2>
            <p className="horizon__dates">{uw.dates}</p>
            <p className="horizon__text">
                <Text>{uw.short}</Text>
                {uw.long && look !== "5m" && (
                    <>
                        {" "}
                        <button
                            type="button"
                            className="horizon__more"
                            aria-expanded={open}
                            aria-controls={`detail-${uw.id}`}
                            onClick={() => setOpen(!open)}
                        >
                            {open ? "less" : "more"}
                        </button>
                    </>
                )}
            </p>
            {uw.long && (open || look === "5m") && (
                <p className="horizon__text" id={`detail-${uw.id}`}>
                    <Text>{uw.long}</Text>
                </p>
            )}
        </section>
    );
}
