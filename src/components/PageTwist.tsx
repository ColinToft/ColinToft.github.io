"use client";

import { useEffect, useRef, useState } from "react";
import { pushKey } from "@/lib/cubeNotation";
import { useToys } from "./ToyProvider";

const TWIST_MS = 6 * 260;

/** Type R U R' U' six times anywhere: the page twists six times and lands where it began. */
export function PageTwist({ targetId }: { targetId: string }) {
    const { reducedMotion } = useToys();
    const buffer = useRef("");
    const [toast, setToast] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const t = e.target as HTMLElement | null;
            if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
            // Mid-sequence, a space separates moves; don't let it scroll the page.
            if (e.key === " " && buffer.current.length > 0) e.preventDefault();
            const r = pushKey(buffer.current, e.key);
            buffer.current = r.buffer;
            if (!r.matched) return;
            const el = document.getElementById(targetId);
            if (el && !reducedMotion) {
                el.classList.remove("twisting");
                void el.offsetWidth; // restart the animation if it's already run
                el.classList.add("twisting");
                window.setTimeout(() => el.classList.remove("twisting"), TWIST_MS);
            }
            setToast(true);
            window.setTimeout(() => setToast(false), reducedMotion ? 5000 : TWIST_MS + 2500);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [reducedMotion, targetId]);

    return (
        <div className={`toast mono ${toast ? "show" : ""}`} role='status' aria-live='polite'>
            {toast && (
                <>
                    {/* DRAFT: Colin to approve */}
                    (R U R′ U′)<sup>6</sup> = identity. Back where you started.
                </>
            )}
        </div>
    );
}
