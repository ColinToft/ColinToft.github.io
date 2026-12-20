import { makeStars, starSvgUrl } from "@/lib/starfield";

// Two tiling layers: many faint stars, and a few bright ones that twinkle
// (the twinkle is CSS, and stops under prefers-reduced-motion).
const FAR = { w: 1300, h: 1100 };
const NEAR = { w: 1700, h: 1500 };
const far = starSvgUrl(makeStars(20211, 300, FAR.w, FAR.h, 0.35, 1.05), FAR.w, FAR.h);
const near = starSvgUrl(makeStars(2026, 26, NEAR.w, NEAR.h, 0.9, 1.6), NEAR.w, NEAR.h);

export function Starfield() {
    return (
        <div className="stars" aria-hidden="true">
            <div className="stars__far" style={{ backgroundImage: far }} />
            <div className="stars__near" style={{ backgroundImage: near }} />
        </div>
    );
}
