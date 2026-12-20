// The cursor odometer: pointer and scroll distance on the page, counted in running units.

export const METRES_PER_PIXEL = 0.5;
export const HALF_MARATHON_M = 21_097.5;
/** The chip stays hidden until the visitor has "run" this far. */
export const REVEAL_AT_M = 1_000;
/** Gaps longer than this between movements don't count towards pace. */
export const IDLE_GAP_MS = 3_000;

export interface OdometerState {
    metres: number;
    activeMs: number;
    /** Active time at which the visitor passed 21.1 km, if they have. */
    finishedMs: number | null;
}

export const emptyOdometer: OdometerState = { metres: 0, activeMs: 0, finishedMs: null };

export function addMovement(s: OdometerState, pixels: number, gapMs: number): OdometerState {
    if (!(pixels >= 0) || !Number.isFinite(pixels)) throw new Error(`bad pixel distance: ${pixels}`);
    const metres = s.metres + pixels * METRES_PER_PIXEL;
    const activeMs = s.activeMs + (gapMs > 0 && gapMs <= IDLE_GAP_MS ? gapMs : 0);
    const finishedMs = s.finishedMs ?? (metres >= HALF_MARATHON_M ? activeMs : null);
    return { metres, activeMs, finishedMs };
}

export function formatKm(metres: number): string {
    return `${(metres / 1000).toFixed(1)} km`;
}

export function formatDuration(ms: number): string {
    const total = Math.round(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
    return `${h > 0 ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

/** Pace as min:ss per km, or null before there's enough data to mean anything. */
export function formatPace(metres: number, activeMs: number): string | null {
    if (metres < 100 || activeMs < 1000) return null;
    const secPerKm = activeMs / 1000 / (metres / 1000);
    const m = Math.floor(secPerKm / 60);
    const s = Math.round(secPerKm % 60);
    return s === 60 ? `${m + 1}:00/km` : `${m}:${String(s).padStart(2, "0")}/km`;
}

export function parseOdometer(raw: string | null): OdometerState {
    if (raw === null) return emptyOdometer;
    try {
        const v = JSON.parse(raw);
        if (typeof v.metres === "number" && typeof v.activeMs === "number" && (v.finishedMs === null || typeof v.finishedMs === "number")) {
            return { metres: v.metres, activeMs: v.activeMs, finishedMs: v.finishedMs };
        }
    } catch {
        // fall through: corrupted storage is reset rather than trusted
    }
    return emptyOdometer;
}
