import { describe, expect, it } from "vitest";
import { desktopLayout, edges, phoneLayout, starRecords } from "@/content/catalogue";
import { BUG_EDGE } from "@/content/bugs";
import {
    countCrossings,
    countReversals,
    crossingPairs,
    intersectionPoint,
    mulberry32,
    scramble,
    segmentsIntersect,
} from "./geometry";

const P = (x: number, y: number) => ({ x, y });

describe("segmentsIntersect", () => {
    it("detects a proper X crossing", () => {
        expect(segmentsIntersect(P(0, 0), P(10, 10), P(0, 10), P(10, 0))).toBe(true);
    });
    it("rejects parallel and disjoint segments", () => {
        expect(segmentsIntersect(P(0, 0), P(10, 0), P(0, 1), P(10, 1))).toBe(false);
        expect(segmentsIntersect(P(0, 0), P(1, 1), P(5, 5), P(6, 7))).toBe(false);
    });
    it("counts touching at a point and collinear overlap", () => {
        expect(segmentsIntersect(P(0, 0), P(10, 0), P(5, 0), P(5, 5))).toBe(true);
        expect(segmentsIntersect(P(0, 0), P(10, 0), P(5, 0), P(15, 0))).toBe(true);
    });
    it("rejects collinear segments with a gap", () => {
        expect(segmentsIntersect(P(0, 0), P(4, 0), P(5, 0), P(9, 0))).toBe(false);
    });
});

describe("crossingPairs", () => {
    const square = { a: P(0, 0), b: P(10, 0), c: P(10, 10), d: P(0, 10) };
    it("ignores edges that only share an endpoint", () => {
        expect(countCrossings(square, [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]])).toBe(0);
    });
    it("counts the diagonals of a square once", () => {
        expect(countCrossings(square, [["a", "c"], ["b", "d"]])).toBe(1);
    });
    it("flags edges that fold back over each other from a shared endpoint", () => {
        const pos = { a: P(0, 0), b: P(10, 0), c: P(5, 0) };
        expect(countCrossings(pos, [["a", "b"], ["a", "c"]])).toBe(1);
    });
    it("does not flag collinear edges pointing away from each other", () => {
        const pos = { a: P(0, 0), b: P(10, 0), c: P(-5, 0) };
        expect(countCrossings(pos, [["a", "b"], ["a", "c"]])).toBe(0);
    });
    it("flags duplicate edges", () => {
        expect(countCrossings(square, [["a", "b"], ["b", "a"]])).toBe(1);
    });
    it("throws on an edge to a star with no position", () => {
        expect(() => countCrossings(square, [["a", "zzz"], ["b", "c"]])).toThrow(/zzz/);
    });
});

describe("the constellation is planar", () => {
    it("desktop layout has no crossing edges", () => {
        expect(crossingPairs(desktopLayout, edges)).toEqual([]);
    });
    it("phone layout has no crossing edges", () => {
        expect(crossingPairs(phoneLayout, edges)).toEqual([]);
    });
    it("the validator's planted edge really does cross something in both layouts", () => {
        expect(countCrossings(desktopLayout, [...edges, BUG_EDGE])).toBeGreaterThan(0);
        expect(countCrossings(phoneLayout, [...edges, BUG_EDGE])).toBeGreaterThan(0);
    });
});

describe("intersectionPoint", () => {
    it("finds the centre of an X", () => {
        expect(intersectionPoint(P(0, 0), P(10, 10), P(0, 10), P(10, 0))).toEqual(P(5, 5));
    });
});

describe("scramble", () => {
    const ids = starRecords.map((r) => r.id);
    const opts = { minCrossings: 5, maxCrossings: 9, minSpacing: 12, bounds: { x0: 8, x1: 92, y0: 8, y1: 92 } };

    it("is deterministic for a seed", () => {
        expect(scramble(ids, edges, mulberry32(7), opts)).toEqual(scramble(ids, edges, mulberry32(7), opts));
    });

    it("always produces a real tangle that respects bounds and spacing", () => {
        for (let seed = 1; seed <= 200; seed++) {
            const pos = scramble(ids, edges, mulberry32(seed), opts);
            expect(Object.keys(pos).sort()).toEqual([...ids].sort());
            expect(countCrossings(pos, edges)).toBeGreaterThanOrEqual(opts.minCrossings);
            expect(countCrossings(pos, edges)).toBeLessThanOrEqual(opts.maxCrossings);
            const pts = Object.values(pos);
            for (const p of pts) {
                expect(p.x).toBeGreaterThanOrEqual(8);
                expect(p.x).toBeLessThanOrEqual(92);
                expect(p.y).toBeGreaterThanOrEqual(8);
                expect(p.y).toBeLessThanOrEqual(92);
            }
            for (let i = 0; i < pts.length; i++)
                for (let j = i + 1; j < pts.length; j++)
                    expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)).toBeGreaterThanOrEqual(12);
        }
    });

    it("fails loudly when the request is impossible", () => {
        expect(() => scramble(ids, edges, mulberry32(1), { ...opts, minCrossings: 999, maxCrossings: 9999, maxTries: 5 })).toThrow();
        expect(() => scramble(ids, edges, mulberry32(1), { ...opts, minCrossings: 0, maxCrossings: -1, maxTries: 5 })).toThrow();
        expect(() => scramble(ids, edges, mulberry32(1), { ...opts, minSpacing: 90, maxTries: 5 })).toThrow();
    });
});

describe("countReversals (shake detection)", () => {
    it("is zero for a steady drag", () => {
        expect(countReversals([0, 10, 20, 30, 40])).toBe(0);
    });
    it("counts back-and-forth", () => {
        expect(countReversals([0, 20, 0, 20, 0, 20])).toBe(4);
    });
    it("ignores jitter below the step size", () => {
        expect(countReversals([0, 2, 0, 2, 0, 2], 4)).toBe(0);
    });
    it("handles empty and single samples", () => {
        expect(countReversals([])).toBe(0);
        expect(countReversals([5])).toBe(0);
    });
});
