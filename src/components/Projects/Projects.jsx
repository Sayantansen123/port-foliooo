import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { HiX, HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import PROJECTS from "../../data/projects.json";

/*
 * Projects come from src/data/projects.json. Each entry:
 *   id, title, tagline, description, year, role, category, status,
 *   featured (bool), mainImage, mainCaption (optional, default "Home"),
 *   images[] (extra screens: "path" or { "src": "path", "caption": "Species" }),
 *   techStack[], highlights[], links { live, github } (leave "" to hide a button)
 * Put images in public/projects/<project-id>/ and reference them as "/projects/<project-id>/file.webp".
 */

const RED = "#e60000";
const NAVY = "#29274D";
const easing = [0.16, 1, 0.3, 1];

const toShot = (img) => (typeof img === "string" ? { src: img, caption: "" } : img);
const allShots = (p) => [{ src: p.mainImage, caption: p.mainCaption ?? "Home" }, ...(p.images || []).map(toShot)].filter((s) => s.src);
const num = (i) => String(i + 1).padStart(2, "0");
const hostOf = (url) => {
    try {
        return new URL(url).host.replace(/^www\./, "");
    } catch {
        return "";
    }
};

const ITEM = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easing } },
};
const STAGGER = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
// columns for the row of extra screens, so it never ends with a lonely one
const GRID_COLS = { 1: "sm:grid-cols-2", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-3 lg:grid-cols-5" };

/* ------------------------------------------------------------------ */
/*  Browser-window frame around a screenshot                           */
/* ------------------------------------------------------------------ */
const BrowserFrame = ({ src, alt, url, onClick, small = false }) => (
    <button
        type="button"
        onClick={onClick}
        className={`group block w-full text-left overflow-hidden bg-[#1b1b1f] ${
            small ? "rounded-md shadow-[0_4px_12px_rgba(0,0,0,0.12)]" : "rounded-xl shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
        }`}
        aria-label={`View ${alt}`}
    >
        {/* title bar */}
        <span className={`flex items-center gap-1.5 ${small ? "px-2 h-4" : "px-3 md:px-4 h-7 md:h-9"}`}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                <span key={c} className={`rounded-full ${small ? "w-1.5 h-1.5" : "w-2.5 h-2.5"}`} style={{ background: c }} />
            ))}
            {!small && url && (
                <span className="ml-3 flex-1 max-w-sm truncate rounded-md bg-white/10 px-3 py-0.5 font-mono text-[10px] md:text-xs text-white/60">
                    {url}
                </span>
            )}
        </span>
        <span className="block overflow-hidden">
            <img
                src={src}
                alt={alt}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
            />
        </span>
    </button>
);

/* ------------------------------------------------------------------ */
/*  Phones: the project number in layered shades, dropping into place  */
/* ------------------------------------------------------------------ */
// back (faintest, lowest) → front (solid red, on top)
const CASCADE = ["#f6e3e3", "#ffc2c2", "#ff8f8f", "#f04a4a", RED];
const CASCADE_STEP = 9; // px each shade sits below the one in front

// drop in → hold as a cascade → slide up into one solid number
const NumberCascade = ({ value }) => (
    <div aria-hidden="true" className="md:hidden relative select-none font-bebas leading-[0.8] text-[104px] sm:text-[130px] mb-1">
        {/* invisible copy keeps the size */}
        <span className="invisible">{value}</span>
        {CASCADE.map((color, i) => {
            const depth = CASCADE.length - 1 - i; // 0 = front
            const spread = depth * CASCADE_STEP;
            return (
                <motion.span
                    key={color}
                    className="absolute left-0 top-0"
                    style={{ color, zIndex: i }}
                    variants={{
                        hidden: { opacity: 0, y: -70 },
                        show: {
                            opacity: 1,
                            y: [-70, spread + 6, spread, spread, 0],
                            transition: {
                                delay: 0.1 * i,
                                duration: 1.9,
                                times: [0, 0.22, 0.32, 0.72, 1],
                                ease: ["easeIn", "easeOut", "linear", [0.65, 0, 0.35, 1]],
                                opacity: { delay: 0.1 * i, duration: 0.2 },
                            },
                        },
                    }}
                >
                    {value}
                </motion.span>
            );
        })}
    </div>
);

/* ------------------------------------------------------------------ */
/*  One project = one case-study spread                                */
/* ------------------------------------------------------------------ */
const ProjectSpread = ({ project, index, onView }) => {
    const shots = allShots(project);
    const extra = shots.slice(1);
    const live = project.links?.live;
    const github = project.links?.github;
    const url = hostOf(live); // no live link → no address in the browser bar
    const meta = [project.category, project.year].filter(Boolean);

    return (
        <article className="relative py-14 md:py-20">
            {/* heading: outlined number + title */}
            <motion.header
                className="flex flex-wrap items-end gap-x-5 md:gap-x-8 gap-y-2"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                variants={STAGGER}
            >
                {/* phones: shades of the number dropping down in a cascade */}
                <NumberCascade value={num(index)} />

                {/* tablet / desktop: outlined number beside the title */}
                <motion.span
                    variants={ITEM}
                    aria-hidden="true"
                    className="hidden md:block outline-text font-bebas leading-[0.78] text-[170px] select-none"
                >
                    {num(index)}
                </motion.span>
                <div className="pb-1 md:pb-3 min-w-0 flex-1 basis-full md:basis-auto">
                    <motion.p variants={ITEM} className="font-finger text-xs md:text-sm text-black/55 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {meta.map((m, i) => (
                            <span key={m}>
                                {i > 0 && <span className="text-black/25 mr-2">/</span>}
                                {m}
                            </span>
                        ))}
                        {project.status && (
                            <span className="inline-flex items-center gap-1.5 ml-1">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ background: project.status.toLowerCase() === "live" ? "#1a8f4c" : NAVY }} />
                                {project.status}
                            </span>
                        )}
                        {project.featured && (
                            <span className="ml-1 font-bebas text-sm tracking-wide text-white px-2 rounded-sm" style={{ background: RED }}>
                                featured
                            </span>
                        )}
                    </motion.p>
                    <motion.h2 variants={ITEM} className="font-bebas text-black leading-[0.9] text-5xl sm:text-6xl md:text-8xl mt-1">
                        <span style={{ color: RED }}>{project.title.charAt(0)}</span>
                        {project.title.slice(1)}
                    </motion.h2>
                    <motion.p variants={ITEM} className="font-finger text-base md:text-2xl mt-1" style={{ color: RED }}>
                        {project.tagline}
                    </motion.p>
                </div>
            </motion.header>

            {/* main screenshot, with a red brush stroke painted behind it */}
            <div className="relative mt-8 md:mt-10">
                <svg
                    aria-hidden="true"
                    viewBox="0 0 1000 300"
                    preserveAspectRatio="none"
                    className="absolute -left-[4%] -right-[4%] top-[18%] h-[70%] w-[108%] pointer-events-none"
                >
                    <motion.path
                        d="M20 190 C 220 90, 420 260, 620 150 S 900 110, 985 160"
                        fill="none"
                        stroke={RED}
                        strokeOpacity="0.9"
                        strokeWidth="120"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 1.1, ease: "easeInOut" }}
                    />
                </svg>
                <motion.div
                    className="relative mx-auto w-[94%]"
                    initial={{ opacity: 0, y: 40, rotate: -1.2 }}
                    whileInView={{ opacity: 1, y: 0, rotate: -0.6 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ delay: 0.35, duration: 0.8, ease: easing }}
                >
                    <BrowserFrame src={shots[0].src} alt={project.title} url={url} onClick={() => onView(0)} />
                </motion.div>
            </div>

            {/* other screens */}
            {extra.length > 0 && (
                <motion.div
                    className={`mt-8 md:mt-10 grid grid-cols-2 gap-3 md:gap-5 ${GRID_COLS[Math.min(extra.length, 5)] || "sm:grid-cols-4"}`}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={STAGGER}
                >
                    {extra.map((s, i) => (
                        <motion.figure key={s.src} variants={ITEM} className="group">
                            <BrowserFrame small src={s.src} alt={s.caption || `${project.title} screen ${i + 2}`} onClick={() => onView(i + 1)} />
                            {s.caption && (
                                <figcaption className="mt-2 font-finger text-[11px] md:text-sm text-black/60 flex items-center gap-1.5">
                                    <span className="w-2.5 h-[3px] rounded-full" style={{ background: RED }} />
                                    {s.caption}
                                </figcaption>
                            )}
                        </motion.figure>
                    ))}
                </motion.div>
            )}

            {/* details */}
            <motion.div
                className="mt-10 md:mt-14 grid lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-16"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                variants={STAGGER}
            >
                <div>
                    <motion.p variants={ITEM} className="font-bebas text-xl md:text-2xl text-black">about</motion.p>
                    <motion.p variants={ITEM} className="font-finger text-black/75 text-sm md:text-base leading-relaxed mt-1">
                        {project.description}
                    </motion.p>

                    {project.highlights?.length > 0 && (
                        <>
                            <motion.p variants={ITEM} className="font-bebas text-xl md:text-2xl text-black mt-7">
                                what it does
                            </motion.p>
                            <motion.ol variants={ITEM} className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-4">
                                {project.highlights.map((h, i) => (
                                    <li key={h} className="flex gap-3">
                                        <span className="font-bebas text-xl md:text-2xl leading-none shrink-0 w-6" style={{ color: RED }}>
                                            {num(i)}
                                        </span>
                                        <span className="font-finger text-xs md:text-sm text-black/75 leading-snug">{h}</span>
                                    </li>
                                ))}
                            </motion.ol>
                        </>
                    )}
                </div>

                <motion.aside variants={ITEM} className="lg:border-l lg:border-black/10 lg:pl-10">
                    <p className="font-bebas text-xl md:text-2xl text-black">built with</p>
                    <ul className="mt-2 space-y-1.5">
                        {project.techStack.map((t) => (
                            <li key={t} className="font-bebas text-2xl md:text-3xl text-black/85 leading-none flex items-center gap-2">
                                <span className="text-base" style={{ color: RED }}>/</span>
                                {t}
                            </li>
                        ))}
                    </ul>

                    {project.role && (
                        <>
                            <p className="font-bebas text-xl md:text-2xl text-black mt-7">role</p>
                            <p className="font-finger text-sm md:text-base text-black/70">{project.role}</p>
                        </>
                    )}

                    {(live || github) && (
                        <div className="mt-7 flex flex-wrap gap-3">
                            {live && (
                                <a
                                    href={live}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 font-finger text-sm text-white px-5 py-2.5 rounded-full shadow-md hover:scale-105 transition-transform"
                                    style={{ background: RED }}
                                >
                                    <FaExternalLinkAlt className="text-xs" /> visit {hostOf(live) || "site"}
                                </a>
                            )}
                            {github && (
                                <a
                                    href={github}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 font-finger text-sm text-white px-5 py-2.5 rounded-full shadow-md hover:scale-105 transition-transform"
                                    style={{ background: NAVY }}
                                >
                                    <FaGithub /> code
                                </a>
                            )}
                        </div>
                    )}
                </motion.aside>
            </motion.div>
        </article>
    );
};

/* ------------------------------------------------------------------ */
/*  Image viewer                                                       */
/* ------------------------------------------------------------------ */
const Viewer = ({ project, start, onClose }) => {
    const shots = allShots(project);
    const [i, setI] = useState(start);
    const go = useCallback((d) => setI((x) => (x + d + shots.length) % shots.length), [shots.length]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [go, onClose]);

    const cur = shots[i];

    return (
        <motion.div
            className="fixed inset-0 z-[75] flex flex-col bg-[#141414]/95"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} screens`}
        >
            <div className="flex items-center justify-between gap-3 px-4 md:px-8 h-16 shrink-0" onClick={(e) => e.stopPropagation()}>
                <p className="font-bebas text-white text-xl md:text-3xl pl-14 truncate">
                    {project.title}
                    {cur.caption && <span className="text-white/60"> · {cur.caption}</span>}{" "}
                    <span className="text-white/40 text-base md:text-xl">
                        {i + 1} / {shots.length}
                    </span>
                </p>
                <button
                    type="button"
                    onClick={onClose}
                    className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white"
                    style={{ background: RED }}
                    aria-label="Close"
                >
                    <HiX className="w-5 h-5" />
                </button>
            </div>

            <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 md:px-20" onClick={(e) => e.stopPropagation()}>
                <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                        key={cur.src}
                        src={cur.src}
                        alt={cur.caption || `${project.title}, screen ${i + 1}`}
                        className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                    />
                </AnimatePresence>
                {shots.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={() => go(-1)}
                            className="absolute left-2 md:left-6 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                            aria-label="Previous screen"
                        >
                            <HiArrowLeft />
                        </button>
                        <button
                            type="button"
                            onClick={() => go(1)}
                            className="absolute right-2 md:right-6 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors"
                            aria-label="Next screen"
                        >
                            <HiArrowRight />
                        </button>
                    </>
                )}
            </div>

            {shots.length > 1 && (
                <div className="flex justify-center gap-2 px-4 py-4 overflow-x-auto shrink-0" onClick={(e) => e.stopPropagation()}>
                    {shots.map((s, k) => (
                        <button
                            key={s.src}
                            type="button"
                            onClick={() => setI(k)}
                            className={`shrink-0 w-16 md:w-24 aspect-[16/10] rounded overflow-hidden transition-opacity duration-300 ${
                                k === i ? "opacity-100 ring-2 ring-[#e60000]" : "opacity-40 hover:opacity-80"
                            }`}
                            aria-label={`Show ${s.caption || `screen ${k + 1}`}`}
                        >
                            <img src={s.src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover object-top" />
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export const Projects = () => {
    const location = useLocation();
    const categories = useMemo(() => ["All", ...new Set(PROJECTS.map((p) => p.category).filter(Boolean))], []);
    const [filter, setFilter] = useState("All");
    const [viewing, setViewing] = useState(null); // { index, start }

    const visible = PROJECTS.map((p, i) => ({ p, i })).filter(({ p }) => filter === "All" || p.category === filter);
    const close = useCallback(() => setViewing(null), []);

    return (
        <section className="relative min-h-screen bg-white overflow-x-hidden">
            <div className="relative max-w-6xl mx-auto px-4 md:px-8 pt-24 md:pt-28 pb-24">
                {/* header */}
                <motion.h1
                    className="font-bebas text-black leading-[0.85] text-[72px] sm:text-[110px] md:text-[160px]"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: easing }}
                >
                    selected <span style={{ color: RED }}>w</span>ork
                </motion.h1>
                <motion.div
                    className="flex flex-wrap items-end justify-between gap-4 mt-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.7, ease: easing }}
                >
                    <p className="font-finger text-black/65 text-sm md:text-xl max-w-lg">
                        Blank canvases that became real products.
                    </p>
                    <p className="font-bebas text-2xl md:text-4xl text-black/80">
                        {String(PROJECTS.length).padStart(2, "0")} <span className="text-black/35">{PROJECTS.length === 1 ? "piece" : "pieces"}</span>
                    </p>
                </motion.div>

                {/* filters */}
                {categories.length > 2 && (
                    <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-b border-black/10 pb-3">
                        {categories.map((c) => {
                            const on = c === filter;
                            return (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setFilter(c)}
                                    className={`relative font-bebas text-xl md:text-2xl tracking-wide transition-colors duration-300 ${on ? "text-black" : "text-black/35 hover:text-black/70"}`}
                                >
                                    {c}
                                    {on && (
                                        <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute left-0 -bottom-1.5 w-full h-2">
                                            <motion.path
                                                d="M2 6 C 30 2, 60 9, 98 4"
                                                fill="none"
                                                stroke={RED}
                                                strokeWidth="4"
                                                strokeLinecap="round"
                                                initial={{ pathLength: 0 }}
                                                animate={{ pathLength: 1 }}
                                                transition={{ duration: 0.4 }}
                                            />
                                        </svg>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* projects */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={filter}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        className="divide-y divide-black/10"
                    >
                        {visible.map(({ p, i }) => (
                            <ProjectSpread key={p.id} project={p} index={i} onView={(start) => setViewing({ index: i, start })} />
                        ))}
                    </motion.div>
                </AnimatePresence>

                {/* more on GitHub */}
                <motion.a
                    href="https://github.com/Sayantansen123"
                    target="_blank"
                    rel="noreferrer"
                    className="group relative mt-10 flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl bg-[#181717] px-6 py-7 md:px-10 md:py-9 text-white"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.7, ease: easing }}
                >
                    {/* red paint that sweeps across on hover */}
                    <span
                        aria-hidden="true"
                        className="absolute inset-0 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"
                        style={{ background: RED }}
                    />
                    <div className="relative flex items-center gap-4 md:gap-6">
                        <FaGithub className="text-4xl md:text-6xl shrink-0 transition-transform duration-500 group-hover:rotate-[-10deg]" />
                        <div>
                            <p className="font-bebas text-3xl md:text-5xl leading-none">want to see more?</p>
                            <p className="font-finger text-xs md:text-base text-white/70 group-hover:text-white mt-1 transition-colors">
                                The rest of my projects, experiments and side quests live on GitHub.
                            </p>
                        </div>
                    </div>
                    <span className="relative font-finger text-sm md:text-base rounded-full border-2 border-white/40 group-hover:border-white px-5 py-2 transition-colors">
                        github.com/Sayantansen123 ↗
                    </span>
                </motion.a>

                {/* end */}
                <div className="mt-14 text-center">
                    <p className="font-finger text-black/50 text-sm md:text-base">more canvases are drying...</p>
                    <Link to="/contact" className="inline-block mt-2 font-bebas text-3xl md:text-5xl text-black hover:opacity-80 transition-opacity">
                        let&apos;s paint <span style={{ color: RED }}>yours</span> next →
                    </Link>
                </div>
            </div>

            <AnimatePresence>
                {viewing && <Viewer key="viewer" project={PROJECTS[viewing.index]} start={viewing.start} onClose={close} />}
            </AnimatePresence>

            {/* arriving from the Experience page's red paint flood */}
            {location.state?.fromPaint && (
                <motion.div
                    className="fixed inset-0 z-[80] pointer-events-none"
                    style={{ background: RED }}
                    initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
                    animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
                    transition={{ delay: 0.15, duration: 0.9, ease: easing }}
                />
            )}
        </section>
    );
};
