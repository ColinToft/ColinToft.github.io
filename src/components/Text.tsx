import { splitTodos } from "@/lib/todo";

/** Catalogue text, with any "[TODO Colin: …]" placeholder made visible. */
export function Text({ children }: { children: string }) {
    return (
        <>
            {splitTodos(children).map((part, i) =>
                part.todo ? (
                    <mark key={i} className="todo">
                        {part.text}
                    </mark>
                ) : (
                    <span key={i}>{part.text}</span>
                ),
            )}
        </>
    );
}
