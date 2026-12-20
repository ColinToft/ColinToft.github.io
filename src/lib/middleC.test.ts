import { describe, expect, it } from "vitest";
import { C4, frequency, MIDDLE_C_RECORDINGS, modeFor, nextGap, nextNote, noteName } from "./middleC";

const seq = (...xs: number[]) => {
    let i = 0;
    return () => xs[i++ % xs.length];
};

describe("Middle C", () => {
    it("is tuned to middle C", () => {
        expect(C4).toBeCloseTo(261.63, 2);
        expect(frequency(0)).toBeCloseTo(261.63, 2);
        expect(frequency(12)).toBeCloseTo(523.26, 2);
        expect(frequency(7)).toBeCloseTo(392.0, 0);
    });
    it("uses Lydian at dusk and Dorian at night", () => {
        expect(modeFor(1).name).toBe("lydian");
        expect(modeFor(0.6).name).toBe("lydian");
        expect(modeFor(0.59).name).toBe("dorian");
        expect(modeFor(0.25).name).toBe("dorian");
        expect(modeFor(1).steps).toContain(6); // the raised fourth
        expect(modeFor(0.25).steps).toContain(3); // the minor third
    });
    it("only ever plays notes from the current mode, one or two octaves up", () => {
        for (const glow of [1, 0.25]) {
            const allowed = new Set(modeFor(glow).steps);
            for (let a = 0; a < 1; a += 0.05) {
                for (const b of [0, 0.64, 0.66, 0.99]) {
                    const { semitones, hz } = nextNote(seq(a, b), glow);
                    expect(allowed.has(semitones % 12), `${a},${b}`).toBe(true);
                    expect(semitones).toBeGreaterThanOrEqual(12);
                    expect(semitones).toBeLessThan(36);
                    expect(hz).toBeCloseTo(frequency(semitones), 6);
                }
            }
        }
    });
    it("never plays the Lydian F♯ at night or the Dorian E♭ at dusk", () => {
        for (let a = 0; a < 1; a += 0.01) {
            expect(nextNote(seq(a, 0), 0.25).semitones % 12).not.toBe(6);
            expect(nextNote(seq(a, 0), 1).semitones % 12).not.toBe(3);
        }
    });
    it("handles rand() at its extremes", () => {
        expect(() => nextNote(seq(0, 0), 1)).not.toThrow();
        expect(() => nextNote(seq(0.999999, 0.999999), 1)).not.toThrow();
    });
    it("leaves 4–11 s between notes", () => {
        expect(nextGap(() => 0)).toBe(4);
        expect(nextGap(() => 0.999)).toBeLessThan(11);
    });
    it("names notes in scientific pitch", () => {
        expect(noteName(0)).toBe("C4");
        expect(noteName(12)).toBe("C5");
        expect(noteName(18)).toBe("F♯5");
        expect(noteName(27)).toBe("E♭6");
        expect(noteName(-1)).toBe("B3");
    });
    it("has a slot for Colin's recordings, empty until he fills it", () => {
        expect(Array.isArray(MIDDLE_C_RECORDINGS)).toBe(true);
        for (const r of MIDDLE_C_RECORDINGS) expect(r.src).toMatch(/^\/audio\//);
    });
});
