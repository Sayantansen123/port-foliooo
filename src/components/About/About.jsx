import { motion, AnimatePresence, animate } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { PaintCanvas } from "./PaintCanvas";
import { IntroSplash } from "./IntroSplash";
import { PaintToContinue } from "./PaintToContinue";
import { SketchbookTimeline } from "./SketchbookTimeline";

const easing = [0.16, 1, 0.3, 1]; // expo out
const RED = "#e60000";
const PAINT_THRESHOLD = 0.22; // share of the canvas to paint before it floods with colour
const DEFAULT_ORIGIN = { x: 12, y: 85 }; // where the boy stands
const INTRO_SECONDS = 4;

const STATS = [
    { value: 20, label: "Projects Delivered", short: "Projects" },
    { value: 2, label: "Years Experience", short: "Years" },
    { value: 5, label: "Happy Clients", short: "Clients" },
];

/* ------------------------------------------------------------------ */
/*  Paint-on reveal: content is "brushed" in left → right by sweeping  */
/*  a soft-edged mask across it, with a red stroke running ahead.      */
/* ------------------------------------------------------------------ */
const STROKE_MASK =
    "linear-gradient(100deg, #000 38%, rgba(0,0,0,0.55) 44%, rgba(0,0,0,0.15) 50%, transparent 56%)";

const PaintReveal = ({ children, delay = 0, duration = 1, swipe = false, className = "" }) => (
    <div className={`relative ${className}`}>
        <motion.div
            style={{
                WebkitMaskImage: STROKE_MASK,
                maskImage: STROKE_MASK,
                WebkitMaskSize: "260% 100%",
                maskSize: "260% 100%",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
            }}
            initial={{ WebkitMaskPosition: "100% 0%", maskPosition: "100% 0%" }}
            animate={{ WebkitMaskPosition: "0% 0%", maskPosition: "0% 0%" }}
            transition={{ delay, duration, ease: easing }}
        >
            {children}
        </motion.div>

        {swipe && (
            <motion.span
                aria-hidden="true"
                className="absolute inset-y-0 -left-1 -right-1 rounded-sm pointer-events-none"
                style={{ background: RED, transformOrigin: "left center" }}
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0], x: ["0%", "0%", "4%"] }}
                transition={{ delay: delay - 0.25, duration: duration + 0.3, times: [0, 0.45, 1], ease: easing }}
            />
        )}
    </div>
);

/* Brush-stroke underline drawn under a stat */
const BrushUnderline = ({ delay }) => (
    <motion.svg
        aria-hidden="true"
        viewBox="0 0 120 14"
        preserveAspectRatio="none"
        className="absolute left-0 -bottom-1 w-full h-3 pointer-events-none"
    >
        <motion.path
            d="M3 9 C 30 4, 60 11, 88 6 S 112 7, 117 5"
            fill="none"
            stroke={RED}
            strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay, duration: 0.8, ease: easing }}
        />
    </motion.svg>
);

const Counter = ({ to, delay = 0, suffix = "+" }) => {
    const ref = useRef(null);
    useEffect(() => {
        const controls = animate(0, to, {
            delay,
            duration: 1.4,
            ease: easing,
            onUpdate: (v) => {
                if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
            },
        });
        return () => controls.stop();
    }, [to, delay, suffix]);
    return <span ref={ref}>0{suffix}</span>;
};

export const About = () => {
    const [isColored, setIsColored] = useState(false);
    const [showContent, setShowContent] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const [showPrompt, setShowPrompt] = useState(true);
    const [progress, setProgress] = useState(0);
    const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
    const [introDone, setIntroDone] = useState(false);
    const [showBook, setShowBook] = useState(false);
    const leaveRef = useRef(null);

    // after the box is painted: show the journey sketchbook, then continue to Skills
    const showJourneyThenLeave = useCallback((leave) => {
        leaveRef.current = leave;
        setShowBook(true);
    }, []);
    const closeBook = useCallback(() => {
        setShowBook(false);
        leaveRef.current?.();
        leaveRef.current = null;
    }, []);
    const revealedRef = useRef(false);
    const timers = useRef([]);

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    // welcome splash, then the page
    useEffect(() => {
        const t = setTimeout(() => setIntroDone(true), INTRO_SECONDS * 1000);
        return () => clearTimeout(t);
    }, []);

    const isPainting = introDone && !isColored && !showContent;
    const o = `${origin.x}% ${origin.y}%`;

    const reveal = useCallback((point = DEFAULT_ORIGIN) => {
        if (revealedRef.current) return;
        revealedRef.current = true;
        setOrigin(point);
        setIsColored(true);
        setShowPrompt(false);
        timers.current.push(setTimeout(() => setShowContent(true), 1200));
    }, []);

    const handleShowMore = () => {
        setIsColored(false);
        timers.current.push(setTimeout(() => setShowMore(true), 2200));
    };

    const imageSrc = showMore
        ? "/about-hero-down.webp"
        : isColored
            ? "/about-hero.webp"
            : "/about-hero-eyes-closed.webp";

    const restored = Math.min(100, Math.round((progress / PAINT_THRESHOLD) * 100));

    return (
        <section
            id="about"
            className="relative h-screen overflow-hidden select-none"
            style={{ touchAction: (isPainting || showMore) && !showBook ? "none" : "auto" }}
        >
            <AnimatePresence>
                {!introDone && (
                    <IntroSplash duration={INTRO_SECONDS} onSkip={() => setIntroDone(true)} />
                )}
            </AnimatePresence>

            {/* Black & White Background */}
            <div className="absolute inset-0">
                <img src="/bg-white.webp" alt="" className="w-full h-full object-cover" />
            </div>

            {/* Visitor-painted colour (brush strokes) */}
            <motion.div
                className="absolute inset-0"
                animate={{ opacity: isColored || showContent ? 0 : 1 }}
                transition={{ duration: 0.6, delay: isColored ? 1.6 : 0 }}
            >
                <PaintCanvas
                    src="/bg-color.webp"
                    active={isPainting}
                    threshold={PAINT_THRESHOLD}
                    onProgress={setProgress}
                    onComplete={reveal}
                />
            </motion.div>

            {/* Colour flood — spreads from the last brush stroke */}
            <motion.div
                className="absolute inset-0"
                style={{ willChange: "clip-path" }}
                initial={{ clipPath: `circle(0% at ${o})` }}
                animate={{
                    clipPath: isColored
                        ? [`circle(0% at ${o})`, `circle(160% at ${o})`]
                        : `circle(0% at ${o})`,
                }}
                transition={{ duration: 2.2, ease: easing }}
            >
                <img src="/bg-color.webp" alt="" className="w-full h-full object-cover" />
            </motion.div>

            {/* Water Drop Ripple */}
            <AnimatePresence>
                {isColored && (
                    <motion.div
                        className="absolute rounded-full pointer-events-none"
                        style={{
                            left: `${origin.x}%`,
                            top: `${origin.y}%`,
                            width: 2400,
                            height: 2400,
                            marginLeft: -1200,
                            marginTop: -1200,
                            background: "rgba(255,255,255,0.15)",
                            willChange: "transform, opacity",
                        }}
                        initial={{ scale: 0, opacity: 0.8 }}
                        animate={{ scale: 1, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.2, ease: easing }}
                    />
                )}
            </AnimatePresence>

            {/* Revealed Content — brushed on line by line */}
            {showContent && (
                <div className="relative z-10">
                    <div className="ml-4 mr-4 flex justify-center pt-22 md:pt-35 lg:pt-30 lg:mr-0 lg:pr-24 lg:ml-0 lg:flex lg:justify-end">
                        <motion.div
                            className="w-full sm:w-200 border border-white/40 p-4 rounded-xl bg-white/65"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.8, ease: easing }}
                        >
                            <PaintReveal delay={0.6} duration={1.1} swipe className="w-fit max-w-full">
                                <div className="font-bebas text-black text-[30px] md:text-[55px] leading-none">
                                    Every <span style={{ color: RED }}>p</span>roject starts the same way—blank, silent, and full of possibilities.
                                </div>
                            </PaintReveal>

                            <PaintReveal delay={1.35} duration={1} className="mt-1">
                                <div className="text-[16px] md:text-[30px] leading-none font-finger" style={{ color: RED }}>
                                    The moment creativity meets code, ideas begin to take shape.
                                </div>
                            </PaintReveal>

                            <PaintReveal delay={1.8} duration={1.1} className="pt-2">
                                <div className="font-finger text-[12px] text-black md:text-[20px]">
                                    I'm a developer who enjoys building modern web applications, solving
                                    complex problems, and crafting experiences that feel effortless.
                                </div>
                            </PaintReveal>

                            {!showMore && (
                                <motion.div
                                    className="flex justify-end mt-4"
                                    initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
                                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                    transition={{ delay: 2.5, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                                >
                                    <button
                                        type="button"
                                        onClick={handleShowMore}
                                        className="text-white font-finger p-1 px-3 text-[10px] md:text-sm border-2 rounded-4xl border-[#e83e3e] hover:bg-white/10 hover:text-black transition-colors duration-200"
                                        style={{ backgroundColor: RED }}
                                    >
                                        See my work...
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </div>
            )}

            {/* Pre-reveal prompt */}
            <AnimatePresence>
                {introDone && showPrompt && (
                    <motion.div
                        className="relative z-10 md:pl-14 pointer-events-none"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.7, ease: easing }}
                    >
                        <div className="ml-4 pt-40 md:pr-70 md:ml-0 md:flex justify-end">
                            <div className="w-80 md:w-140">
                                <div className="font-finger text-black md:text-[40px]">
                                    An empty canvas looks a little bland, doesn't it?
                                </div>
                                <div className="font-finger text-[#e83e3e] md:text-[25px]">
                                    Grab the brush and paint — let's wake him up and bring some color to life.
                                </div>

                                {/* Paint meter */}
                                <div className="mt-6 w-56 md:w-72">
                                    <div className="flex justify-between font-finger text-[11px] md:text-sm text-black/70">
                                        <span>{progress > 0 ? "color restored" : "move the brush across the canvas"}</span>
                                        {progress > 0 && <span>{restored}%</span>}
                                    </div>
                                    <div className="mt-1 h-2 rounded-full bg-black/10 overflow-hidden">
                                        <motion.div
                                            className="h-full rounded-full"
                                            style={{ background: RED, transformOrigin: "left center" }}
                                            animate={{ scaleX: restored / 100 }}
                                            transition={{ duration: 0.3, ease: easing }}
                                        />
                                    </div>
                                    <div className="mt-2 font-finger text-[10px] md:text-xs text-black/50">
                                        in a hurry? tap him.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Work stats — numbers count up, brush strokes underline them */}
            <AnimatePresence>
                {showMore && (
                    <motion.div
                        className="
                            fixed bottom-56 left-1/2 -translate-x-1/2 z-30 w-[90%]
                            md:bottom-120
                            lg:w-48 lg:left-84 lg:translate-x-0 lg:bottom-80
                        "
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Mobile + Tablet */}
                        <div className="flex lg:hidden gap-3">
                            {STATS.map((s, i) => (
                                <motion.div
                                    key={s.short}
                                    className="flex-1 rounded-xl h-25 md:h-40 bg-white/85 p-3 text-center shadow-lg flex justify-center flex-col"
                                    initial={{ opacity: 0, y: 30, rotate: i % 2 ? 4 : -4, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                                    transition={{ delay: i * 0.15, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
                                >
                                    <h3 className="font-bebas text-4xl text-black relative w-fit mx-auto">
                                        <Counter to={s.value} delay={0.2 + i * 0.15} />
                                        <BrushUnderline delay={0.5 + i * 0.15} />
                                    </h3>
                                    <p className="text-xs text-black mt-1">{s.short}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* Desktop */}
                        <div className="hidden lg:block relative pl-8">
                            <motion.div
                                className="absolute left-2 top-0 h-full w-0.5"
                                style={{ background: RED, transformOrigin: "top" }}
                                initial={{ scaleY: 0 }}
                                animate={{ scaleY: 1 }}
                                transition={{ duration: 1.2, ease: easing }}
                            />

                            {STATS.map((s, i) => (
                                <PaintReveal
                                    key={s.label}
                                    delay={0.2 + i * 0.3}
                                    duration={0.9}
                                    className={i < STATS.length - 1 ? "mb-8" : ""}
                                >
                                    <h3 className="font-bebas text-black text-5xl relative w-fit">
                                        <Counter to={s.value} delay={0.2 + i * 0.3} />
                                        <BrushUnderline delay={0.6 + i * 0.3} />
                                    </h3>
                                    <p className="text-black mt-1">{s.label}</p>
                                </PaintReveal>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Paint the box → Skills page (appears after the stats have counted up) */}
            {showMore && (
                <PaintToContinue
                    paused={showBook}
                    to="/skills"
                    label="my skills"
                    delay={1.8}
                    beforeLeave={showJourneyThenLeave}
                    className="
                        right-4 bottom-6 w-[52vw] h-32
                        sm:w-72 sm:h-40
                        lg:right-24 lg:bottom-12 lg:w-[26rem] lg:h-52
                    "
                />
            )}

            {/* Career timeline sketchbook — shown between painting the box and the Skills page */}
            <AnimatePresence>
                {showBook && <SketchbookTimeline onClose={closeBook} continueLabel="on to my skills" />}
            </AnimatePresence>

            {/* Hero Image */}
            <motion.div
                className="fixed bottom-0 left-0 z-20 origin-bottom-left"
                style={{ willChange: "transform" }}
                onClick={isPainting ? () => reveal(DEFAULT_ORIGIN) : undefined}
                animate={showMore ? { y: 130, rotate: 3 } : { y: 0, rotate: 0 }}
                transition={
                    showMore
                        ? { duration: 1.6, ease: [0.34, 1.56, 0.64, 1] }
                        : { duration: 0.4, ease: easing }
                }
            >
                <AnimatePresence mode="wait">
                    <motion.img
                        key={imageSrc}
                        className="w-50 sm:w-100"
                        src={imageSrc}
                        alt=""
                        draggable={false}
                        style={{ willChange: "opacity" }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    />
                </AnimatePresence>
            </motion.div>
        </section>
    );
};
