import { describe, expect, it } from "vitest";
import * as Astronomy from "astronomy-engine";
import catalogue from "@/content/stars/bsc5.json";
import {
    PLACE,
    altAz,
    chooseMoment,
    exposureSeconds,
    formatClock,
    formatDuration,
    horizontalFromAltAz,
    limitingMagnitude,
    listWords,
    makeProjection,
    MAX_EXPOSURE,
    moon,
    observer,
    phaseName,
    planetsUp,
    raDecToVector,
    rotate,
    rotationAt,
    skyCaption,
    skyGradient,
    starAlpha,
    starColor,
    starRadius,
    sunPosition,
    trailSampleTimes,
    twilightGlow,
} from "./sky";

// 2026-12-19 20:00 PST = 04:00 UTC next day: dark in SF.
const NIGHT = new Date("2026-12-20T04:00:00Z");
// 2026-12-19 12:00 PST: midday.
const NOON = new Date("2026-12-19T20:00:00Z");

const starByName = (name: string) => {
    const idx = Object.entries(catalogue.names).find(([, n]) => n === name)?.[0];
    if (idx === undefined) throw new Error(name);
    const [ra, dec, mag, bv] = catalogue.stars[Number(idx)];
    return { ra, dec, mag, bv };
};

describe("star catalogue", () => {
    it("is trimmed to naked-eye stars", () => {
        expect(catalogue.stars.length).toBeGreaterThan(4500);
        expect(catalogue.stars.length).toBeLessThan(5500);
        for (const [ra, dec, mag] of catalogue.stars) {
            expect(ra).toBeGreaterThanOrEqual(0);
            expect(ra).toBeLessThan(360);
            expect(Math.abs(dec)).toBeLessThanOrEqual(90);
            expect(mag).toBeLessThanOrEqual(6);
        }
    });
    it("has Sirius where it should be", () => {
        const s = starByName("Sirius");
        expect(s.mag).toBeCloseTo(-1.46, 2);
        expect(s.ra).toBeCloseTo(101.287, 1);
        expect(s.dec).toBeCloseTo(-16.716, 1);
    });
});

describe("coordinates", () => {
    it("Polaris sits at about San Francisco's latitude, due north", () => {
        const p = starByName("Polaris");
        const { alt, az } = altAz(rotate(rotationAt(NIGHT), raDecToVector(p.ra, p.dec)));
        expect(alt).toBeGreaterThan(PLACE.latitude - 1);
        expect(alt).toBeLessThan(PLACE.latitude + 1);
        expect(Math.min(az, 360 - az)).toBeLessThan(1.5);
    });

    it("matches astronomy-engine's own horizontal coordinates for Vega", () => {
        const v = starByName("Vega");
        const mine = altAz(rotate(rotationAt(NIGHT), raDecToVector(v.ra, v.dec)));
        // Astronomy.Horizon wants equator-of-date RA/Dec; convert J2000 → of-date first.
        const eqd = Astronomy.RotateVector(
            Astronomy.Rotation_EQJ_EQD(NIGHT),
            new Astronomy.Vector(...raDecToVector(v.ra, v.dec), Astronomy.MakeTime(NIGHT)),
        );
        const ofDate = Astronomy.EquatorFromVector(eqd);
        const ref = Astronomy.Horizon(NIGHT, observer, ofDate.ra, ofDate.dec);
        expect(mine.alt).toBeCloseTo(ref.altitude, 1);
        expect(mine.az).toBeCloseTo(ref.azimuth, 1);
    });

    it("altAz and horizontalFromAltAz are inverses", () => {
        for (const [alt, az] of [[0, 0], [10, 90], [45, 270], [-20, 200], [89, 359]]) {
            const back = altAz(horizontalFromAltAz(alt, az));
            expect(back.alt).toBeCloseTo(alt, 6);
            expect(back.az).toBeCloseTo(az, 6);
        }
    });

    it("stars rise in the east and set in the west (rotation sense)", () => {
        const r = starByName("Regulus");
        const at = (d: Date) => altAz(rotate(rotationAt(d), raDecToVector(r.ra, r.dec)));
        const a = at(new Date("2026-12-20T06:00:00Z"));
        const b = at(new Date("2026-12-20T07:00:00Z"));
        expect(a.az).toBeLessThan(180); // eastern sky
        expect(b.alt).toBeGreaterThan(a.alt); // rising
    });
});

describe("projection", () => {
    const W = 1200;
    const H = 2000;
    const proj = makeProjection(W, H);
    it("puts the zenith at the top centre", () => {
        const p = proj(horizontalFromAltAz(90, 0))!;
        expect(p.x).toBeCloseTo(W / 2, 6);
        expect(p.y).toBeCloseTo(0, 6);
    });
    it("puts the western horizon at the bottom centre", () => {
        const p = proj(horizontalFromAltAz(0, 270))!;
        expect(p.x).toBeCloseTo(W / 2, 6);
        expect(p.y).toBeCloseTo(H, 6);
    });
    it("puts north on the right and south on the left", () => {
        expect(proj(horizontalFromAltAz(20, 300))!.x).toBeGreaterThan(W / 2);
        expect(proj(horizontalFromAltAz(20, 240))!.x).toBeLessThan(W / 2);
    });
    it("higher altitude is higher on screen", () => {
        expect(proj(horizontalFromAltAz(60, 270))!.y).toBeLessThan(proj(horizontalFromAltAz(30, 270))!.y);
    });
    it("refuses directions far behind the viewer", () => {
        expect(proj(horizontalFromAltAz(-40, 90))).toBeNull();
    });
    it("reports a scale of roughly 20 px per degree for this strip", () => {
        expect(proj.pxPerDegree).toBeGreaterThan(15);
        expect(proj.pxPerDegree).toBeLessThan(30);
    });
});

describe("live vs tonight", () => {
    it("shows the live sky at night", () => {
        const m = chooseMoment(NIGHT);
        expect(m.live).toBe(true);
        expect(m.date).toEqual(NIGHT);
        expect(m.sun.alt).toBeLessThan(-6);
    });
    it("shows tonight's sky at nautical dusk during the day", () => {
        const m = chooseMoment(NOON);
        expect(m.live).toBe(false);
        expect(m.date.getTime()).toBeGreaterThan(NOON.getTime());
        expect(m.date.getTime() - NOON.getTime()).toBeLessThan(12 * 3600 * 1000);
        expect(m.sun.alt).toBeCloseTo(-12, 0);
        expect(m.sun.az).toBeGreaterThan(220); // the sun has set in the south-west
        expect(m.sun.az).toBeLessThan(270);
    });
    it("in the early morning, 'tonight' is this coming evening", () => {
        const morning = new Date("2026-12-19T15:30:00Z"); // 7:30 am PST, after sunrise
        expect(sunPosition(morning).alt).toBeGreaterThan(-6);
        const m = chooseMoment(morning);
        expect(m.live).toBe(false);
        expect(formatClock(m.date)).toMatch(/pm/);
    });
});

describe("twilight", () => {
    it("glow is full at civil dusk and floors at night", () => {
        expect(twilightGlow(0)).toBe(1);
        expect(twilightGlow(-6)).toBe(1);
        expect(twilightGlow(-12)).toBeCloseTo(0.625, 3);
        expect(twilightGlow(-18)).toBe(0.25);
        expect(twilightGlow(-60)).toBe(0.25);
    });
    it("limiting magnitude deepens as the sky darkens and a bright moon cuts it", () => {
        expect(limitingMagnitude(-6, 0)).toBe(3.5);
        expect(limitingMagnitude(-18, 0)).toBe(6);
        expect(limitingMagnitude(-18, 1)).toBe(5.2);
        expect(limitingMagnitude(-12, 0)).toBeGreaterThan(limitingMagnitude(-8, 0));
    });
    it("gradient keeps the palette, with a thinner glow band at night", () => {
        const dusk = skyGradient(1);
        expect(dusk).toBe(
            "linear-gradient(180deg, #0e1326 0%, #16204a 38%, #22336f 70%, #3b4782 86%, #8a7393 95%, #cf9f8e 100%)",
        );
        const night = skyGradient(0.25);
        expect(night).toContain("#3b4782 91.3%");
        expect(night).toContain("#8a7393 97.3%");
    });
});

describe("star appearance", () => {
    it("brighter stars are bigger and more opaque", () => {
        expect(starRadius(0)).toBeGreaterThan(starRadius(3));
        expect(starRadius(6)).toBeGreaterThan(0);
        expect(starAlpha(0, 6)).toBeGreaterThan(starAlpha(5, 6));
        expect(starAlpha(-1.5, 6)).toBe(1);
    });
    it("blue stars are bluer than red ones, but both stay near white", () => {
        const blue = starColor(-0.2);
        const red = starColor(1.6);
        expect(blue[2]).toBeGreaterThan(blue[0]);
        expect(red[0]).toBeGreaterThan(red[2]);
        for (const c of [...blue, ...red]) expect(c).toBeGreaterThan(200);
    });
});

describe("shutter open", () => {
    it("time-lapses reading time 30× and caps at three hours", () => {
        expect(MAX_EXPOSURE).toBe(3 * 3600);
        expect(exposureSeconds(0)).toBe(0);
        expect(exposureSeconds(60)).toBe(1800);
        expect(exposureSeconds(359)).toBe(359 * 30);
        expect(exposureSeconds(360)).toBe(MAX_EXPOSURE);
        expect(exposureSeconds(10_000)).toBe(MAX_EXPOSURE);
    });
    it("rejects nonsense reading times", () => {
        expect(() => exposureSeconds(-1)).toThrow();
        expect(() => exposureSeconds(NaN)).toThrow();
    });
    it("samples trails about every 3° of rotation, newest first", () => {
        expect(trailSampleTimes(NIGHT, 0)).toEqual([NIGHT]);
        // One solar hour turns the sky 15.04° (a sidereal day is 4 minutes short), so 6 steps.
        const one = trailSampleTimes(NIGHT, 3600);
        expect(one).toHaveLength(7);
        expect(one[0]).toEqual(NIGHT);
        expect(one[6].getTime()).toBe(NIGHT.getTime() - 3600_000);
        const stepDegrees = ((3600 / 6) / 86164.0905) * 360;
        expect(stepDegrees).toBeLessThanOrEqual(3);
        const tiny = trailSampleTimes(NIGHT, 10);
        expect(tiny).toHaveLength(3); // at least two segments
        expect(trailSampleTimes(NIGHT, MAX_EXPOSURE).length).toBeLessThanOrEqual(61);
    });
    it("formats durations", () => {
        expect(formatDuration(0)).toBe("0s");
        expect(formatDuration(59.9)).toBe("59s");
        expect(formatDuration(130)).toBe("2m 10s");
        expect(formatDuration(3600)).toBe("1h 00m");
        expect(formatDuration(15_600)).toBe("4h 20m");
    });
});

describe("moon and planets", () => {
    it("names phases", () => {
        expect(phaseName(0)).toBe("new moon");
        expect(phaseName(45)).toBe("waxing crescent");
        expect(phaseName(90)).toBe("first quarter moon");
        expect(phaseName(135)).toBe("waxing gibbous moon");
        expect(phaseName(180)).toBe("full moon");
        expect(phaseName(225)).toBe("waning gibbous moon");
        expect(phaseName(270)).toBe("last quarter moon");
        expect(phaseName(315)).toBe("waning crescent");
        expect(phaseName(359)).toBe("new moon");
        expect(phaseName(-90)).toBe("last quarter moon");
    });
    it("reports the moon with a sensible illuminated fraction", () => {
        const m = moon(NIGHT);
        expect(m.fraction).toBeGreaterThanOrEqual(0);
        expect(m.fraction).toBeLessThanOrEqual(1);
        expect(m.phaseWords).toBe(phaseName(m.phase));
    });
    it("lists only planets above the horizon, brightest first", () => {
        const ps = planetsUp(NIGHT);
        for (const p of ps) expect(p.alt).toBeGreaterThan(0);
        for (let i = 1; i < ps.length; i++) expect(ps[i].mag).toBeGreaterThanOrEqual(ps[i - 1].mag);
    });
});

describe("caption", () => {
    it("joins lists in plain English", () => {
        expect(listWords([])).toBe("");
        expect(listWords(["a"])).toBe("a");
        expect(listWords(["a", "b"])).toBe("a and b");
        expect(listWords(["a", "b", "c"])).toBe("a, b and c");
    });
    it("formats SF time with the zone", () => {
        expect(formatClock(NIGHT)).toBe("8:00 pm PST");
    });
    it("is honest at night", () => {
        const c = skyCaption({
            moment: chooseMoment(NIGHT),
            now: NIGHT,
            planets: ["Jupiter"],
            moon: { ...moon(NIGHT), alt: 30, phaseWords: "waxing gibbous moon" },
            namedStars: ["Capella", "Aldebaran"],
        });
        expect(c).toContain("real sky over San Francisco right now (8:00 pm PST)");
        expect(c).toContain("Up: Jupiter and a waxing gibbous moon.");
        expect(c).toContain("Bright stars in view: Capella and Aldebaran.");
        expect(c).toContain("fog and city lights");
    });
    it("says so when it's daytime", () => {
        const moment = chooseMoment(NOON);
        const c = skyCaption({ moment, now: NOON, planets: [], moon: { ...moon(NOON), alt: -5 }, namedStars: [] });
        expect(c).toMatch(/^It's daytime in San Francisco \(12:00 pm PST\), so behind this page is tonight's sky as it will look at \d+:\d\d pm PST/);
        expect(c).not.toContain("Up:");
    });
});
