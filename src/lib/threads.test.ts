import { describe, expect, it } from "vitest";
import { BANDS, LANES, entries, type Entry } from "@/content/catalogue";
import { layoutThreads } from "./threads";

const e = (id: string, lane: Entry["thread"] extends infer T ? (T extends { lane: infer L } ? L : never) : never, band: (typeof BANDS)[number]): Entry => ({
    id,
    title: id,
    dates: "x",
    short: "x",
    thread: { lane, band },
});

const flow = (l: ReturnType<typeof layoutThreads>) =>
    Object.fromEntries(l.rows.flatMap((r) => r.cells.flatMap((c) => c.items.map((it) => [it.entry.id, [it.above, it.below]]))));

const cell = (l: ReturnType<typeof layoutThreads>, band: (typeof BANDS)[number], lane: string) =>
    l.rows.find((r) => r.band === band)!.cells.find((c) => c.lane === lane)!;

describe("layoutThreads", () => {
    it("has one row per band and one cell per lane, in order", () => {
        const l = layoutThreads(entries);
        expect(l.rows.map((r) => r.band)).toEqual([...BANDS]);
        for (const r of l.rows) expect(r.cells.map((c) => c.lane)).toEqual(LANES.map((x) => x.id));
        expect(l.heads.map((h) => h.lane)).toEqual(LANES.map((x) => x.id));
    });

    it("places every thread entry exactly once, and nothing else", () => {
        const l = layoutThreads(entries);
        const placed = l.rows.flatMap((r) => r.cells.flatMap((c) => c.items.map((i) => i.entry.id)));
        expect(placed.sort()).toEqual(entries.filter((x) => x.thread).map((x) => x.id).sort());
    });

    it("is empty for no entries", () => {
        const l = layoutThreads([]);
        expect(l.heads.every((h) => !h.reachesNow)).toBe(true);
        for (const r of l.rows) for (const c of r.cells) expect(c).toMatchObject({ items: [], continues: false });
    });

    it("draws a lone item as a dot with no line", () => {
        const l = layoutThreads([e("a", "safety", 2024)]);
        expect(flow(l)).toEqual({ a: [false, false] });
        for (const r of l.rows) for (const c of r.cells) expect(c.continues).toBe(false);
    });

    it("runs a lane from its newest to its oldest item, through empty bands", () => {
        const l = layoutThreads([e("old", "compilers", 2022), e("new", "compilers", 2025)]);
        expect(flow(l)).toEqual({ new: [false, true], old: [true, false] });
        expect(cell(l, "now", "compilers").continues).toBe(false);
        expect(cell(l, 2026, "compilers").continues).toBe(false);
        expect(cell(l, 2025, "compilers").continues).toBe(true);
        expect(cell(l, 2024, "compilers").continues).toBe(true);
        expect(cell(l, 2023, "compilers").continues).toBe(true);
        expect(cell(l, 2022, "compilers").continues).toBe(false);
    });

    it("runs a lane that is alive now up into the header", () => {
        const l = layoutThreads([e("n", "people", "now"), e("p", "people", 2023)]);
        expect(l.heads.find((h) => h.lane === "people")!.reachesNow).toBe(true);
        expect(flow(l)).toEqual({ n: [true, true], p: [true, false] });
        expect(cell(l, "now", "people").continues).toBe(true);
    });

    it("joins several items in one band, in catalogue order", () => {
        const l = layoutThreads([e("a", "side", 2024), e("b", "side", 2024)]);
        expect(cell(l, 2024, "side").items.map((i) => i.entry.id)).toEqual(["a", "b"]);
        expect(flow(l)).toEqual({ a: [false, true], b: [true, false] });
        expect(cell(l, 2024, "side").continues).toBe(false);
    });

    it("orders by band before catalogue order", () => {
        const l = layoutThreads([e("older", "myself", 2022), e("newer", "myself", 2023)]);
        expect(flow(l)).toEqual({ newer: [false, true], older: [true, false] });
    });

    it("keeps lanes independent", () => {
        const l = layoutThreads([e("a", "compilers", "now"), e("b", "safety", 2026)]);
        expect(l.heads.filter((h) => h.reachesNow).map((h) => h.lane)).toEqual(["compilers"]);
        expect(flow(l)).toEqual({ a: [true, false], b: [false, false] });
    });

    it("ignores entries that are not on the threads", () => {
        const l = layoutThreads([{ id: "s", title: "s", dates: "x", short: "x" }]);
        expect(l.rows.every((r) => r.cells.every((c) => c.items.length === 0))).toBe(true);
    });

    it("fails loudly on an unknown lane or band", () => {
        expect(() => layoutThreads([{ ...e("x", "people", 2023), thread: { lane: "nope" as never, band: 2023 } }])).toThrow(/unknown lane/);
        expect(() => layoutThreads([{ ...e("x", "people", 2023), thread: { lane: "people", band: 1999 as never } }])).toThrow(/unknown band/);
    });

    it("in the real catalogue, the live threads are compilers, software for people and things for myself", () => {
        const l = layoutThreads(entries);
        expect(l.heads.filter((h) => h.reachesNow).map((h) => h.lane)).toEqual(["compilers", "people", "myself"]);
    });
});
