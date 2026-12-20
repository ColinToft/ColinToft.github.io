import { describe, expect, it } from "vitest";
import { makeStars, rng, starSvgUrl } from "./starfield";

describe("starfield", () => {
    it("is deterministic for a seed and differs between seeds", () => {
        expect(makeStars(7, 20, 100, 100, 0.5, 1)).toEqual(makeStars(7, 20, 100, 100, 0.5, 1));
        expect(makeStars(7, 20, 100, 100, 0.5, 1)).not.toEqual(makeStars(8, 20, 100, 100, 0.5, 1));
    });
    it("keeps rng output in [0, 1)", () => {
        const r = rng(123);
        for (let i = 0; i < 10000; i++) {
            const v = r();
            expect(v).toBeGreaterThanOrEqual(0);
            expect(v).toBeLessThan(1);
        }
    });
    it("keeps stars inside the tile with radius and alpha in range", () => {
        for (const s of makeStars(1, 500, 300, 200, 0.4, 1.2)) {
            expect(s.x).toBeGreaterThanOrEqual(0);
            expect(s.x).toBeLessThanOrEqual(300);
            expect(s.y).toBeGreaterThanOrEqual(0);
            expect(s.y).toBeLessThanOrEqual(200);
            expect(s.r).toBeGreaterThanOrEqual(0.4);
            expect(s.r).toBeLessThanOrEqual(1.2);
            expect(s.a).toBeGreaterThan(0);
            expect(s.a).toBeLessThanOrEqual(1);
        }
    });
    it("handles zero stars", () => {
        expect(makeStars(1, 0, 10, 10, 1, 2)).toEqual([]);
        expect(starSvgUrl([], 10, 10)).toMatch(/^url\("data:image\/svg\+xml,/);
    });
    it("makes a CSS url with one circle per star and no raw quotes", () => {
        const u = starSvgUrl(makeStars(2, 3, 10, 10, 1, 2), 10, 10);
        expect(decodeURIComponent(u).match(/<circle/g)).toHaveLength(3);
        expect(u.slice(5, -2)).not.toContain('"');
    });
});
