// Eyepieces: one setting for how much detail the whole site shows, kept in the URL
// as ?look=5s|30s|5m. The default (30s) is left out of the URL.

export const LOOKS = ["5s", "30s", "5m"] as const;
export type Look = (typeof LOOKS)[number];
export const DEFAULT_LOOK: Look = "30s";
export const LOOK_PARAM = "look";

export const LOOK_LABELS: Record<Look, string> = {
    "5s": "just the essentials",
    "30s": "the usual",
    "5m": "everything, opened up",
};

export function isLook(v: string): v is Look {
    return (LOOKS as readonly string[]).includes(v);
}

/**
 * Read the look from a query string. The URL comes from outside (a pasted or
 * hand-edited link), so an unknown value means the default rather than an error:
 * a visitor should never get a broken page from a typo in a link.
 */
export function lookFromSearch(search: string): Look {
    const v = new URLSearchParams(search).get(LOOK_PARAM);
    return v !== null && isLook(v) ? v : DEFAULT_LOOK;
}

/** The query string for `look`, keeping every other parameter as it was. */
export function searchWithLook(search: string, look: Look): string {
    const params = new URLSearchParams(search);
    if (look === DEFAULT_LOOK) params.delete(LOOK_PARAM);
    else params.set(LOOK_PARAM, look);
    const s = params.toString();
    return s ? `?${s}` : "";
}

/** Does a piece of detail at `needs` show at the current look? */
export function shows(current: Look, needs: Look): boolean {
    return LOOKS.indexOf(current) >= LOOKS.indexOf(needs);
}
