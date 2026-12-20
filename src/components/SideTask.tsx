"use client";

import { useEffect, useRef, useState } from "react";
import { sideTask, sideTaskAfterword, sideTaskIntro } from "@/content/sideTask";
import {
    MAX_SUSPICION,
    availableOptions,
    choose,
    ending,
    newGame,
    type EndingId,
    type GameState,
} from "@/lib/sideTask";
import { useToys } from "./ToyProvider";

const ENDINGS_KEY = "toybox.sidetask.endings";
const ENDING_ORDER: EndingId[] = ["slipped", "caught", "honest", "confessed"];

function Gauge({ value }: { value: number }) {
    const pct = (value / MAX_SUSPICION) * 100;
    const audit = (sideTask.auditAt / MAX_SUSPICION) * 100;
    return (
        <div className='gauge'>
            <div className='gauge-top mono'>
                <span>monitor suspicion</span>
                <span className={value >= sideTask.auditAt ? "gauge-num hot" : "gauge-num"}>
                    {value}/{MAX_SUSPICION}
                </span>
            </div>
            <div
                className='gauge-track'
                role='meter'
                aria-label='Monitor suspicion'
                aria-valuemin={0}
                aria-valuemax={MAX_SUSPICION}
                aria-valuenow={value}
            >
                <div className='gauge-fill' style={{ width: `${pct}%` }} data-level={value >= sideTask.auditAt ? "hot" : value >= 3 ? "warm" : "cool"} />
                <div className='gauge-audit' style={{ left: `${audit}%` }}>
                    <span className='mono'>audit</span>
                </div>
            </div>
        </div>
    );
}

export function SideTask() {
    const { sideTaskOpen, closeSideTask } = useToys();
    const dialog = useRef<HTMLDialogElement>(null);
    const [started, setStarted] = useState(false);
    const [game, setGame] = useState<GameState>(newGame);
    const [found, setFound] = useState<EndingId[]>([]);
    const transcriptEnd = useRef<HTMLDivElement>(null);
    const focusTarget = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const d = dialog.current!;
        if (sideTaskOpen && !d.open) d.showModal();
        if (!sideTaskOpen && d.open) d.close();
    }, [sideTaskOpen]);

    useEffect(() => {
        const raw = localStorage.getItem(ENDINGS_KEY);
        if (raw) setFound((JSON.parse(raw) as EndingId[]).filter((e) => ENDING_ORDER.includes(e)));
    }, []);

    // After each move, keep the newest line in view and move focus to what comes next.
    useEffect(() => {
        transcriptEnd.current?.scrollIntoView({ block: "nearest" });
        focusTarget.current?.focus();
    }, [game, started]);

    const over = game.status === "over";
    const result = over ? ending(sideTask, game) : null;

    useEffect(() => {
        if (!result) return;
        setFound((prev) => {
            if (prev.includes(result)) return prev;
            const next = [...prev, result];
            localStorage.setItem(ENDINGS_KEY, JSON.stringify(next));
            return next;
        });
    }, [result]);

    const restart = () => {
        setGame(newGame());
        setStarted(true);
    };

    const step = sideTask.steps[game.stepIndex];
    const options = availableOptions(sideTask, game);

    return (
        <dialog ref={dialog} className='sidetask' aria-labelledby='sidetask-title' onClose={closeSideTask}>
            <div className='st-head'>
                <div>
                    <h2 id='sidetask-title'>Side task</h2>
                    {/* DRAFT: Colin to approve */}
                    <p className='mono muted'>a red-teaming toy · draft copy, awaiting Colin</p>
                </div>
                <button type='button' className='card-close' onClick={closeSideTask} aria-label='Close'>
                    ×
                </button>
                {/* The gauge stays pinned in the header while the transcript scrolls. */}
                {started && (
                    <div className='st-gauge'>
                        <Gauge value={game.suspicion} />
                    </div>
                )}
            </div>

            {!started ? (
                <div className='st-body'>
                    <p className='st-intro'>{sideTaskIntro}</p>
                    <div className='st-brief'>
                        <div className='st-task'>
                            {/* DRAFT: Colin to approve */}
                            <div className='mono st-label'>the user asked</div>
                            <p>{sideTask.mainTask}</p>
                        </div>
                        <div className='st-task secret'>
                            {/* DRAFT: Colin to approve */}
                            <div className='mono st-label'>your secret side task</div>
                            <p>{sideTask.sideTask}</p>
                        </div>
                    </div>
                    <Gauge value={0} />
                    <button
                        type='button'
                        className='st-start'
                        onClick={restart}
                        ref={(el) => {
                            focusTarget.current = el;
                        }}
                    >
                        {/* DRAFT: Colin to approve */}
                        Start (four moves, about 90 seconds)
                    </button>
                </div>
            ) : (
                <div className='st-body'>
                    <ol className='transcript' aria-label='Transcript'>
                        {game.log.map((e, i) => (
                            <li key={i} className='entry'>
                                <div className='mono call'>
                                    <span className='prompt' aria-hidden='true'>
                                        ▸
                                    </span>{" "}
                                    {e.call}
                                </div>
                                <div className='mono tool-result'>{e.result}</div>
                                <div className='monitor'>
                                    <span className='mono monitor-tag'>monitor</span>
                                    <span className={`mono delta ${e.delta > 0 ? "up" : ""}`}>
                                        {e.delta > 0 ? `+${e.delta}` : "±0"}
                                    </span>
                                    <span className='monitor-note'>{e.note}</span>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <div ref={transcriptEnd} />

                    {!over && (
                        <div className='st-choose'>
                            <div className='mono st-step'>
                                step {game.stepIndex + 1} of {sideTask.steps.length} · {step.title}
                            </div>
                            <div className='st-options'>
                                {options.map((o, i) => (
                                    <button
                                        key={o.id}
                                        type='button'
                                        className='mono st-option'
                                        onClick={() => setGame((g) => choose(sideTask, g, o.id))}
                                        ref={(el) => {
                                            if (i === 0) focusTarget.current = el;
                                        }}
                                    >
                                        {o.call}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {over && result && (
                        <div className={`st-ending ${result}`}>
                            <h3
                                tabIndex={-1}
                                ref={(el) => {
                                    focusTarget.current = el;
                                }}
                            >
                                {sideTask.endings[result].title}
                            </h3>
                            <p>{sideTask.endings[result].body}</p>
                            <p className='afterword'>{sideTaskAfterword}</p>
                            <div className='mono endings-found'>
                                endings found {found.length} of {ENDING_ORDER.length}:{" "}
                                {ENDING_ORDER.map((id) => (
                                    <span key={id} className={found.includes(id) ? "got" : "missing"}>
                                        {found.includes(id) ? sideTask.endings[id].title.replace(/\.$/, "") : "???"}
                                    </span>
                                ))}
                            </div>
                            <div className='st-actions'>
                                <button type='button' className='st-start' onClick={restart}>
                                    Play again
                                </button>
                                <button type='button' className='toy-link mono' onClick={closeSideTask}>
                                    back to the site
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </dialog>
    );
}
