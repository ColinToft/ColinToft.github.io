// Pure sky maths for the background: the real sky over San Francisco.
// Everything here is deterministic given a Date, so it is unit-tested directly.

import * as Astronomy from "astronomy-engine";

export const PLACE = {
    name: "San Francisco",
    latitude: 37.7749,
    longitude: -122.4194,
    heightMeters: 16,
    timeZone: "America/Los_Angeles",
} as const;

export const observer = new Astronomy.Observer(PLACE.latitude, PLACE.longitude, PLACE.heightMeters);

/** We look due west, over the Pacific. Azimuth is measured from north through east. */
export const VIEW_AZIMUTH = 270;

/** Below this sun altitude the sky is dark enough to show live. Above it, show tonight's sky. */
export const LIVE_SUN_LIMIT = -6;
/** When it's light out, show tonight's sky at the moment the sun reaches this altitude. */
export const FALLBACK_SUN_ALTITUDE = -12;

export type Vec3 = [number, number, number];
/** A 3×3 rotation in astronomy-engine's layout (see RotateVector). */
export type Rot = number[][];

const DEG = Math.PI / 180;

/** Unit vector for a J2000 right ascension / declination, both in degrees. */
export function raDecToVector(raDeg: number, decDeg: number): Vec3 {
    const ra = raDeg * DEG;
    const dec = decDeg * DEG;
    return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}

/** J2000 equatorial → horizontal (x = north, y = west, z = zenith) at SF for a moment. */
export function rotationAt(date: Date): Rot {
    return Astronomy.Rotation_EQJ_HOR(date, observer).rot;
}

/** Same arithmetic as astronomy-engine's RotateVector, without allocating Vector objects. */
export function rotate(rot: Rot, v: Vec3): Vec3 {
    return [
        rot[0][0] * v[0] + rot[1][0] * v[1] + rot[2][0] * v[2],
        rot[0][1] * v[0] + rot[1][1] * v[1] + rot[2][1] * v[2],
        rot[0][2] * v[0] + rot[1][2] * v[1] + rot[2][2] * v[2],
    ];
}

/** Horizontal vector → altitude/azimuth in degrees (azimuth from north through east). */
export function altAz(h: Vec3): { alt: number; az: number } {
    const alt = Math.asin(Math.max(-1, Math.min(1, h[2]))) / DEG;
    let az = Math.atan2(-h[1], h[0]) / DEG; // east = −west
    if (az < 0) az += 360;
    return { alt, az };
}

export function horizontalFromAltAz(alt: number, az: number): Vec3 {
    const a = alt * DEG;
    const z = az * DEG;
    return [Math.cos(a) * Math.cos(z), -Math.cos(a) * Math.sin(z), Math.sin(a)];
}

export interface Projection {
    (h: Vec3): { x: number; y: number } | null;
    /** Pixels per degree at the centre of the view. */
    pxPerDegree: number;
}

/**
 * Stereographic projection of a tall strip of sky facing west: the zenith sits at the
 * top edge and the western horizon at the bottom edge, both on the centre line.
 * Stereographic keeps stars round and draws the horizon as a gentle arc.
 */
export function makeProjection(width: number, height: number): Projection {
    const c = Math.cos(45 * DEG);
    const forward: Vec3 = [0, c, c]; // west, tilted 45° up
    const right: Vec3 = [1, 0, 0]; // facing west, north is on your right
    const up: Vec3 = [0, -c, c];
    const half = Math.tan(22.5 * DEG); // zenith is 45° from the centre: r = tan(45°/2)
    const s = height / (2 * half);
    const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const project = ((h: Vec3) => {
        const d = dot(h, forward);
        if (d < -0.2) return null; // far behind us: not drawable
        return {
            x: width / 2 + (s * dot(h, right)) / (1 + d),
            y: height / 2 - (s * dot(h, up)) / (1 + d),
        };
    }) as Projection;
    project.pxPerDegree = (s / 2) * DEG;
    return project;
}

export function sunPosition(date: Date): { alt: number; az: number } {
    const eq = Astronomy.Equator(Astronomy.Body.Sun, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec);
    return { alt: hor.altitude, az: hor.azimuth };
}

export interface SkyMoment {
    /** The moment the sky is drawn for. */
    date: Date;
    /** True if that is right now; false if it's daylight and we're showing tonight. */
    live: boolean;
    sun: { alt: number; az: number };
}

/** Live sky when it's dark enough in SF, otherwise tonight's sky at nautical dusk. */
export function chooseMoment(now: Date): SkyMoment {
    const sun = sunPosition(now);
    if (sun.alt <= LIVE_SUN_LIMIT) return { date: now, live: true, sun };
    const dusk = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, -1, now, 1.5, FALLBACK_SUN_ALTITUDE);
    if (!dusk) throw new Error("No dusk found within 1.5 days at San Francisco's latitude");
    const date = dusk.date;
    return { date, live: false, sun: sunPosition(date) };
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Strength of the dusk glow, 1 at civil dusk down to a city-light floor of 0.25 at full night. */
export function twilightGlow(sunAlt: number): number {
    const t = clamp01((sunAlt - -18) / (-6 - -18));
    return Math.round((0.25 + 0.75 * t) * 1000) / 1000;
}

/** Faintest magnitude drawn: fewer stars in twilight, and a bright moon washes faint ones out. */
export function limitingMagnitude(sunAlt: number, moonFractionUp: number): number {
    const t = clamp01((sunAlt - -18) / (-6 - -18)); // 1 at civil dusk, 0 at night
    const base = 6 - 2.5 * t;
    return Math.round((base - 0.8 * clamp01(moonFractionUp)) * 100) / 100;
}

/** The palette gradient, with the mauve/peach band growing or shrinking with the glow. */
export function skyGradient(glow: number): string {
    const g = clamp01(glow);
    const blue = 86 + (1 - g) * 7; // #3b4782 stop
    const mauve = 95 + (1 - g) * 3; // #8a7393 stop
    const f = (n: number) => `${Math.round(n * 10) / 10}%`;
    return `linear-gradient(180deg, #0e1326 0%, #16204a 38%, #22336f 70%, #3b4782 ${f(blue)}, #8a7393 ${f(mauve)}, #cf9f8e 100%)`;
}

/** Star dot radius (CSS px) from visual magnitude. */
export function starRadius(mag: number): number {
    return Math.max(0.45, 1.9 - 0.27 * mag);
}

/** Star alpha from visual magnitude and the current limiting magnitude. */
export function starAlpha(mag: number, limit: number): number {
    return clamp01(0.25 + 0.75 * clamp01((limit - mag) / 4.5));
}

/** Star colour from B−V, mostly white with a faint tint so the field still reads as white. */
export function starColor(bv: number): [number, number, number] {
    const t = clamp01((bv + 0.3) / 2.0); // 0 = hot blue, 1 = cool red
    const hot: [number, number, number] = [205, 222, 255];
    const cool: [number, number, number] = [255, 222, 196];
    const tint = hot.map((h, i) => h + (cool[i] - h) * t) as [number, number, number];
    return tint.map((c) => Math.round(255 * 0.55 + c * 0.45)) as [number, number, number];
}

// ── Shutter open ────────────────────────────────────────────────────────────

/** Sky seconds per reading second. */
export const TIMELAPSE = 120;
/** Longest exposure, in sky seconds. */
export const MAX_EXPOSURE = 6 * 3600;

/** How much sky time the trails cover after `readingSeconds` on the page. */
export function exposureSeconds(readingSeconds: number): number {
    if (!(readingSeconds >= 0)) throw new Error(`Bad reading time ${readingSeconds}`);
    return Math.min(readingSeconds * TIMELAPSE, MAX_EXPOSURE);
}

/** Sample times for a trail ending at `end`, oldest last. About one sample per 3° of rotation. */
export function trailSampleTimes(end: Date, exposure: number): Date[] {
    if (exposure <= 0) return [end];
    const degrees = (exposure / 86164.0905) * 360;
    const n = Math.max(2, Math.min(60, Math.ceil(degrees / 3)));
    const out: Date[] = [];
    for (let k = 0; k <= n; k++) out.push(new Date(end.getTime() - (exposure * 1000 * k) / n));
    return out;
}

export function formatDuration(seconds: number): string {
    const s = Math.floor(seconds);
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
    const m = Math.floor(s / 60);
    return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

// ── Moon and planets ────────────────────────────────────────────────────────

export function phaseName(phaseDeg: number): string {
    const p = ((phaseDeg % 360) + 360) % 360;
    if (p < 11.25 || p >= 348.75) return "new moon";
    if (p < 78.75) return "waxing crescent";
    if (p < 101.25) return "first quarter moon";
    if (p < 168.75) return "waxing gibbous moon";
    if (p < 191.25) return "full moon";
    if (p < 258.75) return "waning gibbous moon";
    if (p < 281.25) return "last quarter moon";
    return "waning crescent";
}

export interface BodyInSky {
    name: string;
    alt: number;
    az: number;
    mag: number;
    h: Vec3;
}

function bodyHorizontal(body: Astronomy.Body, date: Date): { alt: number; az: number; h: Vec3 } {
    const eq = Astronomy.Equator(body, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec);
    return { alt: hor.altitude, az: hor.azimuth, h: horizontalFromAltAz(hor.altitude, hor.azimuth) };
}

const PLANETS: [Astronomy.Body, string][] = [
    [Astronomy.Body.Mercury, "Mercury"],
    [Astronomy.Body.Venus, "Venus"],
    [Astronomy.Body.Mars, "Mars"],
    [Astronomy.Body.Jupiter, "Jupiter"],
    [Astronomy.Body.Saturn, "Saturn"],
];

/** Naked-eye planets above the horizon, brightest first. */
export function planetsUp(date: Date): BodyInSky[] {
    return PLANETS.map(([body, name]) => ({ name, ...bodyHorizontal(body, date), mag: Astronomy.Illumination(body, date).mag }))
        .filter((p) => p.alt > 0)
        .sort((a, b) => a.mag - b.mag);
}

export interface MoonInSky extends BodyInSky {
    /** Illuminated fraction, 0..1. */
    fraction: number;
    /** 0 = new, 180 = full. */
    phase: number;
    phaseWords: string;
}

export function moon(date: Date): MoonInSky {
    const pos = bodyHorizontal(Astronomy.Body.Moon, date);
    const ill = Astronomy.Illumination(Astronomy.Body.Moon, date);
    const phase = Astronomy.MoonPhase(date);
    return { name: "Moon", ...pos, mag: ill.mag, fraction: ill.phase_fraction, phase, phaseWords: phaseName(phase) };
}

// ── Caption ─────────────────────────────────────────────────────────────────

export function formatClock(date: Date): string {
    return new Intl.DateTimeFormat("en-US", {
        timeZone: PLACE.timeZone,
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
    })
        .format(date)
        .replace(" AM", " am")
        .replace(" PM", " pm");
}

/** "a", "a and b", "a, b and c". */
export function listWords(items: string[]): string {
    if (items.length <= 1) return items.join("");
    return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export interface CaptionInput {
    moment: SkyMoment;
    now: Date;
    planets: string[];
    moon: MoonInSky;
    namedStars: string[];
}

/** The honest one-liner about what the background shows. */
export function skyCaption({ moment, now, planets, moon: m, namedStars }: CaptionInput): string {
    const when = moment.live
        ? `The sky behind this page is the real sky over San Francisco right now (${formatClock(now)}), facing west over the Pacific.`
        : `It's daytime in San Francisco (${formatClock(now)}), so behind this page is tonight's sky as it will look at ${formatClock(moment.date)}, facing west over the Pacific.`;
    const up: string[] = [...planets];
    if (m.alt > 0) up.push(`a ${m.phaseWords}`);
    const visible = up.length ? ` Up: ${listWords(up)}.` : "";
    const stars = namedStars.length ? ` Bright stars in view: ${listWords(namedStars)}.` : "";
    return `${when}${visible}${stars} Drawn as if from a dark site; the real one has fog and city lights.`;
}
