import { motion } from "framer-motion";

const RED = "#e60000";
const easing = [0.16, 1, 0.3, 1];

// a few paint drops that splash around the title
const SPLATTERS = [
    { x: "18%", y: "28%", s: 14, d: 0.9 },
    { x: "80%", y: "22%", s: 9, d: 1.1 },
    { x: "74%", y: "72%", s: 18, d: 1.3 },
    { x: "24%", y: "70%", s: 8, d: 1.5 },
    { x: "88%", y: "50%", s: 6, d: 1.7 },
    { x: "10%", y: "52%", s: 11, d: 1.2 },
];

/**
 * Full-screen welcome card shown before the About page.
 * The parent decides how long it stays (and unmounts it inside
 * <AnimatePresence> so the exit wipe plays). Click/tap skips it.
 */
export const IntroSplash = ({ duration = 4, onSkip }) => (
    <motion.div
        className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden px-6 text-center bg-[#faf8f4]"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={{ duration: 0.9, ease: easing }}
        onClick={onSkip}
        role="dialog"
        aria-label="Welcome"
    >
        {/* paint splatters */}
        {SPLATTERS.map((p, i) => (
            <motion.span
                key={i}
                aria-hidden="true"
                className="absolute rounded-full"
                style={{ left: p.x, top: p.y, width: p.s, height: p.s, background: i % 3 === 0 ? "#111" : RED }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 0.85] }}
                transition={{ delay: p.d, duration: 0.5, ease: "easeOut" }}
            />
        ))}

        <motion.p
            className="font-finger text-black/70 text-base md:text-2xl"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7, ease: easing }}
        >
            hey there, welcome to my
        </motion.p>

        <div className="relative mt-2">
            {/* red brush stroke painted behind the title */}
            <svg
                aria-hidden="true"
                viewBox="0 0 600 120"
                preserveAspectRatio="none"
                className="absolute -inset-x-[6%] top-[38%] h-[55%] w-[112%] pointer-events-none"
            >
                <motion.path
                    d="M 12 70 C 120 40, 260 92, 380 58 S 560 50, 590 62"
                    fill="none"
                    stroke={RED}
                    strokeWidth="46"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.7, duration: 0.9, ease: "easeInOut" }}
                />
            </svg>

            <h1 className="relative font-bebas leading-[0.85] text-black text-[64px] sm:text-[100px] md:text-[150px]">
                {"Creative Canvas".split(" ").map((word, i) => (
                    <motion.span
                        key={word}
                        className="inline-block mx-2"
                        initial={{ opacity: 0, y: 40, rotate: i ? 4 : -4, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
                        transition={{ delay: 0.45 + i * 0.25, duration: 0.8, ease: easing }}
                    >
                        {word}
                    </motion.span>
                ))}
            </h1>
        </div>

        <motion.p
            className="mt-6 font-finger text-lg md:text-3xl"
            style={{ color: RED }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.7, ease: easing }}
        >
            where code meets color.
        </motion.p>

        <motion.p
            className="mt-2 font-finger text-xs md:text-base text-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 0.7 }}
        >
            grab a brush — this page is yours to paint.
        </motion.p>

        {/* brush-stroke loader that fills over the intro */}
        <div className="absolute bottom-10 md:bottom-14 w-40 md:w-56">
            <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                <motion.div
                    className="h-full rounded-full"
                    style={{ background: RED, transformOrigin: "left center" }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration, ease: "linear" }}
                />
            </div>
            <p className="mt-2 font-finger text-[10px] md:text-xs text-black/40">tap to skip</p>
        </div>
    </motion.div>
);
