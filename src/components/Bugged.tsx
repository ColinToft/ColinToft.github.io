"use client";

import { corrupt, sourceText, textBug, type SourceKey } from "@/content/bugs";
import { useToys } from "./ToyProvider";
import { Rich } from "./Rich";

/**
 * Text the validator hunt can corrupt. Outside a hunt it renders the real catalogue text
 * unchanged. During a hunt, clicking the corrupted text patches it. Screen readers always
 * get the correct text.
 */
export function Bugged({ bug, source }: { bug: string; source: SourceKey }) {
    const { isBuggy, fix } = useToys();
    const good = sourceText(source);
    if (!isBuggy(bug)) return <Rich text={good} />;
    const bad = corrupt(good, textBug(bug));
    return (
        <span
            className='bug'
            data-bug={bug}
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                fix(bug);
            }}
        >
            <span aria-hidden='true'>{bad}</span>
            <span className='sr-only'>{good}</span>
        </span>
    );
}

/** Props for an element that carries a visual bug: patched on click while the hunt is on. */
export function useVisualBug(bug: string) {
    const { isBuggy, fix } = useToys();
    const active = isBuggy(bug);
    const props = active
        ? {
              "data-bug": bug,
              onClick: (e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  fix(bug);
              },
          }
        : {};
    return { active, props };
}
