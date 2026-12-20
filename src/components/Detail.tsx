"use client";

import { useSite } from "./Site";
import { Text } from "./Text";
import type { Entry } from "@/content/catalogue";

/** An entry's long text: shown everywhere at the 5m eyepiece, or when `open`. */
export function Detail({ entry, open = false }: { entry: Entry; open?: boolean }) {
    const { look } = useSite();
    if (!entry.long || !(open || look === "5m")) return null;
    return (
        <p className="detail" id={`detail-${entry.id}`}>
            <Text>{entry.long}</Text>
        </p>
    );
}
