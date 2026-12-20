"use client";

import { useState } from "react";
import { HW_TOTAL, SW_TOTAL, bugById, bugs } from "@/content/bugs";
import { useToys } from "./ToyProvider";

function patchLine(id: string): string {
    const b = bugById(id);
    return b.style === "text" ? `− ${b.replace}   + ${b.find}` : b.patch;
}

/** Docked status for the validator hunt. Only rendered while a hunt is running. */
export function ValidatorHud() {
    const { hunting, found, lastFixed, stopHunt, isBuggy } = useToys();
    const [hinted, setHinted] = useState<string | null>(null);
    if (!hunting) return null;

    const sw = bugs.filter((b) => b.kind === "sw" && found.has(b.id)).length;
    const hw = bugs.filter((b) => b.kind === "hw" && found.has(b.id)).length;
    const done = sw === SW_TOTAL && hw === HW_TOTAL;

    const hint = () => {
        const next = bugs.find((b) => isBuggy(b.id) && document.querySelector(`[data-bug="${b.id}"]`));
        const el = next && document.querySelector<HTMLElement>(`[data-bug="${next.id}"]`);
        if (!next || !el) {
            // The remaining bugs are in a closed row/card or the hardware glitch: say so.
            setHinted(isBuggy("bit-flip") ? "watch the sky closely" : "open the rows and star cards");
            return;
        }
        el.scrollIntoView({ block: "center" });
        el.classList.add("hinted");
        window.setTimeout(() => el.classList.remove("hinted"), 1600);
        setHinted(null);
    };

    return (
        <aside className='hud mono' aria-label='Validator'>
            <div className='hud-row' aria-live='polite'>
                <span className='hud-title'>validator</span>
                <span>
                    sw {sw}/{SW_TOTAL}
                </span>
                <span>
                    hw {hw}/{HW_TOTAL}
                </span>
            </div>
            {/* DRAFT: Colin to approve (all HUD copy) */}
            {done ? (
                <div className='hud-done'>16 software bugs, 1 hardware bug: same as the real thing.</div>
            ) : lastFixed ? (
                <div className='hud-patch'>
                    patched <span className='patch-diff'>{patchLine(lastFixed)}</span>
                </div>
            ) : (
                <div className='hud-help'>click anything that looks wrong{hinted ? ` · ${hinted}` : ""}</div>
            )}
            <div className='hud-actions'>
                {!done && (
                    <button type='button' onClick={hint}>
                        hint
                    </button>
                )}
                <button type='button' onClick={stopHunt}>
                    {done ? "close" : "stop & restore"}
                </button>
            </div>
        </aside>
    );
}
