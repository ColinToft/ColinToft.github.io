import { describe, expect, it } from "vitest";
import {
    HALF_MARATHON_M,
    IDLE_GAP_MS,
    METRES_PER_PIXEL,
    addMovement,
    emptyOdometer,
    formatDuration,
    formatKm,
    formatPace,
    parseOdometer,
} from "./odometer";

describe("odometer", () => {
    it("converts pixels to metres", () => {
        expect(addMovement(emptyOdometer, 1000, 16).metres).toBe(1000 * METRES_PER_PIXEL);
    });

    it("only counts active time", () => {
        let s = addMovement(emptyOdometer, 10, 100);
        s = addMovement(s, 10, IDLE_GAP_MS + 1);
        s = addMovement(s, 10, IDLE_GAP_MS);
        expect(s.activeMs).toBe(100 + IDLE_GAP_MS);
    });

    it("records the finish once and keeps it", () => {
        const px = HALF_MARATHON_M / METRES_PER_PIXEL;
        let s = addMovement(emptyOdometer, px - 2, 1000);
        expect(s.finishedMs).toBeNull();
        s = addMovement(s, 2, 500);
        expect(s.finishedMs).toBe(1500);
        s = addMovement(s, 5000, 500);
        expect(s.finishedMs).toBe(1500);
    });

    it("rejects nonsense distances", () => {
        expect(() => addMovement(emptyOdometer, -1, 10)).toThrow();
        expect(() => addMovement(emptyOdometer, NaN, 10)).toThrow();
        expect(() => addMovement(emptyOdometer, Infinity, 10)).toThrow();
    });

    it("formats distance, duration and pace", () => {
        expect(formatKm(0)).toBe("0.0 km");
        expect(formatKm(21097.5)).toBe("21.1 km");
        expect(formatDuration(0)).toBe("0:00");
        expect(formatDuration(65_000)).toBe("1:05");
        expect(formatDuration(3_725_000)).toBe("1:02:05");
        expect(formatPace(50, 10_000)).toBeNull();
        expect(formatPace(1000, 300_000)).toBe("5:00/km");
        expect(formatPace(1000, 299_700)).toBe("5:00/km");
        expect(formatPace(2000, 545_000)).toBe("4:33/km");
    });

    it("parses storage defensively", () => {
        expect(parseOdometer(null)).toEqual(emptyOdometer);
        expect(parseOdometer("not json")).toEqual(emptyOdometer);
        expect(parseOdometer('{"metres":"lots"}')).toEqual(emptyOdometer);
        const ok = { metres: 12, activeMs: 34, finishedMs: null };
        expect(parseOdometer(JSON.stringify(ok))).toEqual(ok);
    });
});
