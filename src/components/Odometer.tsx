"use client";

import { useEffect, useRef, useState } from "react";
import {
    HALF_MARATHON_M,
    REVEAL_AT_M,
    addMovement,
    emptyOdometer,
    formatDuration,
    formatKm,
    formatPace,
    parseOdometer,
    type OdometerState,
} from "@/lib/odometer";

const KEY = "toybox.odometer";

/**
 * Counts how far the pointer (or a scrolling thumb) has travelled on the page, in running
 * distance. Stored only in this browser. Hidden until the first kilometre.
 */
export function Odometer() {
    const [state, setState] = useState<OdometerState>(emptyOdometer);
    const ref = useRef<OdometerState>(emptyOdometer);
    const last = useRef<{ x: number; y: number; t: number } | null>(null);
    const lastScroll = useRef(0);

    useEffect(() => {
        ref.current = parseOdometer(localStorage.getItem(KEY));
        setState(ref.current);
        lastScroll.current = window.scrollY;

        const add = (px: number) => {
            const now = performance.now();
            const gap = last.current ? now - last.current.t : 0;
            ref.current = addMovement(ref.current, px, gap);
            return now;
        };
        const onMove = (e: PointerEvent) => {
            const prev = last.current;
            const px = prev ? Math.hypot(e.clientX - prev.x, e.clientY - prev.y) : 0;
            const t = add(px);
            last.current = { x: e.clientX, y: e.clientY, t };
        };
        const onScroll = () => {
            const dy = Math.abs(window.scrollY - lastScroll.current);
            lastScroll.current = window.scrollY;
            const t = add(dy);
            last.current = last.current ? { ...last.current, t } : null;
        };
        // Repaint and save a few times a second, not on every event.
        const tick = window.setInterval(() => {
            setState(ref.current);
            localStorage.setItem(KEY, JSON.stringify(ref.current));
        }, 500);

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.clearInterval(tick);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    if (state.metres < REVEAL_AT_M) return null;

    const pace = formatPace(state.metres, state.activeMs);
    const reset = () => {
        ref.current = emptyOdometer;
        setState(emptyOdometer);
        localStorage.removeItem(KEY);
    };

    // DRAFT: Colin to approve (odometer copy)
    return (
        <div className='odometer mono' title='Counted from your cursor and scrolling. Stored only in your browser.'>
            {state.finishedMs !== null ? (
                <span>
                    half marathon finished on this site in {formatDuration(state.finishedMs)} · Colin runs his in
                    February
                </span>
            ) : (
                <span>
                    you&apos;ve run {formatKm(state.metres)} on this page
                    {pace ? ` · ${pace}` : ""} · {formatKm(HALF_MARATHON_M - state.metres)} to a half marathon
                </span>
            )}
            <button type='button' onClick={reset} aria-label='Reset the odometer'>
                reset
            </button>
        </div>
    );
}
