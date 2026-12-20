import { describe, expect, it } from "vitest";
import { findCrossings, placeCard, segmentsCross } from "./geometry";

const P = (x: number, y: number) => ({ x, y });

describe("segmentsCross", () => {
    it("detects a plain X", () => {
        expect(segmentsCross(P(0, 0), P(10, 10), P(0, 10), P(10, 0))).toBe(true);
    });
    it("ignores disjoint segments", () => {
        expect(segmentsCross(P(0, 0), P(1, 1), P(5, 5), P(6, 7))).toBe(false);
    });
    it("ignores parallel segments", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(0, 1), P(10, 1))).toBe(false);
    });
    it("allows edges that meet at a shared star", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(10, 0), P(10, 10))).toBe(false);
        expect(segmentsCross(P(0, 0), P(10, 0), P(0, 0), P(-5, 3))).toBe(false);
    });
    it("rejects edges that share a star and overlap along a line", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(0, 0), P(5, 0))).toBe(true);
    });
    it("allows edges that share a star and continue in opposite directions", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(0, 0), P(-5, 0))).toBe(false);
    });
    it("rejects an endpoint resting on another edge (a T)", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(5, 0), P(5, 5))).toBe(true);
    });
    it("rejects collinear overlap without shared endpoints", () => {
        expect(segmentsCross(P(0, 0), P(10, 0), P(5, 0), P(15, 0))).toBe(true);
    });
    it("ignores collinear but separate segments", () => {
        expect(segmentsCross(P(0, 0), P(4, 0), P(5, 0), P(9, 0))).toBe(false);
    });
    it("treats the same segment twice as crossing", () => {
        expect(segmentsCross(P(0, 0), P(4, 4), P(4, 4), P(0, 0))).toBe(true);
    });
    it("is symmetric", () => {
        const a = [P(1, 2), P(8, 9), P(1, 9), P(9, 1)] as const;
        expect(segmentsCross(a[0], a[1], a[2], a[3])).toBe(segmentsCross(a[2], a[3], a[0], a[1]));
    });
});

describe("findCrossings", () => {
    const pos = { a: P(0, 0), b: P(10, 10), c: P(0, 10), d: P(10, 0) };
    it("lists crossing pairs", () => {
        expect(findCrossings(pos, [["a", "b"], ["c", "d"]])).toEqual([[["a", "b"], ["c", "d"]]]);
    });
    it("finds none in a square's outline", () => {
        expect(findCrossings(pos, [["a", "c"], ["c", "b"], ["b", "d"], ["d", "a"]])).toEqual([]);
    });
    it("throws on unknown stars", () => {
        expect(() => findCrossings(pos, [["a", "zz"], ["c", "d"]])).toThrow(/No position/);
    });
});

describe("placeCard", () => {
    it("opens to the right and below in the top-left", () => {
        expect(placeCard(P(10, 20), "desktop")).toEqual({ mode: "beside", horizontal: "right-of-star", vertical: "below" });
    });
    it("flips left near the right edge", () => {
        expect(placeCard(P(80, 20), "desktop")).toMatchObject({ horizontal: "left-of-star" });
    });
    it("flips upward near the bottom", () => {
        expect(placeCard(P(20, 80), "desktop")).toMatchObject({ vertical: "above" });
    });
    it("boundary: 55 stays right/below, just past flips", () => {
        expect(placeCard(P(55, 55), "desktop")).toMatchObject({ horizontal: "right-of-star", vertical: "below" });
        expect(placeCard(P(55.1, 55.1), "desktop")).toMatchObject({ horizontal: "left-of-star", vertical: "above" });
    });
    it("stacks full-width on phones", () => {
        expect(placeCard(P(90, 10), "phone")).toEqual({ mode: "stacked", vertical: "below" });
        expect(placeCard(P(10, 90), "phone")).toEqual({ mode: "stacked", vertical: "above" });
    });
});
