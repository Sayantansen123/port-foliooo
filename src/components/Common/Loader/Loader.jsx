import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BIRD_STROKES, BIRD_VIEWBOX } from "./birdPaths";
import { criticalImagesFor, loadImage, loadLater } from "../../../criticalAssets";

const DRAW_SECONDS = 2.8; // time for the pencil to finish the whole bird
const MIN_SECONDS = DRAW_SECONDS + 0.6; // keep the finished sketch on screen a moment
// safety net only: on a dead connection, don't hold the site forever
const SAFETY_SECONDS = 30;

const N = BIRD_STROKES.length;

/**
 * First-visit loader: the bird sketch is drawn stroke by stroke (bold
 * structure first, then the hatching), then it flies off.
 * Calls onDone only when the drawing has finished AND everything the first
 * page needs is ready: its images (downloaded + decoded), the fonts and the
 * page's code (`waitFor`). The rest is fetched afterwards at low priority.
 */
export const Loader = ({ onDone, waitFor }) => {
    const done = useRef(onDone);
    const [critical] = useState(() => criticalImagesFor(window.location.pathname));
    const [progress, setProgress] = useState({ ready: 0, total: critical.length });
    const [slow, setSlow] = useState(false); // drawing finished but still waiting
    useEffect(() => {
        done.current = onDone;
    }, [onDone]);

    useEffect(() => {
        let cancelled = false;
        const images = critical.map((src) =>
            loadImage(src, "high").then(() => {
                if (!cancelled) setProgress((p) => ({ ...p, ready: p.ready + 1 }));
            })
        );
        const ready = Promise.all([...images, document.fonts?.ready, waitFor].filter(Boolean));
        const minTime = new Promise((r) => setTimeout(r, MIN_SECONDS * 1000));
        const safety = new Promise((r) => setTimeout(r, SAFETY_SECONDS * 1000));
        minTime.then(() => !cancelled && setSlow(true));

        Promise.race([Promise.all([minTime, ready]), safety]).then(() => {
            if (cancelled) return;
            done.current?.();
            loadLater(critical); // the other pages' images, one at a time
        });
        return () => {
            cancelled = true;
        };
        // run once on first load
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
                {slow && progress.ready < progress.total ? "mixing the last colours" : "sketching something for you"}
                <span className="loader-dots" />
            </motion.p>

            {/* only shown on a slow connection, once the bird is finished */}
            {slow && progress.ready < progress.total && (
                <motion.div className="mt-3 w-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="h-1 rounded-full bg-black/10 overflow-hidden">
                        <motion.div
                            className="h-full rounded-full bg-[#e60000]"
                            style={{ transformOrigin: "left center" }}
                            animate={{ scaleX: progress.total ? progress.ready / progress.total : 0 }}
                            transition={{ duration: 0.4 }}
                        />
                    </div>
                    <p className="mt-1 text-center font-finger text-[10px] text-black/40">
                        {progress.ready} / {progress.total} images
                    </p>
                </motion.div>
            )}
        </motion.div>
    );
};
