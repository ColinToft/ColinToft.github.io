// Magnitude = momentum: a project star's brightness and colour encode its status.
// Like real stars, a *lower* magnitude means *brighter*. Colour runs between the
// palette's two accents: sky-blue for what's alive now, peach for what's gone quiet.

import type { Status } from "@/content/catalogue";

export interface StarLook {
    /** Astronomical-style magnitude (lower = brighter). */
    magnitude: number;
    /** Dot diameter in px. */
    size: number;
    /** Glow radius in px. */
    glow: number;
    /** Dot colour (CSS). */
    color: string;
    /** Halo colour (CSS rgba). */
    halo: string;
    /** Pulses like a Cepheid variable. */
    variable: boolean;
    /** Plain-words status for labels and screen readers. */
    words: string;
}

const LOOKS: Record<Status, { magnitude: number; rgb: [number, number, number]; words: string }> = {
    active: { magnitude: 0.5, rgb: [214, 238, 255], words: "active now" },
    rebuilding: { magnitude: 1.2, rgb: [236, 242, 255], words: "being rebuilt" },
    recent: { magnitude: 1.6, rgb: [244, 246, 255], words: "finished recently" },
    done: { magnitude: 2.6, rgb: [255, 236, 226], words: "finished" },
    dormant: { magnitude: 3.4, rgb: [240, 196, 178], words: "quiet lately" },
};

export function starLook(status: Status): StarLook {
    const base = LOOKS[status];
    if (!base) throw new Error(`Unknown status "${status}"`);
    const { magnitude, rgb, words } = base;
    // Brightness falls off with magnitude; keep the faintest star clearly visible.
    const size = Math.round((13 - 2 * magnitude) * 10) / 10;
    const glow = Math.round((20 - 4.5 * magnitude) * 10) / 10;
    const haloAlpha = Math.round((0.75 - 0.15 * magnitude) * 100) / 100;
    return {
        magnitude,
        size,
        glow,
        color: `rgb(${rgb.join(",")})`,
        halo: `rgba(${rgb.join(",")},${haloAlpha})`,
        variable: status === "rebuilding",
        words,
    };
}

export function formatMagnitude(m: number): string {
    return `mag ${m.toFixed(1)}`;
}
