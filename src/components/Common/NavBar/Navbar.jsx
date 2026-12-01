import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { FaLinkedinIn, FaGithub, FaInstagram } from "react-icons/fa";

const RED = "#e60000";
const NAVY = "#29274D";
const PAPER = "#faf8f4";
const easing = [0.16, 1, 0.3, 1];
const inOut = [0.76, 0, 0.24, 1];

const NAV_ITEMS = [
    { label: "Home", to: "/", note: "where the canvas starts" },
    { label: "About", to: "/about", note: "wake him up, paint the story" },
    { label: "Skills", to: "/skills", note: "tie the threads into a stack" },
    { label: "Experience", to: "/experience", note: "the story so far" },
    { label: "Projects", to: "/projects", note: "selected work, painted in" },
    { label: "Contact Me", to: "/contact", note: "say hi, DMs are open" },
];

const SOCIALS = [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/sayantan-sen-b53bba253/", icon: FaLinkedinIn },
    { label: "GitHub", url: "https://github.com/Sayantansen123", icon: FaGithub },
    { label: "Instagram", url: "https://www.instagram.com/sayantan0709/", icon: FaInstagram },
];

// paint spills out of the menu button (top-left)
const ORIGIN = "44px 44px";
const spill = (delayIn, delayOut) => ({
    closed: { clipPath: `circle(0px at ${ORIGIN})`, transition: { duration: 0.6, ease: inOut, delay: delayOut } },
    open: { clipPath: `circle(150vmax at ${ORIGIN})`, transition: { duration: 0.8, ease: inOut, delay: delayIn } },
});

const num = (i) => String(i + 1).padStart(2, "0");

export const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [hovered, setHovered] = useState(null);
    const { pathname } = useLocation();
    const currentIndex = Math.max(0, NAV_ITEMS.findIndex((n) => n.to === pathname));
    const preview = NAV_ITEMS[hovered ?? currentIndex];
    const previewIndex = hovered ?? currentIndex;

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e) => e.key === "Escape" && setIsOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen]);

    // start each page at the top
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    const close = () => {
        setIsOpen(false);
        setHovered(null);
    };

    return (
        <>
            {/* ── menu button: two strokes that cross into an X ── */}
            <motion.button
                type="button"
                onClick={() => (isOpen ? close() : setIsOpen(true))}
                className="fixed top-5 left-5 z-[60] flex items-center justify-center w-12 h-12 rounded-xl shadow-[0_6px_16px_rgba(41,39,77,0.35)]"
                style={{ background: NAVY }}
                whileHover={{ scale: 1.08, rotate: -4 }}
                whileTap={{ scale: 0.92 }}
                aria-label={isOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={isOpen}
            >
                <span className="relative w-5 h-3.5">
                    <motion.span
                        className="absolute left-0 right-0 h-[2.5px] rounded-full bg-white"
                        initial={false}
                        animate={isOpen ? { top: "50%", y: "-50%", rotate: 45, width: "100%" } : { top: "0%", y: "0%", rotate: 0, width: "100%" }}
                        transition={{ duration: 0.35, ease: easing }}
                    />
                    <motion.span
                        className="absolute left-0 h-[2.5px] rounded-full"
                        style={{ background: isOpen ? "#fff" : RED }}
                        initial={false}
                        animate={isOpen ? { top: "50%", y: "-50%", rotate: -45, width: "100%" } : { top: "100%", y: "-100%", rotate: 0, width: "60%" }}
                        transition={{ duration: 0.35, ease: easing }}
                    />
                </span>
            </motion.button>

            {/* ── the spill: red first, then the canvas ── */}
            <motion.div
                aria-hidden="true"
                className="fixed inset-0 z-[54] pointer-events-none"
                style={{ background: RED }}
                initial={false}
                animate={isOpen ? "open" : "closed"}
                variants={spill(0, 0.18)}
            />
            <motion.nav
                className="fixed inset-0 z-[55] overflow-y-auto"
                style={{ background: PAPER, pointerEvents: isOpen ? "auto" : "none" }}
                initial={false}
                animate={isOpen ? "open" : "closed"}
                variants={spill(0.12, 0)}
                aria-hidden={!isOpen}
            >
                <div className="min-h-full max-w-6xl mx-auto px-6 md:px-10 pt-24 md:pt-28 pb-10 flex flex-col">
                    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 flex-1">
                        {/* links */}
                        <ul className="group/list flex flex-col justify-center" onMouseLeave={() => setHovered(null)}>
                            {NAV_ITEMS.map((item, i) => {
                                const current = item.to === pathname;
                                return (
                                    <li key={item.to} className="overflow-hidden">
                                        <motion.div
                                            initial={false}
                                            animate={isOpen ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                                            transition={isOpen ? { delay: 0.35 + i * 0.06, duration: 0.7, ease: easing } : { duration: 0.25 }}
                                        >
                                            <Link
                                                to={item.to}
                                                onClick={close}
                                                onMouseEnter={() => setHovered(i)}
                                                onFocus={() => setHovered(i)}
                                                tabIndex={isOpen ? 0 : -1}
                                                aria-current={current ? "page" : undefined}
                                                className="group relative flex items-baseline gap-3 md:gap-5 py-1 transition-opacity duration-300 group-hover/list:opacity-30 hover:!opacity-100 focus-visible:!opacity-100 outline-none"
                                            >
                                                <span className="font-finger text-xs md:text-sm w-6 shrink-0" style={{ color: RED }}>
                                                    {num(i)}
                                                </span>
                                                <span className="relative">
                                                    {/* brush stroke painted behind on hover */}
                                                    <svg
                                                        aria-hidden="true"
                                                        viewBox="0 0 300 40"
                                                        preserveAspectRatio="none"
                                                        className="absolute -left-2 -right-2 top-[42%] h-[45%] w-[calc(100%+16px)] pointer-events-none"
                                                    >
                                                        <motion.path
                                                            d="M6 24 C 70 10, 150 34, 294 16"
                                                            fill="none"
                                                            stroke={RED}
                                                            strokeOpacity="0.9"
                                                            strokeWidth="26"
                                                            strokeLinecap="round"
                                                            initial={false}
                                                            animate={{ pathLength: hovered === i ? 1 : 0 }}
                                                            transition={{ duration: 0.4, ease: easing }}
                                                        />
                                                    </svg>
                                                    <span
                                                        className={`relative block font-bebas leading-[0.95] text-[54px] sm:text-[72px] md:text-[92px] lg:text-[104px] transition-[transform,color] duration-300 group-hover:translate-x-3 ${
                                                            current ? "" : "text-black"
                                                        }`}
                                                        style={current ? { color: RED } : undefined}
                                                    >
                                                        {item.label}
                                                    </span>
                                                </span>
                                                {current && (
                                                    <span className="self-center font-finger text-[10px] md:text-xs text-black/50 whitespace-nowrap">
                                                        ← you are here
                                                    </span>
                                                )}
                                            </Link>
                                            {/* phones: the note sits under each link */}
                                            <p className="lg:hidden font-finger text-[11px] text-black/45 pl-9 -mt-1 mb-2">{item.note}</p>
                                        </motion.div>
                                    </li>
                                );
                            })}
                        </ul>

                        {/* preview panel (desktop) */}
                        <motion.div
                            className="hidden lg:flex flex-col justify-center"
                            initial={false}
                            animate={isOpen ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
                            transition={isOpen ? { delay: 0.6, duration: 0.7, ease: easing } : { duration: 0.2 }}
                        >
                            <div className="relative rounded-2xl border-2 border-dashed border-black/15 p-8 min-h-[320px] overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={preview.to}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -12 }}
                                        transition={{ duration: 0.3, ease: easing }}
                                    >
                                        <span className="outline-text block font-bebas leading-[0.8] text-[180px]">{num(previewIndex)}</span>
                                        <p className="font-bebas text-4xl text-black mt-2">
                                            <span style={{ color: RED }}>{preview.label.charAt(0)}</span>
                                            {preview.label.slice(1)}
                                        </p>
                                        <p className="font-finger text-lg mt-1" style={{ color: RED }}>
                                            {preview.note}
                                        </p>
                                    </motion.div>
                                </AnimatePresence>
                                {/* paint drip in the corner */}
                                <svg aria-hidden="true" viewBox="0 0 60 120" className="absolute top-0 right-8 w-8 h-20">
                                    <path d="M10 0 H50 V60 C50 80 38 80 38 96 C38 110 22 110 22 96 C22 80 10 80 10 60 Z" fill={RED} opacity="0.9" />
                                </svg>
                            </div>
                        </motion.div>
                    </div>

                    {/* footer */}
                    <motion.div
                        className="mt-10 pt-6 border-t border-black/10 flex flex-wrap items-center justify-between gap-4"
                        initial={false}
                        animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                        transition={isOpen ? { delay: 0.75, duration: 0.6, ease: easing } : { duration: 0.15 }}
                    >
                        <p className="font-finger text-xs md:text-sm text-black/55 flex items-center gap-2">
                            <span className="relative flex w-2 h-2">
                                <span className="absolute inset-0 rounded-full animate-ping" style={{ background: RED, opacity: 0.5 }} />
                                <span className="relative w-2 h-2 rounded-full" style={{ background: RED }} />
                            </span>
                            currently: Software Engineer @ Digitap AI · freelancing on the side
                        </p>
                        <div className="flex gap-2">
                            {SOCIALS.map(({ label, url, icon: Icon }) => (
                                <a
                                    key={label}
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    tabIndex={isOpen ? 0 : -1}
                                    aria-label={label}
                                    className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-black/15 text-black/70 hover:text-white hover:border-transparent hover:bg-[#e60000] hover:-translate-y-1 transition-all duration-300"
                                >
                                    <Icon />
                                </a>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </motion.nav>
        </>
    );
};

export default Navbar;
