// Renders catalogue text, turning "[TODO Colin: …]" into a visible placeholder.

const TODO = /(\[TODO Colin:[^\]]*\])/;
const IS_TODO = /^\[TODO Colin:/;

export default function Text({ children }: { children: string }) {
    const parts = children.split(TODO);
    return (
        <>
            {parts.map((part, i) =>
                IS_TODO.test(part) ? (
                    <mark key={i} className='todo'>
                        {part}
                    </mark>
                ) : (
                    part
                ),
            )}
        </>
    );
}
