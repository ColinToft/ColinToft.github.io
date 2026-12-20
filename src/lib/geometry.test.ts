import { describe, expect, it } from "vitest";
import { crossings, placeCard, segmentsCross, type Pt } from "./geometry";

const p = (x: number, y: number): Pt => ({ x, y });

describe("segmentsCross", () => {
    it("detects a plain X", () => {
        expect(segmentsCross(p(0, 0), p(10, 10), p(0, 10), p(10, 0))).toBe(true);
    });
    it("is false for disjoint segments", () => {
        expect(segmentsCross(p(0, 0), p(1, 1), p(5, 5), p(6, 7))).toBe(false);
    });
    it("is false for parallel segments", () => {
        expect(segmentsCross(p(0, 0), p(10, 0), p(0, 1), p(10, 1))).toBe(false);
    });
    it("is false when two segments only meet at a shared star", () => {
        expect(segmentsCross(p(0, 0), p(10, 0), p(10, 0), p(10, 10))).toBe(false);
        expect(segmentsCross(p(0, 0), p(10, 0), p(0, 0), p(5, 7))).toBe(false);
    });
    it("counts a T (one end touching the other's middle) as a crossing", () => {
        expect(segmentsCross(p(0, 0), p(10, 0), p(5, 0), p(5, 5))).toBe(true);
    });
    it("counts collinear overlap as a crossing", () => {
        expect(segmentsCross(p(0, 0), p(10, 0), p(5, 0), p(15, 0))).toBe(true);
    });
    it("counts collinear segments sharing an endpoint and running over each other", () => {
        expect(segmentsCross(p(0, 0), p(10, 0), p(0, 0), p(5, 0))).toBe(true);
    });
    it("allows collinear segments that meet end to end", () => {
        expect(segmentsCross(p(0, 0), p(5, 0), p(5, 0), p(10, 0))).toBe(false);
    });
    it("allows collinear segments with a gap", () => {
        expect(segmentsCross(p(0, 0), p(4, 0), p(6, 0), p(10, 0))).toBe(false);
    });
    it("counts the same segment twice, either direction", () => {
        expect(segmentsCross(p(0, 0), p(3, 4), p(0, 0), p(3, 4))).toBe(true);
        expect(segmentsCross(p(0, 0), p(3, 4), p(3, 4), p(0, 0))).toBe(true);
    });
    it("is symmetric", () => {
        const cases: [Pt, Pt, Pt, Pt][] = [
            [p(0, 0), p(10, 10), p(0, 10), p(10, 0)],
            [p(0, 0), p(10, 0), p(5, 0), p(5, 5)],
            [p(0, 0), p(1, 1), p(5, 5), p(6, 7)],
        ];
        for (const [a, b, c, d] of cases) {
            expect(segmentsCross(a, b, c, d)).toBe(segmentsCross(c, d, a, b));
            expect(segmentsCross(a, b, c, d)).toBe(segmentsCross(b, a, d, c));
        }
    });
});

describe("crossings", () => {
    it("is empty for no edges or one edge", () => {
        expect(crossings([])).toEqual([]);
        expect(crossings([[p(0, 0), p(1, 1)]])).toEqual([]);
    });
    it("lists every crossing pair", () => {
        const edges = [
            [p(0, 0), p(10, 10)],
            [p(0, 10), p(10, 0)],
            [p(5, -5), p(5, 15)],
        ] as const;
        expect(crossings(edges)).toEqual([
            [0, 1],
            [0, 2],
            [1, 2],
        ]);
    });
    it("is empty for a triangle", () => {
        const a = p(0, 0), b = p(10, 0), c = p(5, 8);
        expect(crossings([[a, b], [b, c], [c, a]])).toEqual([]);
    });
});

describe("placeCard", () => {
    it("opens right of and below a star in the top-left", () => {
        expect(placeCard(p(20, 30), "beside")).toEqual({
            left: "calc(20% + 24px)",
            right: "auto",
            top: "calc(30% + 22px)",
            bottom: "auto",
        });
    });
    it("flips left past the middle and up in the lower half", () => {
        expect(placeCard(p(80, 70), "beside")).toEqual({
            left: "auto",
            right: "calc(20% + 24px)",
            top: "auto",
            bottom: "calc(30% + 22px)",
        });
    });
    it("treats exactly 55% as the near side (no flip)", () => {
        const c = placeCard(p(55, 55), "beside");
        expect(c.left).toBe("calc(55% + 24px)");
        expect(c.top).toBe("calc(55% + 22px)");
    });
    it("spans the full width on phones, above or below", () => {
        expect(placeCard(p(90, 10), "below")).toEqual({ left: "0px", right: "0px", top: "calc(10% + 22px)", bottom: "auto" });
        expect(placeCard(p(10, 90), "below")).toEqual({ left: "0px", right: "0px", top: "auto", bottom: "calc(10% + 22px)" });
    });
});
