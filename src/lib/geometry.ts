// Planar-graph helpers for the constellation and the Untangle toy.
// Coordinates are sky-box percentages. Non-uniform scaling to screen pixels is affine,
// so "do these segments cross" gives the same answer in either space.

export interface Point {
    x: number;
    y: number;
}

export type Edge = [string, string];

function orient(a: Point, b: Point, c: Point): number {
    const v = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    return Math.abs(v) < 1e-9 ? 0 : Math.sign(v);
}

function onSegment(a: Point, b: Point, p: Point): boolean {
    return (
        Math.min(a.x, b.x) - 1e-9 <= p.x &&
        p.x <= Math.max(a.x, b.x) + 1e-9 &&
        Math.min(a.y, b.y) - 1e-9 <= p.y &&
        p.y <= Math.max(a.y, b.y) + 1e-9
    );
}

/** True if segments ab and cd intersect anywhere (including touching or overlapping). */
export function segmentsIntersect(a: Point, b: Point, c: Point, d: Point): boolean {
    const o1 = orient(a, b, c);
    const o2 = orient(a, b, d);
    const o3 = orient(c, d, a);
    const o4 = orient(c, d, b);
    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && onSegment(a, b, c)) return true;
    if (o2 === 0 && onSegment(a, b, d)) return true;
    if (o3 === 0 && onSegment(c, d, a)) return true;
    if (o4 === 0 && onSegment(c, d, b)) return true;
    return false;
}

/**
 * Pairs of edges that cross. Edges sharing an endpoint only count if they overlap
 * beyond that endpoint (collinear and folded back onto each other).
 */
export function crossingPairs(positions: Record<string, Point>, edges: Edge[]): [Edge, Edge][] {
    const at = (id: string): Point => {
        const p = positions[id];
        if (!p) throw new Error(`No position for star "${id}"`);
        return p;
    };
    const out: [Edge, Edge][] = [];
    for (let i = 0; i < edges.length; i++) {
        for (let j = i + 1; j < edges.length; j++) {
            const [a, b] = edges[i];
            const [c, d] = edges[j];
            const shared = [a, b].filter((v) => v === c || v === d);
            if (shared.length === 2) {
                out.push([edges[i], edges[j]]); // duplicate edge
                continue;
            }
            if (shared.length === 1) {
                const s = shared[0];
                const u = a === s ? b : a;
                const w = c === s ? d : c;
                const S = at(s);
                const U = at(u);
                const W = at(w);
                // Shared endpoint: they only "cross" if collinear and pointing the same way.
                if (orient(S, U, W) === 0 && (U.x - S.x) * (W.x - S.x) + (U.y - S.y) * (W.y - S.y) > 0) {
                    out.push([edges[i], edges[j]]);
                }
                continue;
            }
            if (segmentsIntersect(at(a), at(b), at(c), at(d))) out.push([edges[i], edges[j]]);
        }
    }
    return out;
}

export function countCrossings(positions: Record<string, Point>, edges: Edge[]): number {
    return crossingPairs(positions, edges).length;
}

/** Where two crossing segments meet (for drawing a marker). Assumes they do cross. */
export function intersectionPoint(a: Point, b: Point, c: Point, d: Point): Point {
    const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x);
    if (Math.abs(den) < 1e-12) return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const t = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / den;
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

export interface ScrambleOptions {
    minCrossings: number;
    /** Upper bound, so the puzzle stays a ~20 second toy rather than a chore. */
    maxCrossings?: number;
    /** Minimum distance between any two stars, in percentage units. */
    minSpacing: number;
    bounds: { x0: number; x1: number; y0: number; y1: number };
    maxTries?: number;
}

/**
 * Random positions for the Untangle toy: at least `minCrossings` crossings,
 * stars kept apart so labels stay legible. `rng` returns [0, 1).
 */
export function scramble(
    ids: string[],
    edges: Edge[],
    rng: () => number,
    opts: ScrambleOptions,
): Record<string, Point> {
    const { bounds, minSpacing, minCrossings } = opts;
    const maxCrossings = opts.maxCrossings ?? Infinity;
    const maxTries = opts.maxTries ?? 500;
    for (let attempt = 0; attempt < maxTries; attempt++) {
        const pos: Record<string, Point> = {};
        let ok = true;
        for (const id of ids) {
            let placed = false;
            for (let k = 0; k < 60 && !placed; k++) {
                const p = {
                    x: bounds.x0 + rng() * (bounds.x1 - bounds.x0),
                    y: bounds.y0 + rng() * (bounds.y1 - bounds.y0),
                };
                if (Object.values(pos).every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= minSpacing)) {
                    pos[id] = p;
                    placed = true;
                }
            }
            if (!placed) {
                ok = false;
                break;
            }
        }
        if (!ok) continue;
        const n = countCrossings(pos, edges);
        if (n >= minCrossings && n <= maxCrossings) return pos;
    }
    throw new Error(`scramble: no layout with ${minCrossings}–${maxCrossings} crossings after ${maxTries} tries`);
}

/** Deterministic PRNG (mulberry32) so tests and replays are reproducible. */
export function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Counts direction reversals in a series of x samples (for shake detection). */
export function countReversals(xs: number[], minStep = 4): number {
    let reversals = 0;
    let dir = 0;
    let anchor = xs[0];
    for (let i = 1; i < xs.length; i++) {
        const dx = xs[i] - anchor;
        if (Math.abs(dx) < minStep) continue;
        const d = Math.sign(dx);
        if (dir !== 0 && d !== dir) reversals++;
        dir = d;
        anchor = xs[i];
    }
    return reversals;
}
