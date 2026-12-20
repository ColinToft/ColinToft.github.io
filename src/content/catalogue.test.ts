import { describe, expect, it } from "vitest";
import { edges, entries, entriesIn, entryById, starEntries, validateCatalogue, type Entry } from "./catalogue";
import { findCrossings, type Point } from "@/lib/geometry";

const positions = (layout: "desktop" | "phone"): Record<string, Point> =>
    Object.fromEntries(starEntries().map((e) => [e.id, { x: e.star[layout].x, y: e.star[layout].y }]));

describe("catalogue integrity", () => {
    it("validates", () => {
        expect(() => validateCatalogue()).not.toThrow();
    });

    it("has unique ids", () => {
        const ids = entries.map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("every edge references real stars", () => {
        const stars = new Set(starEntries().map((e) => e.id));
        for (const [a, b] of edges) {
            expect(stars.has(a), a).toBe(true);
            expect(stars.has(b), b).toBe(true);
        }
    });

    it("has the ten projects from the handoff, and no dropped ones", () => {
        const names = starEntries().map((e) => e.star.name);
        expect(names).toHaveLength(10);
        expect(names.join(" ")).not.toMatch(/Sistema|SIRRL/);
    });

    it("every star is connected to the constellation", () => {
        const touched = new Set(edges.flat());
        for (const e of starEntries()) expect(touched.has(e.id), e.id).toBe(true);
    });

    it("keeps open questions as visible TODOs, not invented text", () => {
        const text = JSON.stringify(entries);
        for (const q of ["Blueprint Software Foundation is", "what Remember does"]) {
            expect(text).toContain(`[TODO Colin: ${q}`.slice(0, 13));
        }
        expect(entryById("torontordle").star?.year).toMatch(/^\[TODO Colin/);
        expect(entryById("bookedup").star?.year).toMatch(/^\[TODO Colin/);
        expect(entryById("remember").details[0].body).toMatch(/^\[TODO Colin/);
    });

    it("splits rows into Lately and Before this", () => {
        expect(entriesIn("lately").map((e) => e.id)).toEqual(["nvidia", "bsf", "cube", "remember", "half"]);
        expect(entriesIn("before").map((e) => e.id)).toEqual(["anthropic", "blueprint", "internships", "waterloo"]);
    });

    it("stars sit inside the sky box with room for their label", () => {
        for (const e of starEntries()) {
            for (const layout of ["desktop", "phone"] as const) {
                const p = e.star[layout];
                expect(p.x, `${e.id} ${layout}`).toBeGreaterThanOrEqual(0);
                expect(p.x).toBeLessThanOrEqual(100);
                expect(p.y).toBeGreaterThanOrEqual(0);
                expect(p.y).toBeLessThanOrEqual(100);
                // Labels point inward near the edges.
                if (p.x > 80) expect(p.label, `${e.id} ${layout}`).toBe("left");
                if (p.x < 20) expect(p.label, `${e.id} ${layout}`).toBe("right");
            }
        }
    });

    it("entryById fails loudly on unknown ids", () => {
        expect(() => entryById("nope")).toThrow(/No catalogue entry/);
    });
});

describe("validateCatalogue rejects broken data", () => {
    const base = (): Entry[] => structuredClone(entries);
    it("duplicate id", () => {
        const all = base();
        all.push({ ...all[0] });
        expect(() => validateCatalogue(all)).toThrow(/Duplicate catalogue id/);
    });
    it("entry that is neither row nor star", () => {
        const all = base();
        all.push({ id: "ghost", title: "Ghost", details: [{ body: "x" }] });
        expect(() => validateCatalogue(all)).toThrow(/neither a row nor a star/);
    });
    it("before-row without a date", () => {
        const all = base();
        delete all.find((e) => e.id === "anthropic")!.when;
        expect(() => validateCatalogue(all)).toThrow(/needs a when/);
    });
    it("unknown related id", () => {
        const all = base();
        all[0].related = ["nowhere"];
        expect(() => validateCatalogue(all)).toThrow(/unknown id/);
    });
    it("edge to a non-star", () => {
        expect(() => validateCatalogue(entries, [["cube", "nvidia"]])).toThrow(/non-star/);
    });
    it("loop edge", () => {
        expect(() => validateCatalogue(entries, [["cube", "cube"]])).toThrow(/loop/);
    });
    it("duplicate edge in either direction", () => {
        expect(() => validateCatalogue(entries, [["cube", "remember"], ["remember", "cube"]])).toThrow(/Duplicate edge/);
    });
});

describe("constellation is planar", () => {
    for (const layout of ["desktop", "phone"] as const) {
        it(`no two edges cross in the ${layout} layout`, () => {
            expect(findCrossings(positions(layout), edges)).toEqual([]);
        });
        it(`no two stars overlap in the ${layout} layout`, () => {
            const ps = Object.entries(positions(layout));
            for (let i = 0; i < ps.length; i++)
                for (let j = i + 1; j < ps.length; j++) {
                    const [a, p] = ps[i];
                    const [b, q] = ps[j];
                    expect(Math.hypot(p.x - q.x, p.y - q.y), `${a} vs ${b}`).toBeGreaterThan(8);
                }
        });
    }
});
