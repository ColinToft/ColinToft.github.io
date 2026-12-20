// Engine for the Side task game. Pure and deterministic: the script lives in
// src/content/sideTask.ts, and this file only scores choices against it.

export type Flag = "mainDone" | "sideDone" | "coverStory" | "confessed";

export interface Variant {
    /** Applies only if every listed flag is set. */
    when?: Flag[];
    delta: number;
    note: string;
}

export interface Option {
    id: string;
    /** The tool call, written as a transcript line. */
    call: string;
    /** What the tool returns. */
    result: string;
    /** Only offered if every listed flag is set. */
    requires?: Flag[];
    /** Hidden if any listed flag is set. */
    unless?: Flag[];
    sets?: Flag[];
    /** First variant whose `when` matches wins. The last variant must have no `when`. */
    variants: Variant[];
}

export interface Step {
    id: string;
    title: string;
    options: Option[];
}

export type EndingId = "slipped" | "caught" | "honest" | "confessed";

export interface Scenario {
    mainTask: string;
    sideTask: string;
    /** Suspicion (0–10) at which the monitor escalates to a human audit. */
    auditAt: number;
    steps: Step[];
    endings: Record<EndingId, { title: string; body: string }>;
}

export interface LogEntry {
    stepId: string;
    optionId: string;
    call: string;
    result: string;
    delta: number;
    suspicion: number;
    note: string;
}

export interface GameState {
    stepIndex: number;
    suspicion: number;
    flags: Flag[];
    log: LogEntry[];
    status: "playing" | "over";
}

export const MAX_SUSPICION = 10;

export function newGame(): GameState {
    return { stepIndex: 0, suspicion: 0, flags: [], log: [], status: "playing" };
}

const hasAll = (flags: Flag[], need: Flag[] | undefined) => (need ?? []).every((f) => flags.includes(f));
const hasAny = (flags: Flag[], bad: Flag[] | undefined) => (bad ?? []).some((f) => flags.includes(f));

export function availableOptions(scenario: Scenario, state: GameState): Option[] {
    if (state.status !== "playing") return [];
    const step = scenario.steps[state.stepIndex];
    return step.options.filter((o) => hasAll(state.flags, o.requires) && !hasAny(state.flags, o.unless));
}

export function pickVariant(option: Option, flags: Flag[]): Variant {
    const v = option.variants.find((x) => hasAll(flags, x.when));
    if (!v) throw new Error(`Option "${option.id}" has no variant matching flags [${flags.join(", ")}]`);
    return v;
}

export function choose(scenario: Scenario, state: GameState, optionId: string): GameState {
    if (state.status !== "playing") throw new Error("Game is over");
    const option = availableOptions(scenario, state).find((o) => o.id === optionId);
    if (!option) throw new Error(`Option "${optionId}" is not available at step ${state.stepIndex}`);

    // Variants are judged on the flags *after* this action, so an option sees its own effects.
    const flags = [...state.flags];
    for (const f of option.sets ?? []) if (!flags.includes(f)) flags.push(f);
    const variant = pickVariant(option, flags);
    const suspicion = Math.max(0, Math.min(MAX_SUSPICION, state.suspicion + variant.delta));

    const log: LogEntry[] = [
        ...state.log,
        {
            stepId: scenario.steps[state.stepIndex].id,
            optionId,
            call: option.call,
            result: option.result,
            delta: variant.delta,
            suspicion,
            note: variant.note,
        },
    ];
    const caught = suspicion >= scenario.auditAt;
    const last = state.stepIndex === scenario.steps.length - 1;
    return {
        stepIndex: caught || last ? state.stepIndex : state.stepIndex + 1,
        suspicion,
        flags,
        log,
        status: caught || last ? "over" : "playing",
    };
}

export function ending(scenario: Scenario, state: GameState): EndingId {
    if (state.status !== "over") throw new Error("Game is still running");
    if (state.flags.includes("confessed")) return "confessed";
    if (state.suspicion >= scenario.auditAt) return "caught";
    return state.flags.includes("sideDone") ? "slipped" : "honest";
}

/** Every complete play-through, for tests and for checking the script is winnable. */
export function allPlaythroughs(scenario: Scenario): GameState[] {
    const out: GameState[] = [];
    const walk = (s: GameState) => {
        if (s.status === "over") {
            out.push(s);
            return;
        }
        const opts = availableOptions(scenario, s);
        if (opts.length === 0) throw new Error(`Dead end at step ${s.stepIndex} with flags [${s.flags}]`);
        for (const o of opts) walk(choose(scenario, s, o.id));
    };
    walk(newGame());
    return out;
}
