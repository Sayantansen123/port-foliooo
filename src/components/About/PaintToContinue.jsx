import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PaintCanvas } from "./PaintCanvas";

const RED = "#e60000";
const easing = [0.16, 1, 0.3, 1];
const THRESHOLD = 0.45; // share of the box to paint before moving on

/**
 * A small blank canvas the visitor paints to continue. Once enough is
 * painted, a red paint flood fills the screen from the box and the
 * router moves to `to`.
 */
export const PaintToContinue = ({ to = "/skills", label = "my skills", className = "", delay = 0, paused = false, beforeLeave }) => {
    const navigate = useNavigate();
    const boxRef = useRef(null);
    const timer = useRef(null);
    const [progress, setProgress] = useState(0);
    const [done, setDone] = useState(false);
    const [flood, setFlood] = useState(null); // { x, y } in px — centre of the box

    useEffect(() => () => clearTimeout(timer.current), []);

    // red paint flood from the box, then go to the next page
    const leave = useCallback(() => {
        const r = boxRef.current?.getBoundingClientRect();
        setFlood(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => navigate(to, { state: { fromPaint: true } }), 1000);
    }, [navigate, to]);

    const handleComplete = useCallback(() => {
        setDone(true);
        // `beforeLeave(leave)` lets the parent show something first and call leave() when finished
        timer.current = setTimeout(() => (beforeLeave ? beforeLeave(leave) : leave()), 700);
    }, [beforeLeave, leave]);

    const pct = Math.min(100, Math.round((progress / THRESHOLD) * 100));

    return (
        <>
            <motion.div
                ref={boxRef}
                className={`fixed z-30 ${className}`}
                initial={{ opacity: 0, y: 24, rotate: -3, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
                transition={{ delay, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
            >
                <div className="relative w-full h-full rounded-lg bg-[#faf8f4] shadow-[0_10px_30px_rgba(0,0,0,0.18)] overflow-hidden">
                    {/* empty-canvas hint (sits under the paint) */}
                    <div className="absolute inset-3 rounded-md border-2 border-dashed border-black/20 flex flex-col items-center justify-center text-center">
                        <span className="font-finger text-black/60 text-sm md:text-lg leading-tight">
                            paint here to see
                        </span>
                        <span className="font-bebas text-black/70 text-3xl md:text-5xl leading-none">
                            {label}
                        </span>
                    </div>

                    <div className="absolute inset-0">
                        <PaintCanvas
                            src="/bg-color.webp"
                            active={!done && !paused}
                            threshold={THRESHOLD}
                            brushScale={0.26}
                            onProgress={setProgress}
                            onComplete={handleComplete}
                        />
                    </div>

                    {/* "let's go" stamp once it's painted */}
                    <AnimatePresence>
                        {done && (
                            <motion.div
                                className="absolute inset-0 flex items-center justify-center"
                                initial={{ opacity: 0, scale: 1.6, rotate: -12 }}
                                animate={{ opacity: 1, scale: 1, rotate: -6 }}
                                transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
                            >
                                <span
                                    className="font-bebas text-white text-4xl md:text-6xl px-4 py-1 rounded-md"
                                    style={{ background: RED, boxShadow: "0 6px 18px rgba(0,0,0,0.25)" }}
                                >
                                    let&apos;s go →
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* progress */}
                <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-black/10 overflow-hidden">
                        <motion.div
                            className="h-full rounded-full"
                            style={{ background: RED, transformOrigin: "left center" }}
                            animate={{ scaleX: pct / 100 }}
                            transition={{ duration: 0.3, ease: easing }}
                        />
                    </div>
                    <span className="font-finger text-[10px] md:text-xs text-black/70 w-8 text-right">{pct}%</span>
                </div>
            </motion.div>

            {/* paint flood that carries the visitor to the next page */}
            {flood && (
                <motion.div
                    className="fixed inset-0 z-[80] pointer-events-auto"
                    style={{ background: RED }}
                    initial={{ clipPath: `circle(0px at ${flood.x}px ${flood.y}px)` }}
                    animate={{ clipPath: `circle(150vmax at ${flood.x}px ${flood.y}px)` }}
                    transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
                />
            )}
        </>
    );
};
