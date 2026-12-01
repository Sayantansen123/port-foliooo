import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { BIRD_STROKES, BIRD_VIEWBOX } from "./birdPaths";

const DRAW_SECONDS = 2.8; // time for the pencil to finish the whole bird
const MIN_SECONDS = DRAW_SECONDS + 0.6; // keep the finished sketch on screen a moment
const MAX_SECONDS = 9; // never block the site longer than this

// images the first pages need, fetched while the bird is being drawn
const PRELOAD = [
    "/hero.webp",
    "/hero-color.webp",
    "/hero-mobile.webp",
    "/hero-mobile-color.webp",
    "/brush.svg",
    "/bg-white.webp",
    "/bg-color.webp",
    "/about-hero.webp",
    "/about-hero-eyes-closed.webp",
    "/about-hero-down.webp",
    "/board.webp",
    "/avatar-pixel.webp",
];

const preload = (src) =>
    new Promise((resolve) => {
        const img = new Image();
        img.onload = img.onerror = resolve;
        img.src = src;
    });

const N = BIRD_STROKES.length;

/**
 * First-visit loader: the bird sketch is drawn stroke by stroke (bold
 * structure first, then the hatching), then it flies off.
 * Calls onDone once the drawing has finished AND the key images are loaded.
 */
export const Loader = ({ onDone }) => {
    const done = useRef(onDone);
    useEffect(() => {
        done.current = onDone;
    }, [onDone]);

    useEffect(() => {
        let cancelled = false;
        const minTime = new Promise((r) => setTimeout(r, MIN_SECONDS * 1000));
        const assets = Promise.all([...PRELOAD.map(preload), document.fonts?.ready].filter(Boolean));
        const maxTime = new Promise((r) => setTimeout(r, MAX_SECONDS * 1000));
        Promise.race([Promise.all([minTime, assets]), maxTime]).then(() => {
            if (!cancelled) done.current?.();
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
            role="status"
            aria-label="Loading"
        >
            <motion.svg
                viewBox={BIRD_VIEWBOX}
                className="w-[min(62vw,46svh,340px)] h-auto overflow-visible"
                exit={{ x: 140, y: -220, scale: 0.55, rotate: -12, opacity: 0 }}
                transition={{ duration: 0.9, ease: [0.55, 0, 0.75, 0.2] }}
                aria-hidden="true"
            >
                <g fill="none" stroke="#151515" strokeLinecap="round" strokeLinejoin="round">
                    {BIRD_STROKES.map(([d, w], i) => {
                        const t = i / N;
                        return (
                            <path
                                key={i}
                                d={d}
                                strokeWidth={w}
                                pathLength="1"
                                className="bird-stroke"
                                style={{
                                    "--delay": `${(Math.pow(t, 0.8) * (DRAW_SECONDS - 0.6)).toFixed(3)}s`,
                                    "--dur": `${(0.9 - 0.5 * t).toFixed(3)}s`,
                                }}
                            />
                        );
                    })}
                </g>
            </motion.svg>

            <motion.p
                className="mt-6 font-finger text-black/60 text-sm md:text-base"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
            >
                sketching something for you
                <span className="loader-dots" />
            </motion.p>
        </motion.div>
    );
};
