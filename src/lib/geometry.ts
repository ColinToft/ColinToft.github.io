// Pure geometry for the project constellation: edge crossings and card placement.

export interface Point {
    x: number;
    y: number;
}

function orient(a: Point, b: Point, c: Point): number {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a: Point, b: Point, p: Point): boolean {
    return (
        Math.min(a.x, b.x) <= p.x &&
        p.x <= Math.max(a.x, b.x) &&
        Math.min(a.y, b.y) <= p.y &&
        p.y <= Math.max(a.y, b.y)
    );
}

const same = (p: Point, q: Point) => p.x === q.x && p.y === q.y;

/**
 * True if segments p1–p2 and q1–q2 cross. Segments that only share an endpoint
 * (edges meeting at a star) do not count; any other contact, including
 * collinear overlap or touching another edge's interior, does.
 */
export function segmentsCross(p1: Point, p2: Point, q1: Point, q2: Point): boolean {
    const shared = [p1, p2].filter((p) => same(p, q1) || same(p, q2)).length;
    if (shared === 2) return true; // the same segment twice
    const d1 = orient(q1, q2, p1);
    const d2 = orient(q1, q2, p2);
    const d3 = orient(p1, p2, q1);
    const d4 = orient(p1, p2, q2);
    if (shared === 1) {
        // Meeting at a star is fine unless the two edges overlap along a line.
        const collinear = d1 === 0 && d2 === 0;
        if (!collinear) return false;
        const sharedPt = same(p1, q1) || same(p1, q2) ? p1 : p2;
        const pOther = same(sharedPt, p1) ? p2 : p1;
        const qOther = same(sharedPt, q1) ? q2 : q1;
        const dot = (pOther.x - sharedPt.x) * (qOther.x - sharedPt.x) + (pOther.y - sharedPt.y) * (qOther.y - sharedPt.y);
        return dot > 0;
    }
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    if (d1 === 0 && onSegment(q1, q2, p1)) return true;
    if (d2 === 0 && onSegment(q1, q2, p2)) return true;
    if (d3 === 0 && onSegment(p1, p2, q1)) return true;
    if (d4 === 0 && onSegment(p1, p2, q2)) return true;
    return false;
}

/** Every pair of edges that cross, given star positions by id. */
export function findCrossings(
    positions: Record<string, Point>,
    edgeList: [string, string][],
): [[string, string], [string, string]][] {
    const at = (id: string) => {
        const p = positions[id];
        if (!p) throw new Error(`No position for star "${id}"`);
        return p;
    };
    const out: [[string, string], [string, string]][] = [];
    for (let i = 0; i < edgeList.length; i++) {
        for (let j = i + 1; j < edgeList.length; j++) {
            const [a, b] = edgeList[i];
            const [c, d] = edgeList[j];
            if (segmentsCross(at(a), at(b), at(c), at(d))) out.push([edgeList[i], edgeList[j]]);
        }
    }
    return out;
}

export type CardPlacement =
    | { mode: "beside"; horizontal: "right-of-star" | "left-of-star"; vertical: "below" | "above" }
    | { mode: "stacked"; vertical: "below" | "above" };

/**
 * Where a star's card opens. On desktop it sits beside the star, flipping to the
 * other side near the right edge and upward near the bottom. On phones it spans the
 * width and goes below (or, low in the sky, above) the star.
 */
export function placeCard(star: Point, layout: "desktop" | "phone"): CardPlacement {
    const vertical = star.y > 55 ? "above" : "below";
    if (layout === "phone") return { mode: "stacked", vertical };
    return { mode: "beside", horizontal: star.x > 55 ? "left-of-star" : "right-of-star", vertical };
}
