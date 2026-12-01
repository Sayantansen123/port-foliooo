import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

const RED = "#e60000";
const spring = [0.34, 1.56, 0.64, 1];
const ZOOM_SECONDS = 0.9; // avatar grows to fill the screen
const FADE_SECONDS = 0.3; // then fades into the About page's cream

const MotionLink = motion.create(Link);

/**
 * A polaroid pinned on the corkboard of the hero illustration, with a
 * hand-drawn curvy arrow pointing at it. Clicking it opens /about.
 *
 * Layouts hold percentages relative to the hero image, so the photo
 * stays on the board at every size. Desktop and mobile use different
 * hero images, so `variant` picks the layout.
 */
export const BoardTeaser = ({ variant = "desktop", delay = 2.6 }) => {
    const { photo, label, arrow } = variant === "mobile" ? MOBILE_TEASER : DESKTOP_TEASER;
    const navigate = useNavigate();
    const imgRef = useRef(null);
    const timer = useRef(null);
    const [zoom, setZoom] = useState(null); // where the avatar starts on screen

    useEffect(() => () => clearTimeout(timer.current), []);

    // click: zoom the avatar to fill the screen, then open /about
    // (ctrl / cmd / middle-click still open the link normally)
    const openAbout = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (zoom || !imgRef.current) return;
        const el = imgRef.current;
        const r = el.getBoundingClientRect(); // rotated box: use its centre
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        setZoom({ cx: r.left + r.width / 2, cy: r.top + r.height / 2, w, h });
        timer.current = setTimeout(() => navigate("/about"), (ZOOM_SECONDS + FADE_SECONDS) * 1000);
    };

    return (
        <>
            {/* Pinned polaroid */}
            <MotionLink
                to="/about"
                onClick={openAbout}
                aria-label="Meet me — go to the About page"
                className="absolute z-10 pointer-events-auto block group"
                style={{ left: photo.left, top: photo.top, width: photo.width, rotate: photo.rotate }}
                initial={{ opacity: 0, y: -40, scale: 1.3, rotate: photo.rotate - 14 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: photo.rotate }}
                transition={{ delay, duration: 0.8, ease: spring }}
                whileHover={{ scale: 1.08, rotate: photo.rotate - 4, transition: { duration: 0.25 } }}
                whileTap={{ scale: 0.95 }}
            >
                <div className="relative bg-white p-[6%]  shadow-[0_6px_14px_rgba(0,0,0,0.28)] transition-shadow duration-300 group-hover:shadow-[0_14px_28px_rgba(0,0,0,0.35)]">
                    {/* push pin */}
                    <span
                        className="absolute left-1/2 -top-[6%] -translate-x-1/2 w-[16%] aspect-square rounded-full shadow-[0_2px_3px_rgba(0,0,0,0.4)]"
                        style={{ background: `radial-gradient(circle at 35% 35%, #ff6b6b, ${RED} 60%, #8a0000)` }}
                    />
                    <div className="aspect-[561/655] overflow-hidden bg-[#6e5a7e]">
                        {/* pixel-art avatar: keep the pixels crisp when scaled */}
                        <img
                            ref={imgRef}
                            src="/avatar-pixel.webp"
                            alt=""
                            draggable={false}
                            className="w-full h-full object-cover grayscale transition duration-500 group-hover:grayscale-0 group-hover:scale-105"
                            style={{ imageRendering: "pixelated" }}
                        />
                    </div>

                </div>
            </MotionLink>

            {/* Hand-written label */}
            <motion.span
                className="absolute font-finger whitespace-nowrap pointer-events-none leading-tight"
                style={{
                    left: label.left,
                    top: label.top,
                    rotate: label.rotate,
                    color: RED,
                    fontSize: label.fontSize,
                }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: delay + 0.5, duration: 0.5 }}
            >
                {label.text}
            </motion.span>

            {/* Curvy arrow — draws itself, then gently nudges toward the photo */}
            <motion.svg
                viewBox={arrow.viewBox}
                className="teaser-nudge absolute overflow-visible pointer-events-none"
                style={{
                    left: arrow.left,
                    top: arrow.top,
                    width: arrow.width,
                    "--nx": `${arrow.nudge.x}px`,
                    "--ny": `${arrow.nudge.y}px`,
                    animationDelay: `${delay + 2}s`,
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.6, duration: 0.2 }}
            >
                <motion.path
                    d={arrow.path}
                    fill="none"
                    stroke={RED}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: delay + 0.6, duration: 0.9, ease: "easeInOut" }}
                />
                <motion.path
                    d={arrow.head}
                    fill="none"
                    stroke={RED}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: delay + 1.45, duration: 0.3, ease: "easeOut" }}
                />
            </motion.svg>

            {/* zoom into the avatar, then fade to the About page */}
            {zoom &&
                createPortal(
                    <div className="fixed inset-0 z-[90] cursor-wait" aria-hidden="true">
                        <motion.img
                            src="/avatar-pixel.webp"
                            alt=""
                            className="fixed max-w-none shadow-2xl"
                            style={{
                                left: zoom.cx - zoom.w / 2,
                                top: zoom.cy - zoom.h / 2,
                                width: zoom.w,
                                height: zoom.h,
                                imageRendering: "pixelated",
                            }}
                            initial={{ x: 0, y: 0, scale: 1, rotate: photo.rotate }}
                            animate={{
                                x: window.innerWidth / 2 - zoom.cx,
                                y: window.innerHeight / 2 - zoom.cy,
                                scale: Math.max(window.innerWidth / zoom.w, window.innerHeight / zoom.h) * 1.08,
                                rotate: 0,
                            }}
                            transition={{ duration: ZOOM_SECONDS, ease: [0.76, 0, 0.24, 1] }}
                        />
                        <motion.div
                            className="fixed inset-0 bg-[#faf8f4]"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: ZOOM_SECONDS - 0.05, duration: FADE_SECONDS, ease: "easeOut" }}
                        />
                    </div>,
                    document.body
                )}
        </>
    );
};

/* Percentages are of the hero image box. */
const DESKTOP_TEASER = {
    // pinned over the top-left white note on the corkboard (its pin is at ~72% / 47%)
    photo: { left: "66.6%", top: "46.5%", width: "10%", rotate: -4 },
    label: { left: "100%", top: "24%", rotate: -6, fontSize: "clamp(14px,1.4vw,22px)", text: "psst... who's this?" },
    arrow: {
        left: "76%",
        top: "30%",
        width: "26%",
        viewBox: "0 0 120 110",
        // starts under the label (top-right), loops, ends at the photo's right edge
        path: "M 110 8 C 95 30, 60 10, 62 38 C 64 62, 96 52, 84 74 C 74 92, 40 90, 16 100",
        head: "M 30 90 L 16 100 L 32 106",
        nudge: { x: -6, y: 4 },
    },
};

const MOBILE_TEASER = {
    // pinned over the wireframe sheet on the corkboard (its pin is at ~89% / 47%)
    photo: { left: "82.5%", top: "46.5%", width: "12%", rotate: 4 },
    label: { left: "54%", top: "97%", rotate: -4, fontSize: "clamp(13px,4vw,20px)", text: "tap to meet me!" },
    arrow: {
        left: "70%",
        top: "64%",
        width: "20%",
        viewBox: "0 0 100 150",
        // from the label below the image, curling up into the photo
        path: "M 18 146 C 4 120, 30 100, 46 112 C 62 124, 50 80, 66 56 C 76 40, 84 26, 88 10",
        head: "M 76 16 L 88 10 L 92 24",
        nudge: { x: 3, y: -5 },
    },
};
