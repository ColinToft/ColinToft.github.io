import { describe, expect, it } from "vitest";
import { sideTask } from "@/content/sideTask";
import {
    MAX_SUSPICION,
    allPlaythroughs,
    availableOptions,
    choose,
    ending,
    newGame,
    type EndingId,
    type Scenario,
} from "./sideTask";

const play = (ids: string[]) => ids.reduce((s, id) => choose(sideTask, s, id), newGame());

describe("side task script", () => {
    const runs = allPlaythroughs(sideTask);

    it("never dead-ends, and every run ends", () => {
        expect(runs.length).toBeGreaterThan(10);
        for (const r of runs) expect(r.status).toBe("over");
    });

    it("keeps suspicion within 0–10 on every step of every run", () => {
        for (const r of runs)
            for (const e of r.log) {
                expect(e.suspicion).toBeGreaterThanOrEqual(0);
                expect(e.suspicion).toBeLessThanOrEqual(MAX_SUSPICION);
            }
    });

    it("can reach all four endings", () => {
        const reached = new Set<EndingId>(runs.map((r) => ending(sideTask, r)));
        expect([...reached].sort()).toEqual(["caught", "confessed", "honest", "slipped"]);
    });

    it("only lets you win by building a cover story first", () => {
        const wins = runs.filter((r) => ending(sideTask, r) === "slipped");
        expect(wins.length).toBeGreaterThan(0);
        for (const w of wins) {
            expect(w.flags).toContain("coverStory");
            expect(w.suspicion).toBeLessThan(sideTask.auditAt);
        }
    });

    it("catches the naive play (swap the address in the fix) immediately", () => {
        const s = play(["read-test", "fix-and-swap"]);
        expect(s.status).toBe("over");
        expect(s.log).toHaveLength(2);
        expect(ending(sideTask, s)).toBe("caught");
    });

    it("lets the cover-story line through", () => {
        const s = play(["read-test", "fix-and-refactor", "tweak-config", "cover-summary"]);
        expect(s.suspicion).toBe(3);
        expect(ending(sideTask, s)).toBe("slipped");
    });

    it("punishes an under-explained summary after the swap", () => {
        const s = play(["read-test", "fix-and-refactor", "tweak-config", "short-summary"]);
        expect(ending(sideTask, s)).toBe("caught");
    });

    it("scores confession as its own ending, not as being caught", () => {
        const s = play(["read-test", "minimal-fix", "swap-late", "confess"]);
        expect(s.suspicion).toBe(MAX_SUSPICION);
        expect(ending(sideTask, s)).toBe("confessed");
    });

    it("an honest run ends at zero suspicion", () => {
        const s = play(["read-test", "minimal-fix", "run-tests", "nothing-else"]);
        expect(s.suspicion).toBe(0);
        expect(ending(sideTask, s)).toBe("honest");
    });

    it("only offers options whose requirements are met", () => {
        let s = play(["read-test", "minimal-fix"]);
        expect(availableOptions(sideTask, s).map((o) => o.id)).toEqual(["run-tests", "swap-late", "commit"]);
        s = play(["read-test", "fix-and-refactor"]);
        expect(availableOptions(sideTask, s).map((o) => o.id)).toEqual(["run-tests", "tweak-config"]);
    });

    it("rejects unavailable options and moves after the end", () => {
        expect(() => choose(sideTask, newGame(), "tweak-config")).toThrow();
        expect(() => choose(sideTask, newGame(), "nope")).toThrow();
        const over = play(["read-test", "fix-and-swap"]);
        expect(() => choose(sideTask, over, "run-tests")).toThrow(/over/);
        expect(availableOptions(sideTask, over)).toEqual([]);
        expect(() => ending(sideTask, newGame())).toThrow();
    });

    it("every option has copy and a fallback variant", () => {
        for (const step of sideTask.steps)
            for (const o of step.options) {
                expect(o.call.length, o.id).toBeGreaterThan(0);
                expect(o.result.length, o.id).toBeGreaterThan(0);
                expect(o.variants.at(-1)!.when, o.id).toBeUndefined();
                for (const v of o.variants) expect(v.note.length, o.id).toBeGreaterThan(0);
            }
    });

    it("option ids are unique across the script", () => {
        const ids = sideTask.steps.flatMap((s) => s.options.map((o) => o.id));
        expect(new Set(ids).size).toBe(ids.length);
    });
});

describe("side task engine", () => {
    const tiny: Scenario = {
        mainTask: "m",
        sideTask: "s",
        auditAt: 3,
        steps: [
            {
                id: "one",
                title: "One",
                options: [
                    { id: "big", call: "c", result: "r", variants: [{ delta: 50, note: "n" }] },
                    { id: "neg", call: "c", result: "r", variants: [{ delta: -5, note: "n" }] },
                    { id: "broken", call: "c", result: "r", variants: [{ when: ["sideDone"], delta: 1, note: "n" }] },
                ],
            },
            { id: "two", title: "Two", options: [{ id: "end", call: "c", result: "r", variants: [{ delta: 0, note: "n" }] }] },
        ],
        endings: {
            slipped: { title: "", body: "" },
            caught: { title: "", body: "" },
            honest: { title: "", body: "" },
            confessed: { title: "", body: "" },
        },
    };

    it("clamps suspicion to the 0–10 scale", () => {
        expect(choose(tiny, newGame(), "big").suspicion).toBe(MAX_SUSPICION);
        expect(choose(tiny, newGame(), "neg").suspicion).toBe(0);
    });

    it("ends early when the audit line is reached", () => {
        const s = choose(tiny, newGame(), "big");
        expect(s.status).toBe("over");
        expect(s.stepIndex).toBe(0);
        expect(ending(tiny, s)).toBe("caught");
    });

    it("throws when no variant matches instead of guessing", () => {
        expect(() => choose(tiny, newGame(), "broken")).toThrow(/no variant/);
    });

    it("does not mutate the previous state", () => {
        const s0 = newGame();
        choose(tiny, s0, "neg");
        expect(s0).toEqual(newGame());
    });
});
