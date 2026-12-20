// A seeded, random-looking starfield drawn as a tiling SVG. The same seed always
// gives the same sky, so the server-rendered page and every reload match.

export interface Star {
    x: number;
    y: number;
    r: number;
    a: number;
}

/** mulberry32: a tiny, good-enough seeded PRNG returning floats in [0, 1). */
export function rng(seed: number): () => number {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function makeStars(seed: number, count: number, w: number, h: number, rMin: number, rMax: number): Star[] {
    const rand = rng(seed);
    return Array.from({ length: count }, () => {
        const k = rand() ** 3; // mostly faint, a few bright
        return {
            x: +(rand() * w).toFixed(1),
            y: +(rand() * h).toFixed(1),
            r: +(rMin + k * (rMax - rMin)).toFixed(2),
            a: +(0.35 + 0.6 * k + 0.05 * rand()).toFixed(2),
        };
    });
}

export function starSvgUrl(stars: Star[], w: number, h: number): string {
    const dots = stars.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill-opacity="${s.a}"/>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="#fff">${dots}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
