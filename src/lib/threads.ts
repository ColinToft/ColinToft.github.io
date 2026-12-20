// Threads layout: which entries sit in which band and lane, and where each lane's
// line runs. Lanes that are alive "now" also run up into the header, where they
// meet. Top of the page = newest.

import { BANDS, LANES, type Band, type Entry, type LaneId } from "@/content/catalogue";

export interface PlacedItem {
    entry: Entry;
    /** The lane's line enters this item's dot from above. */
    above: boolean;
    /** The lane's line leaves this item's dot downward. */
    below: boolean;
}

export interface Cell {
    lane: LaneId;
    items: PlacedItem[];
    /** The lane's line continues below this cell (through it, if it has no items). */
    continues: boolean;
}

export interface BandRow {
    band: Band;
    cells: Cell[];
}

export interface LaneHead {
    lane: LaneId;
    /** The lane has something happening now, so it runs up into the header. */
    reachesNow: boolean;
}

export interface ThreadsLayout {
    heads: LaneHead[];
    rows: BandRow[];
}

export function bandIndex(b: Band): number {
    const i = BANDS.indexOf(b);
    if (i < 0) throw new Error(`threads: unknown band ${String(b)}`);
    return i;
}

export function layoutThreads(all: readonly Entry[]): ThreadsLayout {
    const onThreads = all.filter((e) => e.thread !== undefined);
    for (const e of onThreads) {
        if (!LANES.some((l) => l.id === e.thread!.lane))
            throw new Error(`threads: ${e.id} is on unknown lane ${e.thread!.lane}`);
        bandIndex(e.thread!.band);
    }

    const heads: LaneHead[] = LANES.map((l) => ({
        lane: l.id,
        reachesNow: onThreads.some((e) => e.thread!.lane === l.id && e.thread!.band === "now"),
    }));

    // Each lane's items from top (newest band) to bottom; catalogue order within a band.
    const flow = new Map<string, { above: boolean; below: boolean }>();
    const lastBand = new Map<LaneId, number>();
    for (const head of heads) {
        const items = onThreads
            .filter((e) => e.thread!.lane === head.lane)
            .map((e, order) => ({ e, order }))
            .sort((p, q) => bandIndex(p.e.thread!.band) - bandIndex(q.e.thread!.band) || p.order - q.order)
            .map((p) => p.e);
        items.forEach((e, k) =>
            flow.set(e.id, { above: k > 0 || head.reachesNow, below: k < items.length - 1 }),
        );
        if (items.length > 0) lastBand.set(head.lane, bandIndex(items[items.length - 1].thread!.band));
    }

    const rows = BANDS.map((band, i) => ({
        band,
        cells: LANES.map((lane): Cell => {
            const items = onThreads
                .filter((e) => e.thread!.lane === lane.id && e.thread!.band === band)
                .map((entry) => ({ entry, ...flow.get(entry.id)! }));
            const last = lastBand.get(lane.id);
            const firstBand = Math.min(
                ...onThreads.filter((e) => e.thread!.lane === lane.id).map((e) => bandIndex(e.thread!.band)),
            );
            const head = heads.find((h) => h.lane === lane.id)!;
            const startsAbove = head.reachesNow ? -1 : firstBand;
            // The line continues below this cell if the lane has started at or above
            // this band and still has items in a lower band.
            const continues = last !== undefined && i >= startsAbove && i < last;
            return { lane: lane.id, items, continues };
        }),
    }));

    return { heads, rows };
}
