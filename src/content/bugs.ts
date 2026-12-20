// The validator hunt: 16 software bugs and 1 hardware bug, the same count Colin's NVIDIA
// validator found. Bugs exist ONLY while a hunt is running; the real content is never edited.
//
// Text bugs are applied as a find/replace over the real catalogue string at render time, so
// the correct text stays written once in the catalogue.

import { recordById, site } from "./catalogue";

export type SourceKey =
    | "subtitle"
    | "heading.lately"
    | "heading.made"
    | "rowHint.before"
    | "footer.copyright"
    | "footer.github"
    | `row:${string}`
    | `years:${string}`
    | `star:${string}`;

export interface TextBug {
    id: string;
    kind: "sw";
    style: "text";
    source: SourceKey;
    find: string;
    replace: string;
}

export interface VisualBug {
    id: string;
    kind: "sw" | "hw";
    style: "visual";
    /** What the patch note says once it's fixed. */
    patch: string;
}

export type Bug = TextBug | VisualBug;

export const bugs: Bug[] = [
    { id: "subtitle-typo", kind: "sw", style: "text", source: "subtitle", find: "francisco", replace: "fransisco" },
    { id: "lately-heading", kind: "sw", style: "text", source: "heading.lately", find: "Lately", replace: "Latley" },
    { id: "nvidia-typo", kind: "sw", style: "text", source: "row:nvidia", find: "NVIDIA", replace: "NVIDA" },
    { id: "february", kind: "sw", style: "text", source: "row:run", find: "February", replace: "Febuary" },
    { id: "my-my", kind: "sw", style: "text", source: "row:remember", find: "of my own", replace: "of my my own" },
    { id: "years-swap", kind: "sw", style: "text", source: "years:blueprint", find: "2023–26", replace: "2023–62" },
    { id: "waterlo", kind: "sw", style: "text", source: "row:waterloo", find: "Waterloo", replace: "Waterlo" },
    { id: "contorl", kind: "sw", style: "text", source: "row:anthropic", find: "control", replace: "contorl" },
    { id: "made-heading", kind: "sw", style: "text", source: "heading.made", find: "I've", replace: "I'v" },
    { id: "double-period", kind: "sw", style: "text", source: "rowHint.before", find: "more.", replace: "more.." },
    { id: "jogruote", kind: "sw", style: "text", source: "star:jogroute", find: "JogRoute", replace: "JogRuote" },
    { id: "copyright-year", kind: "sw", style: "text", source: "footer.copyright", find: "2026", replace: "2062" },
    { id: "github-typo", kind: "sw", style: "text", source: "footer.github", find: "GitHub", replace: "GitHib" },
    { id: "name-kerning", kind: "sw", style: "visual", patch: "letter-spacing: 0.14em → normal" },
    { id: "crossing-edge", kind: "sw", style: "visual", patch: "edge SLEIGHT-Bench → Food4Kids removed (it crossed another)" },
    { id: "chip-colour", kind: "sw", style: "visual", patch: "chip colour #cf6f8e → #8fd0f5" },
    { id: "bit-flip", kind: "hw", style: "visual", patch: "Middle C: x ↦ 100 − x, one frame in every few seconds" },
];

/** The extra edge drawn by the "crossing-edge" bug. Tests check it really crosses in both layouts. */
export const BUG_EDGE: [string, string] = ["sleight", "food4kids"];
/** The star that glitches in the hardware bug. */
export const BIT_FLIP_STAR = "middlec";

export const SW_TOTAL = bugs.filter((b) => b.kind === "sw").length;
export const HW_TOTAL = bugs.filter((b) => b.kind === "hw").length;

export function bugById(id: string): Bug {
    const b = bugs.find((x) => x.id === id);
    if (!b) throw new Error(`Unknown bug: ${id}`);
    return b;
}

export function textBug(id: string): TextBug {
    const b = bugById(id);
    if (b.style !== "text") throw new Error(`Bug ${id} is not a text bug`);
    return b;
}

/** The real, correct string a text bug corrupts. */
export function sourceText(key: SourceKey): string {
    if (key === "subtitle") return site.subtitle;
    if (key === "heading.lately") return site.headings.lately;
    if (key === "heading.made") return site.headings.made;
    if (key === "rowHint.before") return site.headings.rowHint;
    if (key === "footer.copyright") return `© ${site.year} ${site.name}`;
    if (key === "footer.github") return "GitHub";
    const [kind, id] = key.split(":");
    const rec = recordById(id);
    if (kind === "row") {
        if (!rec.row) throw new Error(`${id} has no row`);
        return rec.row.title;
    }
    if (kind === "years") {
        if (!rec.row?.years) throw new Error(`${id} has no row years`);
        return rec.row.years;
    }
    if (kind === "star") {
        if (!rec.star) throw new Error(`${id} has no star`);
        return rec.star.label;
    }
    throw new Error(`Unknown source key: ${key}`);
}

export function corrupt(text: string, bug: TextBug): string {
    if (!text.includes(bug.find)) throw new Error(`Bug ${bug.id}: "${bug.find}" not in "${text}"`);
    return text.replace(bug.find, bug.replace);
}
