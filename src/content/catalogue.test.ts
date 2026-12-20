import { describe, expect, it } from "vitest";
import {
    BANDS,
    EDGES,
    GROUPS,
    HORIZON,
    LANES,
    SKY_DESKTOP,
    SKY_PHONE,
    entries,
    entryById,
    stars,
    type SkyLayout,
} from "./catalogue";
import { crossings } from "@/lib/geometry";

const layouts: [string, SkyLayout][] = [
    ["desktop", SKY_DESKTOP],
    ["phone", SKY_PHONE],
];

describe("catalogue integrity", () => {
    it("has unique entry ids", () => {
        const ids = entries.map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("has unique lane ids and bands", () => {
        expect(new Set(LANES.map((l) => l.id)).size).toBe(LANES.length);
        expect(new Set(BANDS).size).toBe(BANDS.length);
    });

    it("bands run from now down through strictly older years", () => {
        expect(BANDS[0]).toBe("now");
        const years = BANDS.slice(1) as number[];
        for (let i = 1; i < years.length; i++) expect(years[i]).toBeLessThan(years[i - 1]);
        expect(HORIZON.year).toBeLessThan(years[years.length - 1]);
    });

    it("places every thread entry on a known lane and band", () => {
        for (const e of entries.filter((x) => x.thread)) {
            expect(LANES.map((l) => l.id), e.id).toContain(e.thread!.lane);
            expect(BANDS, e.id).toContain(e.thread!.band);
        }
    });

    it("has a horizon entry that is not also on the threads", () => {
        expect(entryById(HORIZON.entryId).thread).toBeUndefined();
    });

    it("throws for unknown ids instead of rendering nothing", () => {
        expect(() => entryById("nope")).toThrow(/no entry/);
    });

    it("has no empty text", () => {
        for (const e of entries) {
            expect(e.title.trim(), e.id).not.toBe("");
            expect(e.short.trim(), e.id).not.toBe("");
            expect(e.dates.trim(), e.id).not.toBe("");
            if (e.long !== undefined) expect(e.long.trim(), e.id).not.toBe("");
        }
    });

    it("writes the TODO placeholders in the one recognised form", () => {
        for (const e of entries) {
            const text = [e.title, e.short, e.long ?? "", e.dates, e.star?.status ?? ""].join(" ");
            const loose = text.match(/TODO/g)?.length ?? 0;
            const proper = text.match(/\[TODO Colin:[^\]]*\]/g)?.length ?? 0;
            expect(proper, e.id).toBe(loose);
        }
    });

    it("gives every link an absolute https, mailto or root-relative href", () => {
        for (const e of entries) for (const l of e.links ?? []) expect(l.href, e.id).toMatch(/^(https:\/\/|mailto:|\/)/);
    });
});

describe("the sky", () => {
    const starIds = stars().map((s) => s.id);

    it("has every edge joining two different, real stars", () => {
        for (const ed of EDGES) {
            expect(starIds, `${ed.a}-${ed.b}`).toContain(ed.a);
            expect(starIds, `${ed.a}-${ed.b}`).toContain(ed.b);
            expect(ed.a).not.toBe(ed.b);
        }
    });

    it("has no duplicate edges, in either direction", () => {
        const keys = EDGES.map((e) => [e.a, e.b].sort().join("|"));
        expect(new Set(keys).size).toBe(keys.length);
    });

    it("gives every line a reason", () => {
        for (const ed of EDGES) expect(ed.why.trim().length, `${ed.a}-${ed.b}`).toBeGreaterThan(10);
    });

    it("has groups made of real stars, joined only by their own edges", () => {
        for (const g of GROUPS) {
            for (const m of g.members) expect(starIds).toContain(m);
            for (const ed of EDGES.filter((e) => e.group === g.id)) {
                expect(g.members).toContain(ed.a);
                expect(g.members).toContain(ed.b);
            }
        }
        for (const ed of EDGES) if (ed.group) expect(GROUPS.map((g) => g.id)).toContain(ed.group);
    });

    it("joins each group's members into one connected piece", () => {
        for (const g of GROUPS) {
            const seen = new Set([g.members[0]]);
            let grew = true;
            while (grew) {
                grew = false;
                for (const ed of EDGES.filter((e) => e.group === g.id)) {
                    if (seen.has(ed.a) !== seen.has(ed.b)) {
                        seen.add(ed.a);
                        seen.add(ed.b);
                        grew = true;
                    }
                }
            }
            expect([...seen].sort()).toEqual([...g.members].sort());
        }
    });

    for (const [name, layout] of layouts) {
        describe(`${name} layout`, () => {
            it("positions exactly the stars, inside the box", () => {
                expect(Object.keys(layout).sort()).toEqual([...starIds].sort());
                for (const [id, p] of Object.entries(layout)) {
                    expect(p.x, id).toBeGreaterThanOrEqual(0);
                    expect(p.x, id).toBeLessThanOrEqual(100);
                    expect(p.y, id).toBeGreaterThanOrEqual(0);
                    expect(p.y, id).toBeLessThanOrEqual(100);
                }
            });

            it("has no two edges crossing", () => {
                const segs = EDGES.map((e) => [layout[e.a], layout[e.b]] as const);
                expect(crossings(segs)).toEqual([]);
            });

            it("keeps every star off every edge it is not part of", () => {
                for (const [id, p] of Object.entries(layout)) {
                    for (const ed of EDGES) {
                        if (ed.a === id || ed.b === id) continue;
                        // A zero-length segment at the star crossing the edge means the line runs through it.
                        expect(crossings([[layout[ed.a], layout[ed.b]], [p, p]]), `${id} on ${ed.a}-${ed.b}`).toEqual([]);
                    }
                }
            });

            it("never stacks two stars on the same spot", () => {
                const pts = Object.values(layout);
                for (let i = 0; i < pts.length; i++)
                    for (let j = i + 1; j < pts.length; j++)
                        expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)).toBeGreaterThan(5);
            });
        });
    }

    it("puts labels on the left for stars near the right edge of the desktop box", () => {
        for (const [id, p] of Object.entries(SKY_DESKTOP)) if (p.x > 80) expect(p.left, id).toBe(true);
    });

    it("alternates phone stars between the two sides, so no two labels share a row", () => {
        const sorted = Object.values(SKY_PHONE).sort((a, b) => a.y - b.y);
        for (let i = 1; i < sorted.length; i++) {
            const sameSide = (sorted[i].x > 50) === (sorted[i - 1].x > 50);
            if (sameSide) expect(sorted[i].y - sorted[i - 1].y).toBeGreaterThanOrEqual(8);
        }
    });
});
