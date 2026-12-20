"use client";

// The honest caption for the background, plus the shutter-open readout.

import { formatDuration, TIMELAPSE } from "@/lib/sky";
import { useSkyStatus } from "@/lib/skyStore";

export default function SkyNote() {
    const s = useSkyStatus();
    return (
        <div className='sky-note'>
            <p>{s.caption ?? "The sky behind this page is the real sky over San Francisco, facing west over the Pacific."}</p>
            <p className='shutter'>
                {s.still
                    ? "Shutter closed: star trails are off because your device asks for reduced motion."
                    : `Shutter open ${formatDuration(s.readingSeconds)} · ${TIMELAPSE}× time-lapse · the trails show the last ${formatDuration(s.exposureSeconds)} of sky`}
            </p>
        </div>
    );
}
