import { describe, expect, it } from "vitest";
import { DEFAULT_LOOK, LOOKS, isLook, lookFromSearch, searchWithLook, shows } from "./look";

describe("lookFromSearch", () => {
    it("reads each look", () => {
        for (const l of LOOKS) expect(lookFromSearch(`?look=${l}`)).toBe(l);
    });
    it("works without the leading ?", () => {
        expect(lookFromSearch("look=5m")).toBe("5m");
    });
    it("defaults when absent or empty", () => {
        expect(lookFromSearch("")).toBe(DEFAULT_LOOK);
        expect(lookFromSearch("?")).toBe(DEFAULT_LOOK);
        expect(lookFromSearch("?look=")).toBe(DEFAULT_LOOK);
    });
    it("defaults on unknown values, case changes and junk", () => {
        for (const v of ["5S", "1h", "30", "5 m", "%35s", "<script>"]) expect(lookFromSearch(`?look=${encodeURIComponent(v)}`)).toBe(DEFAULT_LOOK);
    });
    it("decodes encoded values", () => {
        expect(lookFromSearch("?look=%35s")).toBe("5s");
    });
    it("takes the first of repeated params", () => {
        expect(lookFromSearch("?look=5m&look=5s")).toBe("5m");
    });
    it("ignores other params", () => {
        expect(lookFromSearch("?utm_source=x&look=5s&b=2")).toBe("5s");
    });
});

describe("searchWithLook", () => {
    it("drops the param for the default look", () => {
        expect(searchWithLook("?look=5m", DEFAULT_LOOK)).toBe("");
        expect(searchWithLook("", DEFAULT_LOOK)).toBe("");
    });
    it("sets or replaces it otherwise", () => {
        expect(searchWithLook("", "5s")).toBe("?look=5s");
        expect(searchWithLook("?look=5s", "5m")).toBe("?look=5m");
    });
    it("keeps other params, in order", () => {
        expect(searchWithLook("?a=1&look=5s&b=2", "5m")).toBe("?a=1&look=5m&b=2");
        expect(searchWithLook("?a=1&look=5s&b=2", "30s")).toBe("?a=1&b=2");
        expect(searchWithLook("?a=1", "5s")).toBe("?a=1&look=5s");
    });
    it("collapses repeated look params into one", () => {
        expect(searchWithLook("?look=5s&look=5m", "5m")).toBe("?look=5m");
    });
    it("round-trips every look", () => {
        for (const l of LOOKS) expect(lookFromSearch(searchWithLook("?x=y", l))).toBe(l);
    });
});

describe("isLook / shows", () => {
    it("recognises only the three looks", () => {
        expect(LOOKS.filter(isLook)).toEqual([...LOOKS]);
        expect(isLook("")).toBe(false);
        expect(isLook("10s")).toBe(false);
    });
    it("orders the looks 5s < 30s < 5m", () => {
        expect(shows("5s", "5s")).toBe(true);
        expect(shows("5s", "30s")).toBe(false);
        expect(shows("5s", "5m")).toBe(false);
        expect(shows("30s", "5s")).toBe(true);
        expect(shows("30s", "30s")).toBe(true);
        expect(shows("30s", "5m")).toBe(false);
        for (const l of LOOKS) expect(shows("5m", l)).toBe(true);
    });
});
