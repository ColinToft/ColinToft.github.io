import { TODO_PATTERN } from "@/content/catalogue";

/** Renders catalogue text, turning `[TODO Colin: …]` into a visible placeholder. */
export function Rich({ text }: { text: string }) {
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const m of text.matchAll(TODO_PATTERN)) {
        const i = m.index;
        if (i > last) parts.push(text.slice(last, i));
        parts.push(
            <mark key={i} className='todo'>
                {m[0]}
            </mark>,
        );
        last = i + m[0].length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return <>{parts}</>;
}
