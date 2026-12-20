import { describe, expect, it } from "vitest";
import { pushKey, repetitionsSoFar, tokenFor } from "./cubeNotation";

const typeAll = (keys: string[]) => {
    let buffer = "";
    const matches: number[] = [];
    keys.forEach((k, i) => {
        const r = pushKey(buffer, k);
        buffer = r.buffer;
        if (r.matched) matches.push(i);
    });
    return { buffer, matches };
};
const sexy = ["R", "U", "R", "'", "U", "'"];

describe("cube notation easter egg", () => {
    it("fires after exactly six repetitions", () => {
        const five = typeAll(Array(5).fill(sexy).flat());
        expect(five.matches).toEqual([]);
        const six = typeAll(Array(6).fill(sexy).flat());
        expect(six.matches).toEqual([35]);
        expect(six.buffer).toBe("");
    });

    it("accepts spaces, shift, lowercase and curly apostrophes", () => {
        const keys = Array(6)
            .fill(["Shift", "r", " ", "u", " ", "R", "’", " ", "U", "Shift", "'", " "])
            .flat();
        expect(typeAll(keys).matches.length).toBe(1);
    });

    it("resets on any other key", () => {
        const keys = [...Array(5).fill(sexy).flat(), "x", ...sexy];
        expect(typeAll(keys).matches).toEqual([]);
    });

    it("tolerates noise before the sequence", () => {
        const keys = ["R", "R", "U", "'", ...Array(6).fill(sexy).flat()];
        expect(typeAll(keys).matches.length).toBe(1);
    });

    it("does not fire on wrong moves", () => {
        expect(typeAll(Array(6).fill(["R", "U", "R", "U"]).flat()).matches).toEqual([]);
        expect(typeAll(Array(12).fill(["R", "'", "U", "'"]).flat()).matches).toEqual([]);
    });

    it("tokenises only R, U and primes", () => {
        expect(tokenFor("R")).toBe("R");
        expect(tokenFor("u")).toBe("U");
        expect(tokenFor("‘")).toBe("'");
        expect(tokenFor("F")).toBeNull();
        expect(tokenFor("Enter")).toBeNull();
    });

    it("reports progress", () => {
        expect(repetitionsSoFar("")).toBe(0);
        expect(repetitionsSoFar("RUR'U'RUR'U'")).toBe(2);
        expect(repetitionsSoFar("RUR'U'RU")).toBe(0);
    });
});
