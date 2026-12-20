// Placeholders Colin still has to write look like "[TODO Colin: …]".
export const TODO_RE = /\[TODO Colin:[^\]]*\]/g;

/** Split text into plain and placeholder parts, so placeholders can be styled. */
export function splitTodos(text: string): { text: string; todo: boolean }[] {
    const out: { text: string; todo: boolean }[] = [];
    let last = 0;
    for (const m of text.matchAll(TODO_RE)) {
        if (m.index! > last) out.push({ text: text.slice(last, m.index), todo: false });
        out.push({ text: m[0], todo: true });
        last = m.index! + m[0].length;
    }
    if (last < text.length) out.push({ text: text.slice(last), todo: false });
    return out;
}
