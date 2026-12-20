// A tiny external store so the background sky can tell the footer (caption, shutter
// readout) and the sound (how deep the twilight is) what it is drawing.

import { useSyncExternalStore } from "react";

export interface SkyStatus {
    caption: string | null;
    /** Seconds the visitor has been reading (tab visible). */
    readingSeconds: number;
    /** Sky seconds covered by the star trails. */
    exposureSeconds: number;
    /** 0.25 (deep night) … 1 (civil dusk). */
    glow: number;
    /** True when the shutter is closed because of prefers-reduced-motion. */
    still: boolean;
}

let state: SkyStatus = { caption: null, readingSeconds: 0, exposureSeconds: 0, glow: 1, still: false };
const listeners = new Set<() => void>();

export function setSkyStatus(patch: Partial<SkyStatus>): void {
    const next = { ...state, ...patch };
    const changed = (Object.keys(patch) as (keyof SkyStatus)[]).some((k) => next[k] !== state[k]);
    if (!changed) return;
    state = next;
    for (const l of listeners) l();
}

export function getSkyStatus(): SkyStatus {
    return state;
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

const serverState = state;

export function useSkyStatus(): SkyStatus {
    return useSyncExternalStore(subscribe, getSkyStatus, () => serverState);
}
