// Pure geometry for the sky: crossing checks (the constellation must stay planar)
// and where a star's card goes so it stays inside the sky box.

export interface Pt {
    x: number;
    y: number;
}

function orient(a: Pt, b: Pt, c: Pt): number {
    const v = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    return v > 1e-9 ? 1 : v < -1e-9 ? -1 : 0;
}

function onSegment(a: Pt, b: Pt, p: Pt): boolean {
    return (
        Math.min(a.x, b.x) - 1e-9 <= p.x &&
        p.x <= Math.max(a.x, b.x) + 1e-9 &&
        Math.min(a.y, b.y) - 1e-9 <= p.y &&
        p.y <= Math.max(a.y, b.y) + 1e-9
    );
}

const same = (p: Pt, q: Pt) => Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9;

/**
 * True if segments ab and cd cross. Segments that only share an endpoint (two
 * lines meeting at one star) do not count; overlapping collinear segments do.
 */
export function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
    const shared = [a, b].filter((p) => same(p, c) || same(p, d)).length;
    const o1 = orient(a, b, c);
    const o2 = orient(a, b, d);
    const o3 = orient(c, d, a);
    const o4 = orient(c, d, b);
    if (shared === 2) return true; // the same segment twice
    if (shared === 1) {
        // Meeting at a star is fine unless the two segments run along each other.
        return o1 === 0 && o2 === 0 && o3 === 0 && o4 === 0 && overlapsBeyondEndpoint(a, b, c, d);
    }
    if (o1 !== o2 && o3 !== o4 && o1 !== 0 && o2 !== 0 && o3 !== 0 && o4 !== 0) return true;
    if (o1 === 0 && onSegment(a, b, c)) return true;
    if (o2 === 0 && onSegment(a, b, d)) return true;
    if (o3 === 0 && onSegment(c, d, a)) return true;
    if (o4 === 0 && onSegment(c, d, b)) return true;
    return false;
}

function overlapsBeyondEndpoint(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
    // Collinear segments sharing one endpoint overlap iff the other endpoints
    // lie on the same side of the shared point.
    const s = same(a, c) || same(a, d) ? a : b;
    const p = same(s, a) ? b : a;
    const q = same(s, c) ? d : c;
    return (p.x - s.x) * (q.x - s.x) + (p.y - s.y) * (q.y - s.y) > 0;
}

/** All pairs of edges that cross, as index pairs into `edges`. */
export function crossings(edges: readonly (readonly [Pt, Pt])[]): [number, number][] {
    const out: [number, number][] = [];
    for (let i = 0; i < edges.length; i++)
        for (let j = i + 1; j < edges.length; j++)
            if (segmentsCross(edges[i][0], edges[i][1], edges[j][0], edges[j][1])) out.push([i, j]);
    return out;
}

export type CardMode = "beside" | "below";

/** CSS offsets (as strings) for a card attached to a star at (x%, y%). */
export interface CardPlacement {
    left: string;
    right: string;
    top: string;
    bottom: string;
}

/**
 * "beside" (desktop): the card sits right of the star, or flips left past the
 * middle of the box; it hangs below the star, or rises above it in the lower half.
 * "below" (phones): the card spans the box width under (or above) the star.
 */
export function placeCard(p: Pt, mode: CardMode): CardPlacement {
    const low = p.y > 55;
    const vertical = low
        ? { top: "auto", bottom: `calc(${100 - p.y}% + 22px)` }
        : { top: `calc(${p.y}% + 22px)`, bottom: "auto" };
    if (mode === "below") return { left: "0px", right: "0px", ...vertical };
    const flip = p.x > 55;
    return {
        left: flip ? "auto" : `calc(${p.x}% + 24px)`,
        right: flip ? `calc(${100 - p.x}% + 24px)` : "auto",
        ...vertical,
    };
}
