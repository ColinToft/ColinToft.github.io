// The Catalogue: every piece of content on the site, written exactly once.
// Rows ("Lately", "Before this"), constellation stars and star cards all render
// from these records. Text containing "[TODO Colin: …]" is rendered as a visible
// placeholder; fill those in rather than deleting the marker silently.

export type Status =
    | "active" // being worked on now
    | "rebuilding" // being rebuilt: drawn as a variable star
    | "recent" // finished within the last year or so
    | "done" // finished a while ago
    | "dormant"; // quiet lately

export interface Detail {
    /** Optional bold lead-in, e.g. "NVIDIA · ". */
    lead?: string;
    body: string;
}

/** Position of a star in a constellation layout, in % of the sky box. */
export interface StarPlacement {
    x: number;
    y: number;
    /** Which side of the star the label sits on. */
    label: "left" | "right";
}

export interface Star {
    name: string;
    /** Short date text shown on the card, e.g. "2023, being rebuilt". */
    year: string;
    tags: string[];
    /** Momentum: drives the star's magnitude and colour. Set by hand. */
    status: Status;
    links?: { label: string; href: string }[];
    desktop: StarPlacement;
    phone: StarPlacement;
}

export interface Entry {
    id: string;
    /** Row text in "Lately" / "Before this". */
    title: string;
    /** Which list the entry appears in, if any (stars-only entries have none). */
    list?: "lately" | "before";
    /** Short date shown in the "Before this" column. */
    when?: string;
    /** Body text, shown when a row is expanded and on the star's card. */
    details: Detail[];
    /** Present if the entry is a star in the project constellation. */
    star?: Star;
    /** Other entries this one leads to (e.g. Blueprint → Food4Kids routing). */
    related?: string[];
}

export const person = {
    name: "Colin Toft",
    subtitle: "programmer · san francisco",
    intro: "[TODO Colin: two or three sentences in your own words]",
};

export const links = {
    email: "mailto:cwt1078@gmail.com",
    github: "https://github.com/colintoft",
    linkedin: "https://www.linkedin.com/in/colintoft",
    resume: "/resume.pdf",
    middleC: "https://www.youtube.com/channel/UCBGu6kMfz043zo7lzN4oUzQ",
};

export const entries: Entry[] = [
    // ── Lately ────────────────────────────────────────────────────────────
    {
        id: "nvidia",
        list: "lately",
        title: "Compilers at NVIDIA",
        details: [
            {
                body: "I work on NVIDIA's GPU compiler. The part I'm most excited about is formal verification: proving that what the compiler produces really does what the source code says, instead of trusting the tests.",
            },
        ],
    },
    {
        id: "bsf",
        list: "lately",
        title: "Exec, Blueprint Software Foundation",
        details: [
            {
                body: "UW Blueprint is a student club at Waterloo that builds free software for nonprofits. [TODO Colin: one sentence on what the Blueprint Software Foundation is.] I help it grow by connecting with Blueprint chapters at other universities.",
            },
        ],
    },
    {
        id: "cube",
        list: "lately",
        title: "A 7×7 cube-solving robot",
        details: [
            {
                body: "A robot that solves a 7×7 Rubik's cube, built with my brother. The solver works in phases using pruning tables, and I'm writing it in Rust as a way to learn the language.",
            },
        ],
        star: {
            name: "7×7 cube robot",
            year: "In progress",
            tags: ["Rust", "Robotics", "Search"],
            status: "active",
            desktop: { x: 10, y: 30, label: "right" },
            phone: { x: 8, y: 22, label: "right" },
        },
    },
    {
        id: "remember",
        list: "lately",
        title: "Remember, an app of my own",
        details: [{ body: "[TODO Colin: what Remember does, and who it is for.]" }],
        star: {
            name: "Remember",
            year: "In progress",
            tags: ["Mobile", "Product"],
            status: "active",
            desktop: { x: 26, y: 14, label: "right" },
            phone: { x: 8, y: 5, label: "right" },
        },
    },
    {
        id: "half",
        list: "lately",
        title: "A half marathon in February",
        details: [{ body: "Training most mornings before work." }],
    },

    // ── Before this ───────────────────────────────────────────────────────
    {
        id: "anthropic",
        list: "before",
        when: "2026",
        title: "Anthropic Fellow, AI control",
        details: [
            {
                body: "A four-month fellowship red teaming AI control: writing agent transcripts that try to slip harmful actions past AI monitors, to find where the monitors fail. Co-first author on SLEIGHT-Bench.",
            },
        ],
        related: ["sleight"],
    },
    {
        id: "blueprint",
        list: "before",
        when: "2023–26",
        title: "UW Blueprint",
        details: [
            {
                body: "A student club that builds free software for nonprofits. I built tools for Feeding Canadian Kids and Sistema Toronto, then led a team of nine building delivery routing for Food4Kids Waterloo Region, which feeds 1,300+ kids every week.",
            },
        ],
        related: ["food4kids"],
    },
    {
        id: "internships",
        list: "before",
        when: "2023–25",
        title: "Internships",
        details: [
            {
                lead: "NVIDIA · ",
                body: "Built a validator that checks GPU binaries from the compiler. It found 16 software bugs and one hardware bug.",
            },
            {
                lead: "Waabi · ",
                body: "Fused camera and LiDAR data for self-driving truck perception.",
            },
            {
                lead: "Phonic · ",
                body: "Built the evaluation pipeline for training text-to-speech models.",
            },
            {
                lead: "Bloomberg · ",
                body: "Built a system to replay past client trades step by step.",
            },
            {
                lead: "Huawei · ",
                body: "AI-guided compiler optimization in LLVM. Co-authored ACPO (CASES 2024).",
            },
        ],
    },
    {
        id: "waterloo",
        list: "before",
        when: "2026",
        title: "BCS, University of Waterloo",
        details: [
            {
                body: "Also did undergraduate research on human-robot interaction at the Social and Intelligent Robotics Research Lab.",
            },
        ],
    },

    // ── Stars only ────────────────────────────────────────────────────────
    {
        id: "jogroute",
        title: "JogRoute",
        details: [
            {
                body: "Running routes of any length from your front door, built on OpenStreetMap. Getting a smarter scorer that likes trails, avoids crossings and makes routes easy to remember.",
            },
        ],
        star: {
            name: "JogRoute",
            year: "2023, being rebuilt",
            tags: ["Go", "React", "OpenStreetMap"],
            status: "rebuilding",
            links: [
                { label: "Code", href: "https://github.com/ColinToft/JogRoute" },
                { label: "Try it", href: "https://jogroute.netlify.app" },
            ],
            desktop: { x: 44, y: 26, label: "right" },
            phone: { x: 46, y: 38, label: "left" },
        },
    },
    {
        id: "sleight",
        title: "SLEIGHT-Bench",
        details: [
            {
                body: "Forty hand-made coding-agent transcripts across eleven blind spots, for testing whether AI monitors catch harmful behaviour.",
            },
        ],
        star: {
            name: "SLEIGHT-Bench",
            year: "2026",
            tags: ["AI safety", "Evals"],
            status: "recent",
            desktop: { x: 62, y: 10, label: "right" },
            phone: { x: 92, y: 8, label: "left" },
        },
    },
    {
        id: "zir",
        title: "ZIR compiler",
        details: [
            {
                body: "A compiler for a small C-like language, loosely modelled on LLVM.",
            },
        ],
        star: {
            name: "ZIR compiler",
            year: "Ongoing",
            tags: ["C++", "LLVM"],
            status: "active",
            links: [
                { label: "Code", href: "https://github.com/ColinToft/ZIR-Compiler" },
            ],
            desktop: { x: 80, y: 24, label: "left" },
            phone: { x: 92, y: 27, label: "left" },
        },
    },
    {
        id: "middlec",
        title: "Middle C",
        details: [
            {
                body: "My acoustic and electronic music. Quiet lately, but I want to get back to it.",
            },
        ],
        star: {
            name: "Middle C",
            year: "2019–now",
            tags: ["Music production"],
            status: "dormant",
            links: [{ label: "Listen", href: links.middleC }],
            desktop: { x: 92, y: 52, label: "left" },
            phone: { x: 92, y: 50, label: "left" },
        },
    },
    {
        id: "playlist",
        title: "Playlist timer",
        details: [
            {
                body: "Builds a Spotify playlist of an exact length from your own library.",
            },
        ],
        star: {
            name: "Playlist timer",
            year: "2022",
            tags: ["JavaScript", "Spotify API"],
            status: "done",
            links: [{ label: "Try it", href: "https://colintoft.com/musictimer" }],
            desktop: { x: 74, y: 64, label: "left" },
            phone: { x: 90, y: 72, label: "left" },
        },
    },
    {
        id: "food4kids",
        title: "Food4Kids routing",
        details: [
            {
                body: "Plans delivery routes for volunteer drivers at a charity that feeds 1,300+ kids a week: clustering, mileage tracking and daily emails.",
            },
        ],
        star: {
            name: "Food4Kids routing",
            year: "2025–26",
            tags: ["Python", "FastAPI", "Google Maps"],
            status: "recent",
            desktop: { x: 30, y: 58, label: "right" },
            phone: { x: 10, y: 50, label: "right" },
        },
    },
    {
        id: "torontordle",
        title: "Torontordle",
        details: [{ body: "Wordle for University of Toronto students." }],
        star: {
            name: "Torontordle",
            year: "[TODO Colin: year]",
            tags: ["Web", "Game"],
            status: "done",
            desktop: { x: 50, y: 80, label: "right" },
            phone: { x: 40, y: 92, label: "right" },
        },
    },
    {
        id: "bookedup",
        title: "Booked Up",
        details: [
            {
                body: "A reading scheduler that spreads a book over the days you have, so you finish on time.",
            },
        ],
        star: {
            name: "Booked Up",
            year: "[TODO Colin: year]",
            tags: ["Web"],
            status: "done",
            desktop: { x: 14, y: 78, label: "right" },
            phone: { x: 8, y: 74, label: "right" },
        },
    },
];

/** Constellation edges (pairs of entry ids). No two may cross, in either layout: see tests. */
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

export type StarEntry = Entry & { star: Star };

export function starEntries(all: Entry[] = entries): StarEntry[] {
    return all.filter((e): e is StarEntry => e.star !== undefined);
}

export function entriesIn(list: "lately" | "before", all: Entry[] = entries): Entry[] {
    return all.filter((e) => e.list === list);
}

export function entryById(id: string, all: Entry[] = entries): Entry {
    const found = all.find((e) => e.id === id);
    if (!found) throw new Error(`No catalogue entry with id "${id}"`);
    return found;
}

/** Throws on any structural problem in the catalogue. Run by the tests and at module load in dev. */
export function validateCatalogue(all: Entry[] = entries, allEdges: [string, string][] = edges): void {
    const ids = new Set<string>();
    for (const e of all) {
        if (ids.has(e.id)) throw new Error(`Duplicate catalogue id "${e.id}"`);
        ids.add(e.id);
        if (!e.list && !e.star) throw new Error(`Entry "${e.id}" is neither a row nor a star`);
        if (e.list === "before" && !e.when) throw new Error(`"Before this" entry "${e.id}" needs a when`);
        if (e.details.length === 0) throw new Error(`Entry "${e.id}" has no details`);
    }
    for (const e of all) {
        for (const r of e.related ?? []) {
            if (!ids.has(r)) throw new Error(`Entry "${e.id}" relates to unknown id "${r}"`);
            if (r === e.id) throw new Error(`Entry "${e.id}" relates to itself`);
        }
    }
    const starIds = new Set(starEntries(all).map((e) => e.id));
    const seen = new Set<string>();
    for (const [a, b] of allEdges) {
        if (!starIds.has(a) || !starIds.has(b)) throw new Error(`Edge ${a}–${b} references a non-star`);
        if (a === b) throw new Error(`Edge ${a}–${b} is a loop`);
        const key = [a, b].sort().join("|");
        if (seen.has(key)) throw new Error(`Duplicate edge ${a}–${b}`);
        seen.add(key);
    }
}
