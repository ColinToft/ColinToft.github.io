import { describe, expect, it } from "vitest";
import {
    TODO_PATTERN,
    beforeRows,
    desktopLayout,
    edges,
    latelyRows,
    phoneLayout,
    recordById,
    records,
    site,
    starRecords,
} from "./catalogue";

describe("catalogue integrity", () => {
    it("has unique ids", () => {
        const ids = records.map((r) => r.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("every record renders somewhere", () => {
        for (const r of records) expect(r.row || r.star, r.id).toBeTruthy();
    });

    it("every row has something to show when expanded", () => {
        for (const r of records.filter((x) => x.row)) {
            expect(Boolean(r.description) || (r.row!.more?.length ?? 0) > 0, r.id).toBe(true);
        }
    });

    it("every star has a description and at least one tag", () => {
        for (const r of starRecords) {
            expect(r.description, r.id).toBeTruthy();
            expect(r.star!.tags.length, r.id).toBeGreaterThan(0);
        }
    });

    it("'Before this' rows carry years and 'Lately' rows do not", () => {
        for (const r of beforeRows) expect(r.row!.years, r.id).toBeTruthy();
        for (const r of latelyRows) expect(r.row!.years, r.id).toBeUndefined();
    });

    it("has the ten projects from the handoff, and no dropped ones", () => {
        expect(starRecords.map((r) => r.id).sort()).toEqual(
            ["bookedup", "cube", "food4kids", "jogroute", "middlec", "playlist", "remember", "sleight", "torontordle", "zir"].sort(),
        );
    });

    it("every edge references two different, real stars and appears once", () => {
        const starIds = new Set(starRecords.map((r) => r.id));
        const seen = new Set<string>();
        for (const [a, b] of edges) {
            expect(starIds.has(a), a).toBe(true);
            expect(starIds.has(b), b).toBe(true);
            expect(a).not.toBe(b);
            const key = [a, b].sort().join("|");
            expect(seen.has(key), key).toBe(false);
            seen.add(key);
        }
    });

    it("every star is connected to the constellation", () => {
        const touched = new Set(edges.flat());
        for (const r of starRecords) expect(touched.has(r.id), r.id).toBe(true);
    });

    for (const [name, layout] of [
        ["desktop", desktopLayout],
        ["phone", phoneLayout],
    ] as const) {
        it(`${name} layout places exactly the stars, inside the box`, () => {
            expect(Object.keys(layout).sort()).toEqual(starRecords.map((r) => r.id).sort());
            for (const [id, p] of Object.entries(layout)) {
                expect(p.x, id).toBeGreaterThanOrEqual(0);
                expect(p.x, id).toBeLessThanOrEqual(100);
                expect(p.y, id).toBeGreaterThanOrEqual(0);
                expect(p.y, id).toBeLessThanOrEqual(100);
            }
        });
    }

    it("open questions stay visible placeholders, never invented", () => {
        const todos = (s: string | undefined) => (s ?? "").match(TODO_PATTERN) ?? [];
        expect(todos(site.intro)).toHaveLength(1);
        expect(todos(recordById("bsf").description)).toHaveLength(1);
        expect(todos(recordById("remember").description)).toHaveLength(1);
        expect(todos(recordById("torontordle").star!.years)).toHaveLength(1);
        expect(todos(recordById("bookedup").star!.years)).toHaveLength(1);
    });

    it("recordById fails loudly on unknown ids", () => {
        expect(() => recordById("sistema")).toThrow();
    });
});
