"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    desktopLayout,
    edges,
    phoneLayout,
    recordById,
    starRecords,
    type Layout,
} from "@/content/catalogue";
import { BIT_FLIP_STAR, BUG_EDGE } from "@/content/bugs";
import {
    countReversals,
    crossingPairs,
    intersectionPoint,
    scramble,
    type Edge,
    type Point,
} from "@/lib/geometry";
import { formatDuration } from "@/lib/odometer";
import { Bugged, useVisualBug } from "./Bugged";
import { TANGLE_EVENT } from "./Hero";
import { Rich } from "./Rich";
import { useToys } from "./ToyProvider";

type Positions = Record<string, Point>;
type Mode = "rest" | "tangled" | "solved";

interface Drag {
    id: string;
    pointerId: number;
    x0: number;
    y0: number;
    start: Point;
    moved: boolean;
    samples: { x: number; t: number }[];
}

const PHONE_MQ = "(max-width: 640px)";
const DRAG_THRESHOLD_PX = 6;
const KEY_STEP = 3;
const BEST_KEY = "toybox.untangle.best";
const ids = starRecords.map((r) => r.id);

const pointsOf = (layout: Layout): Positions =>
    Object.fromEntries(Object.entries(layout).map(([id, p]) => [id, { x: p.x, y: p.y }]));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOutBack = (k: number) => {
    const c1 = 1.4;
    return 1 + (c1 + 1) * (k - 1) ** 3 + c1 * (k - 1) ** 2;
};

function useIsPhone(): boolean {
    const [phone, setPhone] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia(PHONE_MQ);
        setPhone(mq.matches);
        const on = () => setPhone(mq.matches);
        mq.addEventListener("change", on);
        return () => mq.removeEventListener("change", on);
    }, []);
    return phone;
}

export function Sky() {
    const { reducedMotion, isBuggy, fix } = useToys();
    const phone = useIsPhone();
    const layout = phone ? phoneLayout : desktopLayout;
    const home = useMemo(() => pointsOf(layout), [layout]);

    const [pos, setPos] = useState<Positions>(() => pointsOf(desktopLayout));
    const posRef = useRef<Positions>(pos);
    const place = useCallback((next: Positions) => {
        posRef.current = next;
        setPos(next);
    }, []);

    const [mode, setMode] = useState<Mode>("rest");
    const [selected, setSelected] = useState<string | null>("cube");
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [moves, setMoves] = useState(0);
    const [startedAt, setStartedAt] = useState(0);
    const [result, setResult] = useState<string | null>(null);
    const [best, setBest] = useState<number | null>(null);
    const [glitch, setGlitch] = useState(false);

    const boxRef = useRef<HTMLDivElement>(null);
    const drag = useRef<Drag | null>(null);
    const suppressClick = useRef(false);
    const anim = useRef<number | null>(null);
    const lastKeyStar = useRef<string | null>(null);

    useEffect(() => {
        const raw = localStorage.getItem(BEST_KEY);
        if (raw !== null) setBest(Number(raw));
    }, []);

    // Swallow the click that a browser fires at the end of a drag, and only that one.
    const suppressNextClick = () => {
        suppressClick.current = true;
        window.setTimeout(() => (suppressClick.current = false), 0);
    };

    const stopAnim = () => {
        if (anim.current !== null) cancelAnimationFrame(anim.current);
        anim.current = null;
    };

    const animateTo = useCallback(
        (target: Positions, ms = 650) => {
            stopAnim();
            if (reducedMotion) {
                place(target);
                return;
            }
            const from = posRef.current;
            const t0 = performance.now();
            const frame = (t: number) => {
                const k = Math.min(1, (t - t0) / ms);
                const e = easeOutBack(k);
                const next: Positions = {};
                for (const id of ids) {
                    const a = from[id];
                    const b = target[id];
                    next[id] = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
                }
                place(next);
                anim.current = k < 1 ? requestAnimationFrame(frame) : null;
            };
            anim.current = requestAnimationFrame(frame);
        },
        [place, reducedMotion],
    );

    // Switching between the phone and desktop layouts resets the sky. On a phone the card
    // spans the full width, so nothing starts open there.
    useEffect(() => {
        stopAnim();
        place(home);
        setMode("rest");
        setResult(null);
        if (phone) setSelected(null);
    }, [home, phone, place]);

    const tangle = useCallback(() => {
        drag.current = null;
        setDraggingId(null);
        const next = scramble(ids, edges, Math.random, {
            minCrossings: phone ? 4 : 5,
            maxCrossings: phone ? 7 : 9,
            maxTries: 2000,
            minSpacing: phone ? 17 : 13,
            bounds: phone ? { x0: 10, x1: 90, y0: 5, y1: 95 } : { x0: 6, x1: 90, y0: 8, y1: 90 },
        });
        setSelected(null);
        setMode("tangled");
        setMoves(0);
        setResult(null);
        setStartedAt(Date.now());
        lastKeyStar.current = null;
        animateTo(next, 500);
    }, [animateTo, phone]);

    useEffect(() => {
        const on = () => tangle();
        window.addEventListener(TANGLE_EVENT, on);
        return () => window.removeEventListener(TANGLE_EVENT, on);
    }, [tangle]);

    const finishIfSolved = useCallback(
        (moveCount: number) => {
            if (crossingPairs(posRef.current, edges).length > 0) return;
            const took = formatDuration(Date.now() - startedAt);
            // DRAFT: Colin to approve
            setResult(`untangled in ${moveCount} ${moveCount === 1 ? "move" : "moves"} · ${took}`);
            if (best === null || moveCount < best) {
                setBest(moveCount);
                localStorage.setItem(BEST_KEY, String(moveCount));
            }
            setMode("solved");
            window.setTimeout(
                () => {
                    animateTo(home, 900);
                    setMode("rest");
                },
                reducedMotion ? 0 : 900,
            );
        },
        [animateTo, best, home, reducedMotion, startedAt],
    );

    const giveUp = () => {
        setMode("rest");
        setResult(null);
        animateTo(home);
    };

    // ── Pointer handling: click opens a card, drag wobbles (or solves), shake tangles ──
    const onPointerDown = (e: React.PointerEvent, id: string) => {
        suppressClick.current = false;
        if (e.button !== 0 || mode === "solved") return;
        // On touch, dragging only exists while tangled, so scrolling past the sky always works.
        if (mode === "rest" && e.pointerType !== "mouse") return;
        drag.current = {
            id,
            pointerId: e.pointerId,
            x0: e.clientX,
            y0: e.clientY,
            start: posRef.current[id],
            moved: false,
            samples: [],
        };
    };

    const onPointerMove = (e: React.PointerEvent) => {
        const d = drag.current;
        if (!d || d.pointerId !== e.pointerId) return;
        const dx = e.clientX - d.x0;
        const dy = e.clientY - d.y0;
        if (!d.moved) {
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
            d.moved = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            stopAnim();
            setDraggingId(d.id);
        }
        const rect = boxRef.current!.getBoundingClientRect();
        place({
            ...posRef.current,
            [d.id]: {
                x: clamp(d.start.x + (dx / rect.width) * 100, 2, 98),
                y: clamp(d.start.y + (dy / rect.height) * 100, 2, 98),
            },
        });
        if (mode === "rest") {
            const now = performance.now();
            d.samples = [...d.samples.filter((s) => now - s.t < 700), { x: e.clientX, t: now }];
            if (countReversals(d.samples.map((s) => s.x), 14) >= 4) {
                suppressNextClick();
                tangle();
            }
        }
    };

    const onPointerUp = (e: React.PointerEvent) => {
        const d = drag.current;
        if (!d || d.pointerId !== e.pointerId) return;
        drag.current = null;
        setDraggingId(null);
        if (!d.moved) return;
        suppressNextClick();
        if (mode === "rest") {
            animateTo(home, 700);
        } else if (mode === "tangled") {
            const n = moves + 1;
            setMoves(n);
            lastKeyStar.current = null;
            finishIfSolved(n);
        }
    };

    const onClick = (id: string) => {
        if (suppressClick.current) {
            suppressClick.current = false;
            return;
        }
        if (mode !== "rest") return;
        setSelected((s) => (s === id ? null : id));
    };

    const onKeyDown = (e: React.KeyboardEvent, id: string) => {
        if (e.key === "Escape") {
            setSelected(null);
            return;
        }
        if (mode !== "tangled") return;
        const delta: Record<string, [number, number]> = {
            ArrowLeft: [-KEY_STEP, 0],
            ArrowRight: [KEY_STEP, 0],
            ArrowUp: [0, -KEY_STEP],
            ArrowDown: [0, KEY_STEP],
        };
        const step = delta[e.key];
        if (!step) return;
        e.preventDefault();
        const p = posRef.current[id];
        place({ ...posRef.current, [id]: { x: clamp(p.x + step[0], 2, 98), y: clamp(p.y + step[1], 2, 98) } });
        // Consecutive key presses on one star are one move, like one drag.
        let n = moves;
        if (lastKeyStar.current !== id) {
            n = moves + 1;
            setMoves(n);
            lastKeyStar.current = id;
        }
        finishIfSolved(n);
    };

    // ── Hardware bug: one star flips to its mirrored position for a moment ──
    const bitFlipActive = isBuggy("bit-flip") && mode === "rest";
    useEffect(() => {
        if (!bitFlipActive) {
            setGlitch(false);
            return;
        }
        let off: number | undefined;
        const on = window.setInterval(() => {
            setGlitch(true);
            // Reduced motion: no flicker, the wrong star just sits there for a while.
            off = window.setTimeout(() => setGlitch(false), reducedMotion ? 2500 : 650);
        }, 6000);
        return () => {
            window.clearInterval(on);
            window.clearTimeout(off);
        };
    }, [bitFlipActive, reducedMotion]);

    // ── Derived drawing data ──
    const crossings = mode === "rest" ? [] : crossingPairs(pos, edges);
    const crossingEdges = new Set(crossings.flatMap(([a, b]) => [a.join("|"), b.join("|")]));
    const crossingDots = crossings.map(([[a, b], [c, d]]) => intersectionPoint(pos[a], pos[b], pos[c], pos[d]));
    const edgeBug = useVisualBug("crossing-edge");
    const showBugEdge = edgeBug.active && mode === "rest";

    const sideOf = (id: string): "left" | "right" =>
        mode === "rest" && draggingId !== id ? layout[id].side : pos[id].x > 55 ? "left" : "right";

    const line = (e: Edge, key: string, cls: string) => (
        <line
            key={key}
            className={cls}
            x1={pos[e[0]].x}
            y1={pos[e[0]].y}
            x2={pos[e[1]].x}
            y2={pos[e[1]].y}
            vectorEffect='non-scaling-stroke'
        />
    );

    return (
        <div className='sky-wrap'>
            <div
                ref={boxRef}
                className={`sky ${mode}`}
                style={{ aspectRatio: String(phone ? 0.62 : 2) }}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                <svg className='sky-lines' viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
                    {edges.map((e) => line(e, e.join("|"), crossingEdges.has(e.join("|")) ? "edge crossing" : "edge"))}
                    {showBugEdge && (
                        <>
                            {line(BUG_EDGE, "bug", "edge")}
                            {/* A wide invisible stroke so the planted edge is clickable. */}
                            <line
                                className='edge-hit'
                                x1={pos[BUG_EDGE[0]].x}
                                y1={pos[BUG_EDGE[0]].y}
                                x2={pos[BUG_EDGE[1]].x}
                                y2={pos[BUG_EDGE[1]].y}
                                vectorEffect='non-scaling-stroke'
                                {...edgeBug.props}
                            />
                        </>
                    )}
                </svg>

                {crossingDots.map((p, i) => (
                    <span key={i} className='crossing-dot' style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden='true' />
                ))}

                <ul className='stars'>
                    {starRecords.map((rec) => {
                        const id = rec.id;
                        const p = pos[id];
                        const side = sideOf(id);
                        const on = selected === id && mode === "rest";
                        const flipped = id === BIT_FLIP_STAR && glitch;
                        return (
                            <li key={id}>
                                <button
                                    type='button'
                                    className={`star ${side} ${on ? "on" : ""} ${draggingId === id ? "dragging" : ""}`}
                                    style={{
                                        left: `${p.x}%`,
                                        top: `${p.y}%`,
                                        visibility: flipped ? "hidden" : undefined,
                                    }}
                                    aria-expanded={mode === "rest" ? on : undefined}
                                    aria-controls={on ? `card-${id}` : undefined}
                                    aria-label={`${rec.star!.label}, ${rec.star!.years}`}
                                    onPointerDown={(e) => onPointerDown(e, id)}
                                    onClick={() => onClick(id)}
                                    onKeyDown={(e) => onKeyDown(e, id)}
                                >
                                    <span className='star-dot-box' aria-hidden='true'>
                                        <span className='star-dot' />
                                    </span>
                                    <span className='star-label' aria-hidden='true'>
                                        {id === "jogroute" ? (
                                            <Bugged bug='jogruote' source='star:jogroute' />
                                        ) : (
                                            rec.star!.label
                                        )}
                                    </span>
                                </button>
                                {flipped && (
                                    <button
                                        type='button'
                                        className={`star ghost ${100 - p.x > 55 ? "left" : "right"}`}
                                        style={{ left: `${100 - p.x}%`, top: `${p.y}%` }}
                                        aria-label='A glitching star (hardware bug)'
                                        data-bug='bit-flip'
                                        onClick={() => fix("bit-flip")}
                                    >
                                        <span className='star-dot-box' aria-hidden='true'>
                                            <span className='star-dot' />
                                        </span>
                                        <span className='star-label' aria-hidden='true'>
                                            {rec.star!.label}
                                        </span>
                                    </button>
                                )}
                                {on && <Card id={id} at={p} phone={phone} onClose={() => setSelected(null)} />}
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className='sky-controls mono' aria-live='polite'>
                {mode === "rest" && (
                    <>
                        {/* DRAFT: Colin to approve */}
                        <span className='muted'>
                            {result ??
                                (phone
                                    ? "tap a star to open it"
                                    : "drag a star and let go, or shake one to tangle the sky")}
                        </span>
                        <button type='button' className='toy-link' onClick={tangle}>
                            tangle it
                        </button>
                        {best !== null && <span className='muted'>best: {best} moves</span>}
                    </>
                )}
                {mode === "tangled" && (
                    <>
                        <span>
                            {crossings.length} {crossings.length === 1 ? "crossing" : "crossings"} · {moves}{" "}
                            {moves === 1 ? "move" : "moves"}
                        </span>
                        {/* DRAFT: Colin to approve */}
                        <span className='muted'>
                            {phone ? "drag stars until no lines cross" : "drag stars (or Tab + arrow keys) until no lines cross"}
                        </span>
                        <button type='button' className='toy-link' onClick={giveUp}>
                            put it back
                        </button>
                    </>
                )}
                {mode === "solved" && <span className='solved'>{result}</span>}
            </div>
        </div>
    );
}

function Card({ id, at, phone, onClose }: { id: string; at: Point; phone: boolean; onClose: () => void }) {
    const rec = recordById(id);
    const star = rec.star!;
    const { openSideTask } = useToys();
    const chipBug = useVisualBug("chip-colour");

    const right = at.x > 55;
    const low = at.y > 55;
    const style: React.CSSProperties = phone
        ? {
              left: 0,
              right: 0,
              top: low ? undefined : `calc(${at.y}% + 26px)`,
              bottom: low ? `calc(${100 - at.y}% + 26px)` : undefined,
          }
        : {
              left: right ? undefined : `calc(${at.x}% + 24px)`,
              right: right ? `calc(${100 - at.x}% + 24px)` : undefined,
              top: low ? undefined : `calc(${at.y}% + 22px)`,
              bottom: low ? `calc(${100 - at.y}% + 22px)` : undefined,
          };

    return (
        <div id={`card-${id}`} className='card' style={style} role='group' aria-label={star.label}>
            <div className='card-head'>
                <h3>{star.label}</h3>
                <button type='button' className='card-close' onClick={onClose} aria-label='Close'>
                    ×
                </button>
            </div>
            <div className='mono card-years'>
                <Rich text={star.years} />
            </div>
            <p>
                <Rich text={rec.description!} />
            </p>
            <div className='chips'>
                {star.tags.map((t) => {
                    const bugged = id === "cube" && t === "Rust" && chipBug.active;
                    return (
                        <span key={t} className={`chip ${bugged ? "bug chip-bug" : ""}`} {...(bugged ? chipBug.props : {})}>
                            {t}
                        </span>
                    );
                })}
            </div>
            {(star.links || id === "sleight") && (
                <div className='card-links mono'>
                    {star.links?.map((l) => (
                        <a key={l.href} href={l.href} target='_blank' rel='noopener noreferrer'>
                            {l.label} ↗
                        </a>
                    ))}
                    {id === "sleight" && (
                        <button type='button' className='play' onClick={openSideTask}>
                            {/* DRAFT: Colin to approve */}
                            play the side task game →
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
