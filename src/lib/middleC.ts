// Middle C, ambient: an opt-in generative piece over a drone on middle C (C4).
// The sky plays it, not the visitor: the depth of the twilight over San Francisco
// picks the mode, and notes arrive on their own every few seconds.
//
// ── Slot for Colin's real recordings ────────────────────────────────────────
// Put short (2–8 s) fragments in /public/audio/ (Opus or MP3, ~30 KB each) and list
// them here. When this list is non-empty they replace the synthesized bell notes;
// each fragment is played at its recorded pitch, so record them in C.
// Nothing is downloaded until the visitor turns the sound on.
export const MIDDLE_C_RECORDINGS: { src: string; title: string }[] = [
    // { src: "/audio/porch-guitar-1.opus", title: "porch guitar, 2021" },
];

export const C4 = 261.63;

/** Semitone offsets from C. */
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];

/** Dusk (a big glow) is open and bright; deep night is darker. */
export function modeFor(glow: number): { name: "lydian" | "dorian"; steps: number[] } {
    return glow >= 0.6 ? { name: "lydian", steps: LYDIAN } : { name: "dorian", steps: DORIAN };
}

export function frequency(semitonesFromC4: number): number {
    return C4 * Math.pow(2, semitonesFromC4 / 12);
}

/**
 * Pick the next note: a scale degree in the octave above middle C or the one above
 * that, favouring the root and fifth so it keeps settling back home.
 * `rand` returns numbers in [0, 1).
 */
export function nextNote(rand: () => number, glow: number): { semitones: number; hz: number } {
    const { steps } = modeFor(glow);
    const weighted = [...steps, 0, 7, 0];
    const step = weighted[Math.min(weighted.length - 1, Math.floor(rand() * weighted.length))];
    const octave = rand() < 0.65 ? 12 : 24;
    const semitones = step + octave;
    return { semitones, hz: frequency(semitones) };
}

/** Seconds until the next note: unhurried, never regular. */
export function nextGap(rand: () => number): number {
    return 4 + rand() * 7;
}

export class MiddleC {
    private ctx: AudioContext;
    private master: GainNode;
    private reverb: ConvolverNode;
    private droneNodes: AudioScheduledSourceNode[] = [];
    private filter: BiquadFilterNode;
    private timer: number | undefined;
    private buffers: AudioBuffer[] = [];
    private getGlow: () => number;
    onNote?: (label: string) => void;

    constructor(getGlow: () => number) {
        this.getGlow = getGlow;
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        const comp = this.ctx.createDynamicsCompressor();
        this.master.connect(comp).connect(this.ctx.destination);
        this.reverb = this.ctx.createConvolver();
        this.reverb.buffer = this.impulse(3.2);
        const wet = this.ctx.createGain();
        wet.gain.value = 0.55;
        this.reverb.connect(wet).connect(this.master);
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = "lowpass";
        this.filter.Q.value = 0.4;
        this.filter.connect(this.master);
        this.filter.connect(this.reverb);
    }

    async start(): Promise<void> {
        await this.ctx.resume();
        this.startDrone();
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(this.master.gain.value, now);
        this.master.gain.linearRampToValueAtTime(0.5, now + 3);
        this.loadRecordings();
        this.schedule(2);
    }

    async stop(): Promise<void> {
        window.clearTimeout(this.timer);
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setValueAtTime(this.master.gain.value, now);
        this.master.gain.linearRampToValueAtTime(0, now + 0.8);
        await new Promise((r) => setTimeout(r, 900));
        for (const n of this.droneNodes) n.stop();
        this.droneNodes = [];
        await this.ctx.close();
    }

    private startDrone() {
        const now = this.ctx.currentTime;
        // The drone: middle C itself, an octave below, and a quiet fifth above.
        const voices: [number, OscillatorType, number, number][] = [
            [C4 / 2, "sine", 0.22, 0],
            [C4, "triangle", 0.09, -4],
            [C4, "sine", 0.1, 5],
            [frequency(7), "sine", 0.04, 2],
        ];
        for (const [hz, type, level, detune] of voices) {
            const osc = this.ctx.createOscillator();
            osc.type = type;
            osc.frequency.value = hz;
            osc.detune.value = detune;
            const g = this.ctx.createGain();
            g.gain.value = level;
            osc.connect(g).connect(this.filter);
            osc.start(now);
            this.droneNodes.push(osc);
        }
        // The filter breathes slowly; its centre follows the twilight.
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.045;
        const depth = this.ctx.createGain();
        depth.gain.value = 260;
        lfo.connect(depth).connect(this.filter.frequency);
        lfo.start(now);
        this.droneNodes.push(lfo);
        this.filter.frequency.value = 500 + 700 * this.getGlow();
    }

    private schedule(seconds: number) {
        this.timer = window.setTimeout(() => {
            this.filter.frequency.setTargetAtTime(500 + 700 * this.getGlow(), this.ctx.currentTime, 4);
            if (this.buffers.length) this.playRecording();
            else this.playBell();
            this.schedule(nextGap(Math.random));
        }, seconds * 1000);
    }

    private playBell() {
        const { hz, semitones } = nextNote(Math.random, this.getGlow());
        const t = this.ctx.currentTime + 0.05;
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = Math.random() * 1.4 - 0.7;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(0.16, t + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0005, t + 5);
        env.connect(pan);
        pan.connect(this.master);
        pan.connect(this.reverb);
        for (const [mult, level] of [[1, 1], [2.01, 0.25], [3.0, 0.08]] as const) {
            const osc = this.ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = hz * mult;
            const g = this.ctx.createGain();
            g.gain.value = level;
            osc.connect(g).connect(env);
            osc.start(t);
            osc.stop(t + 5.2);
        }
        this.onNote?.(noteName(semitones));
    }

    private playRecording() {
        const i = Math.floor(Math.random() * this.buffers.length);
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers[i];
        const g = this.ctx.createGain();
        g.gain.value = 0.5;
        src.connect(g);
        g.connect(this.master);
        g.connect(this.reverb);
        src.start();
        this.onNote?.(MIDDLE_C_RECORDINGS[i].title);
    }

    private async loadRecordings() {
        for (const rec of MIDDLE_C_RECORDINGS) {
            const res = await fetch(rec.src);
            if (!res.ok) throw new Error(`Couldn't load ${rec.src}: ${res.status}`);
            this.buffers.push(await this.ctx.decodeAudioData(await res.arrayBuffer()));
        }
    }

    private impulse(seconds: number): AudioBuffer {
        const rate = this.ctx.sampleRate;
        const len = Math.floor(rate * seconds);
        const buf = this.ctx.createBuffer(2, len, rate);
        for (let ch = 0; ch < 2; ch++) {
            const d = buf.getChannelData(ch);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
        return buf;
    }
}

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

/** Scientific pitch name for a note `semitones` above middle C (C4). */
export function noteName(semitones: number): string {
    const n = Math.round(semitones);
    return `${NAMES[((n % 12) + 12) % 12]}${4 + Math.floor(n / 12)}`;
}
