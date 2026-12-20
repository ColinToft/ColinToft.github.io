import { describe, expect, it } from "vitest";
import { BIT_FLIP_STAR, BUG_EDGE, HW_TOTAL, SW_TOTAL, bugById, bugs, corrupt, sourceText, textBug } from "./bugs";
import { desktopLayout, edges } from "./catalogue";

describe("validator bugs", () => {
    it("matches the real validator: 16 software bugs and 1 hardware bug", () => {
        expect(SW_TOTAL).toBe(16);
        expect(HW_TOTAL).toBe(1);
    });

    it("has unique ids", () => {
        expect(new Set(bugs.map((b) => b.id)).size).toBe(bugs.length);
    });

    it("every text bug corrupts real catalogue text, visibly", () => {
        for (const b of bugs) {
            if (b.style !== "text") continue;
            const good = sourceText(b.source);
            expect(good.includes(b.find), b.id).toBe(true);
            const bad = corrupt(good, b);
            expect(bad, b.id).not.toBe(good);
        }
    });

    it("the planted edge is not a real edge, and the glitch star is real", () => {
        const key = (e: [string, string]) => [...e].sort().join("|");
        expect(edges.map(key)).not.toContain(key(BUG_EDGE));
        expect(desktopLayout[BIT_FLIP_STAR]).toBeDefined();
    });

    it("fails loudly on unknown ids and wrong kinds", () => {
        expect(() => bugById("nope")).toThrow();
        expect(() => textBug("bit-flip")).toThrow();
        expect(() => corrupt("hello", textBug("waterlo"))).toThrow();
    });
});
