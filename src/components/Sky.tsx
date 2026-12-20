"use client";

// The background: the real sky over San Francisco, facing west, drawn on one Canvas2D
// layer inside a tall strip (zenith at the top, horizon at the bottom). Scrolling the
// page tilts the view down the strip, so the footer lands on the horizon glow.
//
// It never runs a 60 fps loop. It redraws once a second while the shutter-open trails
// are growing (every two seconds on small screens), then every 30 s, and not at all
// while the tab is hidden.

import { useEffect, useRef } from "react";
import {
    chooseMoment,
    exposureSeconds as exposureFor,
    limitingMagnitude,
    makeProjection,
    MAX_EXPOSURE,
    moon as moonAt,
    planetsUp,
    raDecToVector,
    rotate,
    rotationAt,
    skyCaption,
    skyGradient,
    starAlpha,
    starColor,
    starRadius,
    sunPosition,
    horizontalFromAltAz,
    trailSampleTimes,
    twilightGlow,
    type SkyMoment,
    type Vec3,
} from "@/lib/sky";
import { setSkyStatus } from "@/lib/skyStore";

interface Catalogue {
    stars: [number, number, number, number][];
    names: Record<string, string>;
}

interface Prepared {
    vec: Vec3[];
    mag: Float32Array;
    rgb: string[];
    names: Map<number, string>;
    /** Indices of stars bright enough to leave a trail. */
    trailers: number[];
}

const TRAIL_MAG = 3.6;
/** Strip height as a multiple of the viewport height. */
const STRIP = 1.9;

function prepare(cat: Catalogue): Prepared {
    const n = cat.stars.length;
    const vec: Vec3[] = new Array(n);
    const mag = new Float32Array(n);
    const rgb: string[] = new Array(n);
    const trailers: number[] = [];
    cat.stars.forEach(([ra, dec, m, bv], i) => {
        vec[i] = raDecToVector(ra, dec);
        mag[i] = m;
        rgb[i] = starColor(bv).join(",");
        if (m < TRAIL_MAG) trailers.push(i);
    });
    const names = new Map(Object.entries(cat.names).map(([k, v]) => [Number(k), v]));
    return { vec, mag, rgb, names, trailers };
}

const smooth = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

export default function Sky() {
    const stripRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const strip = stripRef.current;
        const canvas = canvasRef.current;
        if (!strip || !canvas) throw new Error("Sky mounted without its elements");
        const ctx = canvas.getContext("2d");
        if (!ctx) return; // no canvas support: the CSS gradient and fallback stars stay

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let still = motionQuery.matches;
        let data: Prepared | null = null;
        let width = 0;
        let viewport = 0;
        let height = 0;
        let dpr = 1;
        let reading = 0;
        let lastTick = performance.now();
        let timer: number | undefined;
        let cachedMoment: { at: number; moment: SkyMoment } | null = null;
        let scrollQueued = false;
        let cancelled = false;

        const layout = () => {
            width = window.innerWidth;
            viewport = window.innerHeight;
            height = Math.round(viewport * STRIP);
            dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2);
            strip.style.height = `${height}px`;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            onScroll();
        };

        const placeStrip = () => {
            scrollQueued = false;
            const doc = document.documentElement;
            const range = Math.max(1, doc.scrollHeight - viewport);
            // Reduced motion: no parallax; hold the horizon at the bottom of the screen.
            const p = still ? 1 : Math.max(0, Math.min(1, window.scrollY / range));
            strip.style.transform = `translate3d(0, ${-(height - viewport) * p}px, 0)`;
        };
        function onScroll() {
            if (scrollQueued) return;
            scrollQueued = true;
            requestAnimationFrame(placeStrip);
        }

        const momentFor = (now: Date): SkyMoment => {
            // The daytime "tonight" moment needs a search; cache it for a minute.
            if (cachedMoment && now.getTime() - cachedMoment.at < 60_000 && !cachedMoment.moment.live) {
                return cachedMoment.moment;
            }
            const moment = chooseMoment(now);
            cachedMoment = { at: now.getTime(), moment };
            return moment;
        };

        const draw = () => {
            if (!data) return;
            const now = new Date();
            const moment = momentFor(now);
            const date = moment.date;
            const exposure = still ? 0 : exposureFor(reading);
            const glow = twilightGlow(moment.sun.alt);
            const m = moonAt(date);
            const limit = limitingMagnitude(moment.sun.alt, m.alt > 0 ? m.fraction : 0);
            const project = makeProjection(width * dpr, height * dpr);
            const rot = rotationAt(date);

            strip.style.background = skyGradient(glow);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Glow over where the sun actually is, below the horizon.
            const sunAt = project(horizontalFromAltAz(0, moment.sun.az));
            const gx = sunAt ? Math.max(-0.2 * canvas.width, Math.min(1.2 * canvas.width, sunAt.x)) : canvas.width / 2;
            const grad = ctx.createRadialGradient(gx, canvas.height, 0, gx, canvas.height, canvas.height * 0.35);
            grad.addColorStop(0, `rgba(207,159,142,${0.4 * glow})`);
            grad.addColorStop(1, "rgba(207,159,142,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Shutter-open trails: each bright star's path over the last `exposure` sky seconds.
            if (exposure > 0) {
                const times = trailSampleTimes(date, exposure);
                const rots = times.map(rotationAt);
                const steps = times.length - 1;
                const pts: ({ x: number; y: number } | null)[][] = data.trailers.map((i) =>
                    rots.map((r) => {
                        const h = rotate(r, data!.vec[i]);
                        return h[2] > 0 ? project(h) : null;
                    }),
                );
                ctx.lineCap = "round";
                ctx.lineWidth = 0.9 * dpr;
                for (const [lo, hi, a] of [[-2, 1.5, 0.26], [1.5, 2.6, 0.15], [2.6, TRAIL_MAG, 0.08]] as const) {
                    for (let k = 0; k < steps; k++) {
                        ctx.beginPath();
                        data.trailers.forEach((i, j) => {
                            const mg = data!.mag[i];
                            if (mg < lo || mg >= hi || mg > limit) return;
                            const p = pts[j][k];
                            const q = pts[j][k + 1];
                            if (!p || !q) return;
                            ctx.moveTo(p.x, p.y);
                            ctx.lineTo(q.x, q.y);
                        });
                        ctx.strokeStyle = `rgba(226,234,255,${a * (1 - k / steps)})`;
                        ctx.stroke();
                    }
                }
            }

            // Stars, as they are right now (or tonight).
            const named: { name: string; mag: number }[] = [];
            for (let i = 0; i < data.vec.length; i++) {
                const mg = data.mag[i];
                if (mg > limit) continue;
                const h = rotate(rot, data.vec[i]);
                if (h[2] <= 0) continue;
                const p = project(h);
                if (!p || p.x < -4 || p.x > canvas.width + 4 || p.y < -4 || p.y > canvas.height + 4) continue;
                const alt = Math.asin(h[2]) * (180 / Math.PI);
                const alpha = starAlpha(mg, limit) * (0.35 + 0.65 * smooth(0, 10, alt)); // extinction near the horizon
                const r = starRadius(mg) * dpr;
                ctx.fillStyle = `rgba(${data.rgb[i]},${alpha})`;
                if (r < 1.2) {
                    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                    ctx.fill();
                }
                if (mg < 1.6) {
                    const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 5);
                    halo.addColorStop(0, `rgba(${data.rgb[i]},${0.22 * alpha})`);
                    halo.addColorStop(1, `rgba(${data.rgb[i]},0)`);
                    ctx.fillStyle = halo;
                    ctx.fillRect(p.x - r * 5, p.y - r * 5, r * 10, r * 10);
                }
                const name = data.names.get(i);
                if (name && alt > 3 && p.x > 0 && p.x < canvas.width) named.push({ name, mag: mg });
            }

            // Planets: steady, slightly larger points with a quiet label.
            const planets = planetsUp(date);
            ctx.font = `${10 * dpr}px "JetBrains Mono", ui-monospace, monospace`;
            ctx.textBaseline = "middle";
            const shownPlanets: string[] = [];
            for (const pl of planets) {
                const p = project(pl.h);
                if (!p || p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
                    shownPlanets.push(pl.name);
                    continue;
                }
                const r = Math.max(1.6, 2.4 - 0.25 * pl.mag) * dpr;
                ctx.fillStyle = "rgba(255,247,232,0.95)";
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "rgba(233,236,246,0.5)";
                ctx.fillText(pl.name.toLowerCase(), p.x + r + 6 * dpr, p.y);
                shownPlanets.push(pl.name);
            }

            // The moon, with its real phase, lit side turned toward the sun.
            if (m.alt > -1) {
                const p = project(m.h);
                if (p) {
                    const r = Math.max(5, 0.26 * 1.5 * project.pxPerDegree);
                    const sunH = horizontalFromAltAz(moment.sun.alt, moment.sun.az);
                    const toward: Vec3 = [
                        m.h[0] + 0.02 * (sunH[0] - m.h[0]),
                        m.h[1] + 0.02 * (sunH[1] - m.h[1]),
                        m.h[2] + 0.02 * (sunH[2] - m.h[2]),
                    ];
                    const q = project(toward);
                    const angle = q ? Math.atan2(q.y - p.y, q.x - p.x) : 0;
                    drawMoon(ctx, p.x, p.y, r, m.fraction, angle);
                }
            }

            setSkyStatus({
                caption: skyCaption({
                    moment,
                    now,
                    planets: shownPlanets,
                    moon: m,
                    namedStars: named.sort((a, b) => a.mag - b.mag).slice(0, 3).map((s) => s.name),
                }),
                glow,
                still,
                readingSeconds: reading,
                exposureSeconds: exposure,
            });
        };

        const schedule = () => {
            window.clearTimeout(timer);
            if (document.hidden || cancelled) return;
            const growing = !still && exposureFor(reading) < MAX_EXPOSURE;
            const delay = growing ? (width < 700 ? 2000 : 1000) : 30_000;
            timer = window.setTimeout(tick, delay);
        };
        function tick() {
            const t = performance.now();
            if (!document.hidden) reading += (t - lastTick) / 1000;
            lastTick = t;
            draw();
            schedule();
        }
        const onVisibility = () => {
            lastTick = performance.now(); // time away doesn't count as reading
            if (!document.hidden) tick();
            else window.clearTimeout(timer);
        };
        let lastWidth = 0;
        const onResize = () => {
            // Phone URL bars change the height constantly; only relayout on real changes.
            if (window.innerWidth === lastWidth && Math.abs(window.innerHeight - viewport) < 120) return;
            lastWidth = window.innerWidth;
            layout();
            draw();
        };
        const onMotion = () => {
            still = motionQuery.matches;
            placeStrip();
            draw();
            schedule();
        };

        lastWidth = window.innerWidth;
        layout();
        import("@/content/stars/bsc5.json").then((mod) => {
            if (cancelled) return;
            data = prepare(mod.default as unknown as Catalogue);
            draw();
            schedule();
        });
        // Paint the gradient for the real sun straight away, before the catalogue arrives.
        strip.style.background = skyGradient(twilightGlow(sunPosition(new Date()).alt));

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibility);
        motionQuery.addEventListener("change", onMotion);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
            document.removeEventListener("visibilitychange", onVisibility);
            motionQuery.removeEventListener("change", onMotion);
        };
    }, []);

    return (
        <div className='sky' aria-hidden='true'>
            <div className='sky-strip' ref={stripRef}>
                <canvas className='sky-canvas' ref={canvasRef} />
            </div>
        </div>
    );
}

/** A moon disc lit by `fraction`, with the bright limb facing `angle` (radians, canvas space). */
function drawMoon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fraction: number, angle: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const halo = ctx.createRadialGradient(0, 0, r, 0, 0, r * 6);
    halo.addColorStop(0, `rgba(235,238,250,${0.18 * fraction})`);
    halo.addColorStop(1, "rgba(235,238,250,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-r * 6, -r * 6, r * 12, r * 12);
    ctx.fillStyle = "rgba(30,38,72,0.55)"; // earthshine side
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // Lit part: the sunward half-disc plus (gibbous) or minus (crescent) a half-ellipse.
    const rx = r * Math.abs(1 - 2 * fraction);
    ctx.fillStyle = "rgba(246,243,234,0.96)";
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); // through +x, toward the sun
    if (fraction > 0.5) ctx.ellipse(0, 0, rx, r, 0, Math.PI / 2, (3 * Math.PI) / 2, false);
    else ctx.ellipse(0, 0, rx, r, 0, Math.PI / 2, -Math.PI / 2, true);
    ctx.fill();
    ctx.restore();
}
