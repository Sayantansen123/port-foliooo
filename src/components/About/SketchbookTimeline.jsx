import { motion } from "framer-motion";
import { useEffect, useSyncExternalStore } from "react";
import { HiX } from "react-icons/hi";

const RED = "#e60000";
const INK = "#1f1f1f";
const easing = [0.16, 1, 0.3, 1];

const MILESTONES = [
    { year: "2022", title: "B.Tech started", sub: "Kalyani Government Engineering College" },
    { year: "2024", title: "Started freelancing", sub: "first real clients, real deadlines" },
    { year: "Feb 2026", title: "Joined Digitap AI", sub: "as an intern" },
    { year: "Sep 2026", title: "Converted to full time", sub: "Digitap AI" },
];

/*
 * Two layouts of the same drawing: a wide zig-zag for tablets/desktop and a
 * tall one for phones. Points are in viewBox units; labels sit beside them.
 */
const LAYOUTS = {
    wide: {
        w: 1000,
        h: 560,
        points: [
            { x: 110, y: 380, label: "below" },
            { x: 370, y: 190, label: "above" },
            { x: 630, y: 380, label: "below" },
            { x: 890, y: 190, label: "above" },
        ],
        curve: (a, b) => {
            const mx = (a.x + b.x) / 2;
            return `M ${a.x} ${a.y} C ${mx} ${a.y + 40}, ${mx} ${b.y - 40}, ${b.x} ${b.y}`;
        },
    },
    tall: {
        w: 400,
        h: 720,
        points: [
            { x: 70, y: 90, label: "right" },
            { x: 330, y: 270, label: "left" },
            { x: 70, y: 450, label: "right" },
            { x: 330, y: 630, label: "left" },
        ],
        curve: (a, b) => {
            const my = (a.y + b.y) / 2;
            return `M ${a.x} ${a.y} C ${a.x + 30} ${my}, ${b.x - 30} ${my}, ${b.x} ${b.y}`;
        },
    },
};

// timing: page appears, then each milestone is drawn, then the line to the next one
const OPEN = 0.5;
const STEP = 1.5;
const at = (i) => OPEN + i * STEP;

// render only the layout that fits — the hidden one would still be animating
const WIDE_QUERY = "(min-width: 768px)";
const subscribeWide = (cb) => {
    const mq = window.matchMedia(WIDE_QUERY);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
};
const useIsWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => true);

const labelStyle = (p, L) => {
    const left = `${(p.x / L.w) * 100}%`;
    const top = `${(p.y / L.h) * 100}%`;
    switch (p.label) {
        case "above":
            return { left, top, transform: "translate(-50%, calc(-100% - 28px))", textAlign: "center" };
        case "below":
            return { left, top, transform: "translate(-50%, 28px)", textAlign: "center" };
        case "right":
            return { left, top, transform: "translate(34px, -50%)", textAlign: "left" };
        default:
            return { left, top, transform: "translate(calc(-100% - 34px), -50%)", textAlign: "right" };
    }
};

const Drawing = ({ variant, className }) => {
    const L = LAYOUTS[variant];
    return (
        <div className={`relative w-full ${className}`} style={{ aspectRatio: `${L.w} / ${L.h}` }}>
            <svg viewBox={`0 0 ${L.w} ${L.h}`} className="absolute inset-0 w-full h-full overflow-visible">
                {/* the line between milestones, drawn like a pencil */}
                {L.points.slice(1).map((b, i) => {
                    const d = L.curve(L.points[i], b);
                    return (
                        <g key={i}>
                            <motion.path
                                d={d}
                                fill="none"
                                stroke={INK}
                                strokeWidth="3"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: at(i) + 0.7, duration: 0.8, ease: "easeInOut" }}
                            />
                            {/* a second, slightly offset pass for a sketchy look */}
                            <motion.path
                                d={d}
                                fill="none"
                                stroke={INK}
                                strokeWidth="1.2"
                                strokeOpacity="0.35"
                                strokeLinecap="round"
                                transform="translate(3 -2)"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: at(i) + 0.8, duration: 0.8, ease: "easeInOut" }}
                            />
                        </g>
                    );
                })}

                {/* milestone dots: a red blob with a hand-drawn ring */}
                {L.points.map((p, i) => (
                    <g key={i}>
                        <motion.circle
                            cx={p.x}
                            cy={p.y}
                            r="11"
                            fill={RED}
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.4, 1] }}
                            transition={{ delay: at(i), duration: 0.45 }}
                            style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                        />
                        <motion.path
                            d={`M ${p.x + 19} ${p.y - 2} C ${p.x + 20} ${p.y + 18}, ${p.x - 18} ${p.y + 22}, ${p.x - 19} ${p.y + 1} C ${p.x - 20} ${p.y - 19}, ${p.x + 16} ${p.y - 23}, ${p.x + 21} ${p.y - 6}`}
                            fill="none"
                            stroke={INK}
                            strokeWidth="2"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: at(i) + 0.1, duration: 0.5, ease: "easeOut" }}
                        />
                    </g>
                ))}
            </svg>

            {/* handwritten labels */}
            {L.points.map((p, i) => {
                const m = MILESTONES[i];
                return (
                    <motion.div
                        key={i}
                        className="absolute w-max max-w-[42%] md:max-w-[26%]"
                        style={labelStyle(p, L)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: at(i) + 0.25, duration: 0.6, ease: easing }}
                    >
                        <div className="font-bebas leading-none text-2xl md:text-4xl" style={{ color: RED }}>
                            {m.year}
                        </div>
                        <div className="font-finger text-black text-xs md:text-base leading-tight">{m.title}</div>
                        <div className="font-finger text-black/55 text-[10px] md:text-xs leading-tight mt-0.5">{m.sub}</div>
                    </motion.div>
                );
            })}
        </div>
    );
};

/**
 * A sketchbook page that draws the career timeline.
 * Mount it inside <AnimatePresence> so it closes smoothly.
 */
export const SketchbookTimeline = ({ onClose, continueLabel, autoAdvance = 4 }) => {
    const isWide = useIsWide();

    // once the drawing is finished, move on by itself after a few seconds
    const drawnAt = at(MILESTONES.length - 1) + 0.8;
    useEffect(() => {
        if (!continueLabel) return;
        const t = setTimeout(onClose, (drawnAt + autoAdvance) * 1000);
        return () => clearTimeout(t);
    }, [continueLabel, autoAdvance, drawnAt, onClose]);
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <motion.div
            className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="My journey"
        >
            <motion.div
                className="relative w-full max-w-md md:max-w-5xl"
                initial={{ y: 60, rotate: -3, scale: 0.9 }}
                animate={{ y: 0, rotate: -0.6, scale: 1 }}
                exit={{ y: 40, scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.6, ease: easing }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* page */}
                <div
                    className="relative rounded-md md:rounded-lg shadow-[0_16px_32px_rgba(0,0,0,0.3)] overflow-hidden max-h-[88svh] overflow-y-auto"
                    style={{
                        backgroundColor: "#fbf8f1",
                        backgroundImage:
                            "repeating-linear-gradient(0deg, transparent 0 31px, rgba(41,39,77,0.07) 31px 32px)",
                    }}
                >
                    {/* spiral binding */}
                    <div className="flex justify-around px-6 pt-2" aria-hidden="true">
                        {Array.from({ length: 14 }, (_, i) => (
                            <span
                                key={i}
                                className={`w-3 h-5 md:w-3.5 md:h-6 rounded-full border-[3px] border-[#8a8a8a] bg-[#3a3a3a] -mt-4 ${i > 7 ? "hidden md:block" : ""}`}
                            />
                        ))}
                    </div>

                    <div className="px-5 pb-6 pt-3 md:px-12 md:pb-10">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <motion.h2
                                    className="font-bebas text-black text-4xl md:text-6xl leading-none"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: OPEN - 0.3, duration: 0.6, ease: easing }}
                                >
                                    my <span style={{ color: RED }}>j</span>ourney
                                </motion.h2>
                                <motion.p
                                    className="font-finger text-black/60 text-xs md:text-sm"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: OPEN, duration: 0.6 }}
                                >
                                    sketched one milestone at a time
                                </motion.p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close sketchbook"
                                className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-black/5 hover:bg-black/10 transition-colors"
                            >
                                <HiX className="w-5 h-5 text-black" />
                            </button>
                        </div>

                        <Drawing variant={isWide ? "wide" : "tall"} className={isWide ? "mt-8" : "mt-4"} />

                        <div className="flex items-center justify-between gap-3 mt-4">
                            <motion.p
                                className="font-finger text-[10px] md:text-xs text-black/45"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: drawnAt, duration: 0.6 }}
                            >
                                ...and the next page is still blank.
                            </motion.p>

                            {continueLabel && (
                                <motion.button
                                    type="button"
                                    onClick={onClose}
                                    className="relative shrink-0 overflow-hidden font-finger text-white text-xs md:text-sm px-4 py-2 rounded-full shadow-lg"
                                    style={{ background: RED }}
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: drawnAt + 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                                    whileHover={{ scale: 1.06 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {/* fills up until it continues by itself */}
                                    <motion.span
                                        aria-hidden="true"
                                        className="absolute inset-0 bg-black/20"
                                        style={{ transformOrigin: "left center" }}
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: 1 }}
                                        transition={{ delay: drawnAt + 0.2, duration: autoAdvance - 0.2, ease: "linear" }}
                                    />
                                    <span className="relative">{continueLabel} →</span>
                                </motion.button>
                            )}
                        </div>
                    </div>
                </div>

            </motion.div>
        </motion.div>
    );
};
