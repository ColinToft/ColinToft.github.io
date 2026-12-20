"use client";

// The opt-in "listen" switch for Middle C, ambient. Off by default; nothing loads or
// plays until it's pressed.

import { useEffect, useRef, useState } from "react";
import { getSkyStatus } from "@/lib/skyStore";
import type { MiddleC } from "@/lib/middleC";

export default function SoundToggle() {
    const [on, setOn] = useState(false);
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState<string | null>(null);
    const engine = useRef<MiddleC | null>(null);

    useEffect(() => () => void engine.current?.stop(), []);

    const toggle = async () => {
        if (busy) return;
        setBusy(true);
        try {
            if (on) {
                const e = engine.current;
                engine.current = null;
                setOn(false);
                setNote(null);
                await e?.stop();
            } else {
                const { MiddleC } = await import("@/lib/middleC");
                const e = new MiddleC(() => getSkyStatus().glow);
                e.onNote = setNote;
                engine.current = e;
                await e.start();
                setOn(true);
            }
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className='sound'>
            <button className='sound-toggle' aria-pressed={on} onClick={toggle} disabled={busy}>
                <span aria-hidden='true'>♪</span> {on ? "listening" : "listen"} · Middle C
            </button>
            {on && (
                <span className='sound-note' aria-live='polite'>
                    {note ? `drone on C4 · ${note}` : "drone on C4"}
                </span>
            )}
        </div>
    );
}
