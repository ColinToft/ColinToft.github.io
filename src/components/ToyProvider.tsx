"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { bugById, bugs } from "@/content/bugs";

interface ToyContext {
    reducedMotion: boolean;
    /** Validator hunt. Never on by default, never stored in the URL. */
    hunting: boolean;
    found: ReadonlySet<string>;
    /** The bug most recently patched, for the HUD's diff line. */
    lastFixed: string | null;
    startHunt: () => void;
    stopHunt: () => void;
    isBuggy: (bugId: string) => boolean;
    fix: (bugId: string) => void;
    /** Side task dialog. */
    sideTaskOpen: boolean;
    openSideTask: () => void;
    closeSideTask: () => void;
}

const Ctx = createContext<ToyContext | null>(null);

export function useToys(): ToyContext {
    const c = useContext(Ctx);
    if (!c) throw new Error("useToys must be used inside <ToyProvider>");
    return c;
}

export function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReduced(mq.matches);
        const on = () => setReduced(mq.matches);
        mq.addEventListener("change", on);
        return () => mq.removeEventListener("change", on);
    }, []);
    return reduced;
}

const HUNT_KEY = "toybox.validator.found";

export function ToyProvider({ children }: { children: React.ReactNode }) {
    const reducedMotion = useReducedMotion();
    const [hunting, setHunting] = useState(false);
    const [found, setFound] = useState<Set<string>>(new Set());
    const [lastFixed, setLastFixed] = useState<string | null>(null);
    const [sideTaskOpen, setSideTaskOpen] = useState(false);

    const startHunt = useCallback(() => {
        // Progress survives a reload, but a hunt only runs when the visitor starts one.
        const saved = JSON.parse(localStorage.getItem(HUNT_KEY) ?? "[]") as string[];
        const known = saved.filter((id) => bugs.some((b) => b.id === id));
        // A finished hunt starts over rather than opening on "17/17".
        setFound(new Set(known.length === bugs.length ? [] : known));
        setLastFixed(null);
        setHunting(true);
    }, []);

    const stopHunt = useCallback(() => {
        setHunting(false);
        setLastFixed(null);
    }, []);

    const fix = useCallback((bugId: string) => {
        bugById(bugId); // throws on unknown ids
        setFound((prev) => {
            const next = new Set(prev).add(bugId);
            localStorage.setItem(HUNT_KEY, JSON.stringify([...next]));
            return next;
        });
        setLastFixed(bugId);
    }, []);

    const isBuggy = useCallback((bugId: string) => hunting && !found.has(bugId), [hunting, found]);
    const openSideTask = useCallback(() => setSideTaskOpen(true), []);
    const closeSideTask = useCallback(() => setSideTaskOpen(false), []);

    const value = useMemo<ToyContext>(
        () => ({
            reducedMotion,
            hunting,
            found,
            lastFixed,
            startHunt,
            stopHunt,
            isBuggy,
            fix,
            sideTaskOpen,
            openSideTask,
            closeSideTask,
        }),
        [reducedMotion, hunting, found, lastFixed, startHunt, stopHunt, isBuggy, fix, sideTaskOpen, openSideTask, closeSideTask],
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
