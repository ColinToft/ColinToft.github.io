"use client";

import { useEffect, useRef, useState } from "react";
import { LOOKS, LOOK_LABELS } from "@/lib/look";
import { useSite } from "./Site";

/** The 5s · 30s · 5m control. `compact` is the floating copy shown after the hero. */
function Control({ compact }: { compact?: boolean }) {
    const { look, setLook } = useSite();
    return (
        <div className={compact ? "eyepieces eyepieces--pill" : "eyepieces"} role="radiogroup" aria-label="How much detail to show">
            {!compact && <span className="eyepieces__q">how long have you got?</span>}
            {LOOKS.map((l) => (
                <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={look === l}
                    title={LOOK_LABELS[l]}
                    className="eyepieces__opt"
                    onClick={() => setLook(l)}
                    onKeyDown={(e) => {
                        const i = LOOKS.indexOf(l);
                        const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                        if (step === 0) return;
                        e.preventDefault();
                        const j = (i + step + LOOKS.length) % LOOKS.length;
                        setLook(LOOKS[j]);
                        e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button")[j]?.focus();
                    }}
                    tabIndex={look === l ? 0 : -1}
                >
                    {l}
                </button>
            ))}
        </div>
    );
}

export function Eyepieces() {
    const ref = useRef<HTMLDivElement>(null);
    const [pinned, setPinned] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setPinned(!e.isIntersecting && e.boundingClientRect.top < 0));
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return (
        <>
            <div ref={ref}>
                <Control />
            </div>
            <div className={pinned ? "pill-dock pill-dock--on" : "pill-dock"} aria-hidden={!pinned} inert={!pinned}>
                <Control compact />
            </div>
        </>
    );
}
