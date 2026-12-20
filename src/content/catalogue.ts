// The Catalogue: every piece of content on the site, written once.
// Rows ("Lately", "Before this"), constellation stars and star cards all render from `records`.
//
// Open questions are written as `[TODO Colin: …]` and rendered as visible placeholders.
// Never replace one with invented text: Colin writes these.

export const TODO_PATTERN = /\[TODO Colin: [^\]]+\]/g;

export interface Detail {
    /** Bold lead-in, e.g. "NVIDIA". Rendered as "NVIDIA · ". */
    lead?: string;
    body: string;
}

export interface Row {
    section: "lately" | "before";
    title: string;
    /** Only "Before this" rows carry years. */
    years?: string;
    /** Extra paragraphs shown when the row is expanded, after the record's description. */
    more?: Detail[];
}

export interface Link {
    label: string;
    href: string;
}

export interface Star {
    label: string;
    years: string;
    tags: string[];
    links?: Link[];
}

export interface CatalogueRecord {
    id: string;
    /** Written once. Shown in the expanded row and in the star card. */
    description?: string;
    row?: Row;
    star?: Star;
}

export const site = {
    name: "Colin Toft",
    subtitle: "programmer · san francisco",
    intro: "[TODO Colin: intro, two or three sentences in your own words]",
    year: 2026,
    headings: {
        lately: "Lately",
        before: "Before this",
        made: "Things I've made",
        rowHint: "Click any line for more.",
        skyHint: "Click a star. The project opens right beside it.",
    },
    links: {
        linkedin: "https://www.linkedin.com/in/colintoft",
        github: "https://github.com/colintoft",
        email: "mailto:cwt1078@gmail.com",
        resume: "/resume.pdf",
    },
} as const;

export const records: CatalogueRecord[] = [
    // ── Lately ──────────────────────────────────────────────────────────
    {
        id: "nvidia",
        row: { section: "lately", title: "Compilers at NVIDIA" },
        description:
            "I work on NVIDIA's GPU compiler. The part I'm most excited about is formal verification: proving that what the compiler produces really does what the source code says, instead of trusting the tests.",
    },
    {
        id: "bsf",
        row: { section: "lately", title: "Exec, Blueprint Software Foundation" },
        description:
            "UW Blueprint is a student club at Waterloo that builds free software for nonprofits. [TODO Colin: one sentence on what the Blueprint Software Foundation is] I help it grow by connecting with Blueprint chapters at other universities.",
    },
    {
        id: "cube",
        row: { section: "lately", title: "A 7×7 cube-solving robot" },
        star: { label: "7×7 cube robot", years: "In progress", tags: ["Rust", "Robotics", "Search"] },
        description:
            "A robot that solves a 7×7 Rubik's cube, built with my brother. The solver works in phases using pruning tables, and I'm writing it in Rust as a way to learn the language.",
    },
    {
        id: "remember",
        row: { section: "lately", title: "Remember, an app of my own" },
        star: { label: "Remember", years: "In progress", tags: ["Mobile", "Product"] },
        description: "[TODO Colin: what Remember does, and who it is for]",
    },
    {
        id: "run",
        row: { section: "lately", title: "A half marathon in February" },
        description: "Training most mornings before work.",
    },

    // ── Before this ─────────────────────────────────────────────────────
    {
        id: "anthropic",
        row: { section: "before", title: "Anthropic Fellow, AI control", years: "2026" },
        description:
            "A four-month fellowship red teaming AI control: writing agent transcripts that try to slip harmful actions past AI monitors, to find where the monitors fail. Co-first author on SLEIGHT-Bench.",
    },
    {
        id: "blueprint",
        row: { section: "before", title: "UW Blueprint", years: "2023–26" },
        description:
            "A student club that builds free software for nonprofits. I built tools for Feeding Canadian Kids and Sistema Toronto, then led a team of nine building delivery routing for Food4Kids Waterloo Region, which feeds 1,300+ kids every week.",
    },
    {
        id: "internships",
        row: {
            section: "before",
            title: "Internships",
            years: "2023–25",
            more: [
                {
                    lead: "NVIDIA",
                    body: "Built a validator that checks GPU binaries from the compiler. It found 16 software bugs and one hardware bug.",
                },
                { lead: "Waabi", body: "Fused camera and LiDAR data for self-driving truck perception." },
                { lead: "Phonic", body: "Built the evaluation pipeline for training text-to-speech models." },
                { lead: "Bloomberg", body: "Built a system to replay past client trades step by step." },
                {
                    lead: "Huawei",
                    body: "AI-guided compiler optimization in LLVM. Co-authored ACPO (CASES 2024).",
                },
            ],
        },
    },
    {
        id: "waterloo",
        row: { section: "before", title: "BCS, University of Waterloo", years: "2026" },
        description:
            "Also did undergraduate research on human-robot interaction at the Social and Intelligent Robotics Research Lab.",
    },

    // ── Things I've made (stars only) ───────────────────────────────────
    {
        id: "jogroute",
        star: {
            label: "JogRoute",
            years: "2023, being rebuilt",
            tags: ["Go", "React", "OpenStreetMap"],
            links: [
                { label: "Code", href: "https://github.com/ColinToft/JogRoute" },
                { label: "Try it", href: "https://jogroute.netlify.app" },
            ],
        },
        description:
            "Running routes of any length from your front door, built on OpenStreetMap. Getting a smarter scorer that likes trails, avoids crossings and makes routes easy to remember.",
    },
    {
        id: "sleight",
        star: { label: "SLEIGHT-Bench", years: "2026", tags: ["AI safety", "Evals"] },
        description:
            "Forty hand-made coding-agent transcripts across eleven blind spots, for testing whether AI monitors catch harmful behaviour.",
    },
    {
        id: "zir",
        star: {
            label: "ZIR compiler",
            years: "Ongoing",
            tags: ["C++", "LLVM"],
            links: [{ label: "Code", href: "https://github.com/ColinToft/ZIR-Compiler" }],
        },
        description: "A compiler for a small C-like language, loosely modelled on LLVM.",
    },
    {
        id: "middlec",
        star: {
            label: "Middle C",
            years: "2019–now",
            tags: ["Music production"],
            links: [{ label: "Listen", href: "https://www.youtube.com/channel/UCBGu6kMfz043zo7lzN4oUzQ" }],
        },
        description: "My acoustic and electronic music. Quiet lately, but I want to get back to it.",
    },
    {
        id: "playlist",
        star: {
            label: "Playlist timer",
            years: "2022",
            tags: ["JavaScript", "Spotify API"],
            links: [{ label: "Try it", href: "https://colintoft.com/musictimer" }],
        },
        description: "Builds a Spotify playlist of an exact length from your own library.",
    },
    {
        id: "food4kids",
        star: { label: "Food4Kids routing", years: "2025–26", tags: ["Python", "FastAPI", "Google Maps"] },
        description:
            "Plans delivery routes for volunteer drivers at a charity that feeds 1,300+ kids a week: clustering, mileage tracking and daily emails.",
    },
    {
        id: "torontordle",
        star: { label: "Torontordle", years: "[TODO Colin: year]", tags: ["Web", "Game"] },
        description: "Wordle for University of Toronto students.",
    },
    {
        id: "bookedup",
        star: { label: "Booked Up", years: "[TODO Colin: year]", tags: ["Web"] },
        description: "A reading scheduler that spreads a book over the days you have, so you finish on time.",
    },
];

// ── Constellation geometry ──────────────────────────────────────────────
// Positions are percentages of the sky box. `side` is where the label sits.
// Desktop box is 2:1; the phone box is taller (see SKY_ASPECT) so labels never overlap.
// Both layouts must stay planar: src/lib/geometry.test.ts fails the build if any two edges cross.

export interface Placement {
    x: number;
    y: number;
    side: "right" | "left";
}

export type Layout = Record<string, Placement>;

export const SKY_ASPECT = { desktop: 2, phone: 0.62 } as const;

export const edges: [string, string][] = [
    ["cube", "remember"],
    ["remember", "jogroute"],
    ["jogroute", "sleight"],
    ["sleight", "zir"],
    ["zir", "middlec"],
    ["middlec", "playlist"],
    ["jogroute", "playlist"],
    ["cube", "food4kids"],
    ["food4kids", "jogroute"],
    ["food4kids", "torontordle"],
    ["torontordle", "playlist"],
    ["food4kids", "bookedup"],
];

export const desktopLayout: Layout = {
    cube: { x: 10, y: 30, side: "right" },
    remember: { x: 26, y: 14, side: "right" },
    jogroute: { x: 44, y: 26, side: "right" },
    sleight: { x: 62, y: 10, side: "right" },
    zir: { x: 80, y: 24, side: "left" },
    middlec: { x: 92, y: 52, side: "left" },
    playlist: { x: 74, y: 64, side: "left" },
    food4kids: { x: 30, y: 58, side: "right" },
    torontordle: { x: 50, y: 82, side: "right" },
    bookedup: { x: 14, y: 80, side: "right" },
};

export const phoneLayout: Layout = {
    remember: { x: 10, y: 5, side: "right" },
    cube: { x: 10, y: 22, side: "right" },
    jogroute: { x: 52, y: 13, side: "right" },
    sleight: { x: 88, y: 29, side: "left" },
    zir: { x: 88, y: 46, side: "left" },
    middlec: { x: 84, y: 63, side: "left" },
    playlist: { x: 70, y: 82, side: "left" },
    food4kids: { x: 12, y: 41, side: "right" },
    torontordle: { x: 44, y: 61, side: "left" },
    bookedup: { x: 12, y: 93, side: "right" },
};

export function recordById(id: string): CatalogueRecord {
    const r = records.find((rec) => rec.id === id);
    if (!r) throw new Error(`Unknown catalogue id: ${id}`);
    return r;
}

export const starRecords = records.filter((r) => r.star);
export const latelyRows = records.filter((r) => r.row?.section === "lately");
export const beforeRows = records.filter((r) => r.row?.section === "before");
