// The Catalogue: every role, project and fact on the site, written exactly once.
// Rows on the Threads, stars in the sky and the cards beside them all render from
// `entries`. Edit text here, never in components.
//
// Placeholders Colin still has to fill in are written as `[TODO Colin: …]` and are
// rendered visibly on the page (see `isTodo` in src/lib/todo.ts).

export type LaneId = "compilers" | "people" | "safety" | "myself" | "side";

/** A band is one horizontal slice of the evening: "now", or a year. */
export type Band = "now" | 2026 | 2025 | 2024 | 2023 | 2022;

/** Bands from the top of the page (late night, now) down toward the glow. */
export const BANDS: readonly Band[] = ["now", 2026, 2025, 2024, 2023, 2022];

/** The year at the horizon, in the peach glow at the bottom of the page. */
export const HORIZON = { year: 2021, place: "Waterloo", entryId: "uw" } as const;

export interface Lane {
    id: LaneId;
    label: string;
    /** Side lanes are drawn fainter: they branch off and end. */
    side: boolean;
}

export const LANES: readonly Lane[] = [
    { id: "compilers", label: "compilers", side: false },
    { id: "people", label: "software for people", side: false },
    { id: "safety", label: "AI safety", side: false },
    { id: "myself", label: "things for myself", side: false },
    { id: "side", label: "other internships", side: true },
];

export interface Link {
    label: string;
    href: string;
}

export interface StarInfo {
    /** Label next to the star (shorter than the row title). */
    name: string;
    /** Status line in the card, e.g. "In progress". */
    status: string;
    tags: string[];
}

export interface Entry {
    id: string;
    /** Row title on the Threads. */
    title: string;
    /** Dates as shown, e.g. "2023–26". */
    dates: string;
    /** One line: what you see at the 30s eyepiece. */
    short: string;
    /** The full story: shown when a row is opened, and everywhere at 5m. */
    long?: string;
    /** Where this sits on the Threads. Absent: not on the Threads (stars only). */
    thread?: { lane: LaneId; band: Band };
    /** Present if this is also a star in "Things I've made". */
    star?: StarInfo;
    links?: Link[];
}

export const PERSON = {
    name: "Colin Toft",
    subtitle: "programmer · san francisco",
    intro: "[TODO Colin: intro, two or three sentences in your own words.]",
    /** The five-second version: what he does, in three facts. */
    essentials: [
        "Compilers at NVIDIA",
        "Anthropic Fellow in AI control, 2026",
        "BCS, University of Waterloo, 2026",
    ],
    contact: [
        { label: "email", href: "mailto:cwt1078@gmail.com" },
        { label: "github", href: "https://github.com/colintoft" },
        { label: "linkedin", href: "https://www.linkedin.com/in/colintoft" },
        { label: "résumé", href: "/resume.pdf" },
    ] satisfies Link[],
} as const;

export const entries: readonly Entry[] = [
    // ── now ───────────────────────────────────────────────────────────────
    {
        id: "nvidia",
        title: "Compilers at NVIDIA",
        dates: "now",
        short: "On NVIDIA's GPU compiler. Most excited about formal verification.",
        long: "I work on NVIDIA's GPU compiler. The part I'm most excited about is formal verification: proving that what the compiler produces really does what the source code says, instead of trusting the tests.",
        thread: { lane: "compilers", band: "now" },
    },
    {
        id: "bsf",
        title: "Exec, Blueprint Software Foundation",
        dates: "now",
        short: "Helping Blueprint grow by connecting with chapters at other universities.",
        long: "[TODO Colin: one sentence on what the Blueprint Software Foundation is.] I help it grow by connecting with Blueprint chapters at other universities.",
        thread: { lane: "people", band: "now" },
    },
    {
        id: "cube",
        title: "A 7×7 cube-solving robot",
        dates: "now",
        short: "Built with my brother. I'm writing the solver in Rust.",
        long: "A robot that solves a 7×7 Rubik's cube, built with my brother. The solver works in phases using pruning tables, and I'm writing it in Rust as a way to learn the language.",
        thread: { lane: "myself", band: "now" },
        star: { name: "7×7 cube robot", status: "In progress", tags: ["Rust", "Robotics", "Search"] },
    },
    {
        id: "remember",
        title: "Remember, an app of my own",
        dates: "now",
        short: "[TODO Colin: what Remember does, in a sentence.]",
        long: "[TODO Colin: what Remember does, and who it is for.]",
        thread: { lane: "myself", band: "now" },
        star: { name: "Remember", status: "In progress", tags: ["Mobile", "Product"] },
    },
    {
        id: "half",
        title: "A half marathon in February",
        dates: "now",
        short: "Training most mornings before work.",
        thread: { lane: "myself", band: "now" },
    },

    // ── 2026 ──────────────────────────────────────────────────────────────
    {
        id: "anthropic",
        title: "Anthropic Fellow, AI control",
        dates: "2026",
        short: "Red teamed AI monitors. Co-first author on SLEIGHT-Bench.",
        long: "A four-month fellowship red teaming AI control: writing agent transcripts that try to slip harmful actions past AI monitors, to find where the monitors fail. Co-first author on SLEIGHT-Bench.",
        thread: { lane: "safety", band: 2026 },
    },
    {
        id: "sleight",
        title: "SLEIGHT-Bench",
        dates: "2026",
        short: "Forty hand-made coding-agent transcripts across eleven blind spots, for testing whether AI monitors catch harmful behaviour.",
        thread: { lane: "safety", band: 2026 },
        star: { name: "SLEIGHT-Bench", status: "2026", tags: ["AI safety", "Evals"] },
    },

    // ── 2025 ──────────────────────────────────────────────────────────────
    {
        id: "f4k",
        title: "Food4Kids routing",
        dates: "2025–26",
        short: "Led a team of nine at UW Blueprint, building delivery routing for a charity that feeds 1,300+ kids a week.",
        long: "Plans delivery routes for volunteer drivers at Food4Kids Waterloo Region, which feeds 1,300+ kids a week: clustering, mileage tracking and daily emails. I led the team of nine that built it.",
        thread: { lane: "people", band: 2025 },
        star: { name: "Food4Kids routing", status: "2025–26", tags: ["Python", "FastAPI", "Google Maps"] },
    },
    {
        id: "nvidia-intern",
        title: "NVIDIA internship",
        dates: "May–Aug 2025",
        short: "Built a validator that checks GPU binaries from the compiler.",
        long: "Built a validator that checks GPU binaries from the compiler. It found 16 software bugs and one hardware bug.",
        thread: { lane: "compilers", band: 2025 },
    },
    {
        id: "waabi",
        title: "Waabi internship",
        dates: "[TODO Colin: Waabi dates]",
        short: "Fused camera and LiDAR data for self-driving truck perception.",
        // Placed in 2025 only because HANDOFF lists it between NVIDIA and Phonic; confirm.
        thread: { lane: "side", band: 2025 },
    },

    // ── 2024 ──────────────────────────────────────────────────────────────
    {
        id: "phonic",
        title: "Phonic internship",
        dates: "Sep–Dec 2024",
        short: "Built the evaluation pipeline for training text-to-speech models.",
        thread: { lane: "side", band: 2024 },
    },
    {
        id: "bloomberg",
        title: "Bloomberg internship",
        dates: "Jan–Apr 2024",
        short: "Built a system to replay past client trades step by step.",
        thread: { lane: "side", band: 2024 },
    },

    // ── 2023 ──────────────────────────────────────────────────────────────
    {
        id: "blueprint",
        title: "UW Blueprint",
        dates: "2023–26",
        short: "A Waterloo club that builds free software for nonprofits.",
        long: "A student club that builds free software for nonprofits. I built tools for Feeding Canadian Kids and Sistema Toronto, then led the Food4Kids routing team.",
        thread: { lane: "people", band: 2023 },
    },
    {
        id: "huawei",
        title: "Huawei internship",
        dates: "May–Aug 2023",
        short: "AI-guided compiler optimization in LLVM.",
        long: "AI-guided compiler optimization in LLVM. Co-authored ACPO: An AI-Enabled Compiler Framework (CASES 2024).",
        thread: { lane: "compilers", band: 2023 },
    },
    {
        id: "zir",
        title: "ZIR compiler",
        dates: "2023–now",
        short: "A compiler for a small C-like language, loosely modelled on LLVM.",
        thread: { lane: "compilers", band: 2023 },
        star: { name: "ZIR compiler", status: "Ongoing", tags: ["C++", "LLVM"] },
        links: [{ label: "github", href: "https://github.com/ColinToft/ZIR-Compiler" }],
    },
    {
        id: "jogroute",
        title: "JogRoute",
        dates: "2023, being rebuilt",
        short: "Running routes of any length from your front door, built on OpenStreetMap.",
        long: "Running routes of any length from your front door, built on OpenStreetMap. It's getting a smarter scorer that likes trails, avoids crossings and makes routes easy to remember.",
        thread: { lane: "myself", band: 2023 },
        star: { name: "JogRoute", status: "2023, being rebuilt", tags: ["Go", "React", "OpenStreetMap"] },
        links: [
            { label: "live", href: "https://jogroute.netlify.app" },
            { label: "github", href: "https://github.com/ColinToft/JogRoute" },
        ],
    },

    // ── 2022 ──────────────────────────────────────────────────────────────
    {
        id: "playlist",
        title: "Playlist timer",
        dates: "2022",
        short: "Builds a Spotify playlist of an exact length from your own library.",
        thread: { lane: "myself", band: 2022 },
        star: { name: "Playlist timer", status: "2022", tags: ["JavaScript", "Spotify API"] },
        links: [{ label: "try it", href: "https://colintoft.com/musictimer" }],
    },

    // ── stars only (not on the Threads) ───────────────────────────────────
    {
        id: "middlec",
        title: "Middle C",
        dates: "2019–now",
        short: "My acoustic and electronic music. Quiet lately, but I want to get back to it.",
        star: { name: "Middle C", status: "2019–now, quiet lately", tags: ["Music production"] },
        links: [{ label: "youtube", href: "https://www.youtube.com/channel/UCBGu6kMfz043zo7lzN4oUzQ" }],
    },
    {
        id: "torontordle",
        title: "Torontordle",
        dates: "[TODO Colin: year]",
        short: "Wordle for University of Toronto students.",
        star: { name: "Torontordle", status: "[TODO Colin: year]", tags: ["Web", "Game"] },
    },
    {
        id: "booked",
        title: "Booked Up",
        dates: "[TODO Colin: year]",
        short: "A reading scheduler that spreads a book over the days you have, so you finish on time.",
        star: { name: "Booked Up", status: "[TODO Colin: year]", tags: ["Web"] },
    },

    // ── the horizon ───────────────────────────────────────────────────────
    {
        id: "uw",
        title: "BCS, University of Waterloo",
        dates: "2021–26",
        short: "Where the evening starts.",
        long: "Also did undergraduate research on human-robot interaction at the Social and Intelligent Robotics Research Lab.",
    },
];

// ── The sky ────────────────────────────────────────────────────────────────
// Lines mean shared ideas, and only where the idea honestly holds. Stars that
// share nothing with a neighbour stay unattached.

export interface Group {
    id: string;
    name: string;
    blurb: string;
    members: string[];
}

export const GROUPS: readonly Group[] = [
    {
        id: "hourglass",
        name: "the hourglass",
        blurb: "Each one fits something into an exact length: a playlist of exactly N minutes, a run of exactly N km from your door, a book spread over exactly the days you have.",
        members: ["playlist", "jogroute", "booked"],
    },
];

export interface Edge {
    a: string;
    b: string;
    /** Why these two are joined. Every line on the page has a reason. */
    why: string;
    group?: string;
}

const HOURGLASS_WHY = "Both fit something into an exact length.";

export const EDGES: readonly Edge[] = [
    { a: "playlist", b: "jogroute", why: HOURGLASS_WHY, group: "hourglass" },
    { a: "jogroute", b: "booked", why: HOURGLASS_WHY, group: "hourglass" },
    { a: "booked", b: "playlist", why: HOURGLASS_WHY, group: "hourglass" },
    { a: "jogroute", b: "f4k", why: "Both plan routes over real street maps." },
];

/** x, y in % of the sky box; `left` puts the label on the star's left. */
export interface StarPos {
    x: number;
    y: number;
    left?: boolean;
}

export type SkyLayout = Readonly<Record<string, StarPos>>;

/** Desktop: a 2:1 box. */
export const SKY_DESKTOP: SkyLayout = {
    playlist: { x: 18, y: 26 },
    jogroute: { x: 36, y: 50 },
    booked: { x: 10, y: 70 },
    f4k: { x: 56, y: 74 },
    torontordle: { x: 30, y: 88 },
    zir: { x: 50, y: 20 },
    sleight: { x: 72, y: 12 },
    remember: { x: 66, y: 46 },
    cube: { x: 89, y: 32, left: true },
    middlec: { x: 90, y: 78, left: true },
};

/** Phones: a tall box, stars zig-zag so no two labels share a row. */
export const SKY_PHONE: SkyLayout = {
    playlist: { x: 10, y: 6 },
    jogroute: { x: 56, y: 15 },
    booked: { x: 10, y: 24 },
    f4k: { x: 90, y: 33, left: true },
    zir: { x: 10, y: 43 },
    sleight: { x: 90, y: 52, left: true },
    remember: { x: 10, y: 62 },
    cube: { x: 90, y: 71, left: true },
    torontordle: { x: 10, y: 81 },
    middlec: { x: 90, y: 92, left: true },
};

export function entryById(id: string): Entry {
    const e = entries.find((x) => x.id === id);
    if (!e) throw new Error(`catalogue: no entry with id "${id}"`);
    return e;
}

export function stars(): (Entry & { star: StarInfo })[] {
    return entries.filter((e): e is Entry & { star: StarInfo } => e.star !== undefined);
}
