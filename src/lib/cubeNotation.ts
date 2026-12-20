// The page-twist easter egg: type the "sexy move" R U R' U' six times anywhere.
// (R U R' U')⁶ is the identity on a Rubik's cube, so the page twists six times and lands
// exactly where it started.

export const SEXY_MOVE = "RUR'U'";
export const REPEATS = 6;
const TARGET = SEXY_MOVE.repeat(REPEATS);

/**
 * Normalise one KeyboardEvent.key into a notation token, or null if the key isn't part of
 * cube notation. Lowercase is accepted (and treated as the outer move) so nobody needs Shift;
 * a typographic apostrophe counts as a prime.
 */
export function tokenFor(key: string): string | null {
    if (key === "R" || key === "r") return "R";
    if (key === "U" || key === "u") return "U";
    if (key === "'" || key === "’" || key === "‘") return "'";
    return null;
}

/**
 * Feed one key into the rolling buffer. Spaces and modifier keys are ignored; any other
 * key resets the buffer, so ordinary typing never triggers it by accident.
 */
export function pushKey(buffer: string, key: string): { buffer: string; matched: boolean } {
    if (key === " " || key === "Shift" || key === "CapsLock") return { buffer, matched: false };
    const t = tokenFor(key);
    if (t === null) return { buffer: "", matched: false };
    const next = (buffer + t).slice(-TARGET.length);
    if (next === TARGET) return { buffer: "", matched: true };
    return { buffer: next, matched: false };
}

/** How many complete R U R' U' repetitions the buffer currently ends with (for a progress hint). */
export function repetitionsSoFar(buffer: string): number {
    let n = 0;
    let rest = buffer;
    while (rest.endsWith(SEXY_MOVE)) {
        n++;
        rest = rest.slice(0, -SEXY_MOVE.length);
    }
    return n;
}
