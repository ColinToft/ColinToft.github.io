import { HORIZON, entryById } from "@/content/catalogue";
import { Text } from "./Text";
import { Detail } from "./Detail";

/** The bottom of the evening: the peach glow, where it all started. */
export function Horizon() {
    const uw = entryById(HORIZON.entryId);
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
            </p>
            <Detail entry={uw} />
        </section>
    );
}
