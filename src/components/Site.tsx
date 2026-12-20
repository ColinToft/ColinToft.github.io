"use client";

// Shared page state: the Eyepieces look (mirrored to the URL and to
// <html data-look>, which CSS uses to show or hide whole sections) and which star
// is open in the sky (so a row on the Threads can open its star, and back).

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DEFAULT_LOOK, isLook, searchWithLook, type Look } from "@/lib/look";

interface SiteState {
    look: Look;
    setLook: (l: Look) => void;
    star: string | null;
    setStar: (id: string | null) => void;
}

const SiteContext = createContext<SiteState | null>(null);

export function useSite(): SiteState {
    const s = useContext(SiteContext);
    if (!s) throw new Error("useSite outside <SiteProvider>");
    return s;
}

/** The first [data-anchor] element on screen, and where it is, so changing the
 *  look keeps the reader's place instead of jumping. */
function findAnchor(): { el: Element; top: number } | null {
    for (const el of document.querySelectorAll("[data-anchor]")) {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) return { el, top: r.top };
    }
    return null;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
    const [look, setLookState] = useState<Look>(DEFAULT_LOOK);
    const [star, setStar] = useState<string | null>(null);
    const anchor = useRef<{ el: Element; top: number } | null>(null);

    // The inline script in layout.tsx has already read ?look= into <html data-look>.
    useEffect(() => {
        const v = document.documentElement.dataset.look;
        if (v !== undefined && isLook(v)) setLookState(v);
    }, []);

    const setLook = useCallback((next: Look) => {
        anchor.current = findAnchor();
        document.documentElement.dataset.look = next;
        const { pathname, search, hash } = window.location;
        window.history.replaceState(null, "", pathname + searchWithLook(search, next) + hash);
        setLookState(next);
    }, []);

    useLayoutEffect(() => {
        const a = anchor.current;
        anchor.current = null;
        if (!a || !a.el.isConnected) return;
        const r = a.el.getBoundingClientRect();
        if (r.height === 0) return;
        window.scrollBy({ top: r.top - a.top, behavior: "instant" });
    }, [look]);

    return <SiteContext.Provider value={{ look, setLook, star, setStar }}>{children}</SiteContext.Provider>;
}
