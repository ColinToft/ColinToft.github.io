import { describe, expect, it } from "vitest";
import { formatMagnitude, starLook } from "./momentum";
import type { Status } from "@/content/catalogue";

const ORDER: Status[] = ["active", "rebuilding", "recent", "done", "dormant"];

describe("magnitude = momentum", () => {
    it("gets fainter (higher magnitude, smaller dot) as momentum drops", () => {
        for (let i = 1; i < ORDER.length; i++) {
            const a = starLook(ORDER[i - 1]);
            const b = starLook(ORDER[i]);
            expect(b.magnitude, ORDER[i]).toBeGreaterThan(a.magnitude);
            expect(b.size).toBeLessThan(a.size);
            expect(b.glow).toBeLessThan(a.glow);
        }
    });
    it("keeps even the faintest star clearly visible", () => {
        const d = starLook("dormant");
        expect(d.size).toBeGreaterThanOrEqual(6);
        expect(d.glow).toBeGreaterThan(4);
    });
    it("only the rebuilding star is variable", () => {
        expect(ORDER.filter((s) => starLook(s).variable)).toEqual(["rebuilding"]);
    });
    it("active is blue-white and dormant is peach", () => {
        expect(starLook("active").color).toBe("rgb(214,238,255)");
        expect(starLook("dormant").color).toBe("rgb(240,196,178)");
    });
    it("has words for every status", () => {
        expect(new Set(ORDER.map((s) => starLook(s).words)).size).toBe(ORDER.length);
    });
    it("throws on an unknown status", () => {
        expect(() => starLook("asleep" as Status)).toThrow(/Unknown status/);
    });
    it("formats magnitudes", () => {
        expect(formatMagnitude(0.5)).toBe("mag 0.5");
        expect(formatMagnitude(3.4)).toBe("mag 3.4");
    });
});
