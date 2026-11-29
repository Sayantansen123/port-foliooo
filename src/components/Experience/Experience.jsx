import { motion, AnimatePresence, useInView, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import { FULL_TIME, INTERNSHIP, FREELANCE } from "./experienceData";

const RED = "#e60000";
const NAVY = "#29274D";
const easing = [0.16, 1, 0.3, 1];
const spring = [0.34, 1.56, 0.64, 1];
const NOTE_COLORS = ["#fff4a8", "#ffd6d6", "#d9ecff", "#dff5d8", "#f1e1ff"];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */

/* A chapter on the timeline: dot + date on the brush line, card beside it */
const Chapter = ({ date, current = false, children }) => (
    <div className="relative pl-9 md:pl-24 pb-14 md:pb-24">
        <motion.div
            className="absolute left-[7px] md:left-[31px] top-2 w-5 h-5 rounded-full border-4 border-[#faf8f4]"
            style={{ background: current ? RED : NAVY }}
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, ease: spring }}
        >
            {current && <span className="absolute inset-0 rounded-full animate-ping" style={{ background: RED, opacity: 0.4 }} />}
        </motion.div>
        <motion.p
            className="font-finger text-xs md:text-sm text-black/55 mb-3"
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, ease: easing }}
        >
            {date}
        </motion.p>
        <motion.article
            className="relative rounded-2xl bg-white p-4 sm:p-5 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-black/5"
            initial={{ opacity: 0, y: 50, rotate: -1 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: easing }}
        >
            {children}
        </motion.article>
    </div>
);

const RoleHeader = ({ role, company, period, tags = [], extra }) => (
    <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
            <h2 className="font-bebas text-black text-3xl md:text-5xl leading-none">{role}</h2>
            <p className="font-finger text-base md:text-xl mt-1" style={{ color: RED }}>
                {company} <span className="text-black/45 text-sm md:text-base">· {period}</span>
            </p>
            {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((t) => (
                        <span key={t} className="font-finger text-[10px] md:text-xs px-2.5 py-1 rounded-full bg-black/5 text-black/70">
                            {t}
                        </span>
                    ))}
                </div>
            )}
        </div>
        {extra}
    </header>
);

/* Rubber stamp that thumps onto the card */
const Stamp = ({ children }) => (
    <motion.div
        className="font-bebas text-lg md:text-2xl tracking-wider px-3 py-0.5 border-[3px] rounded-md select-none"
        style={{ color: RED, borderColor: RED }}
        initial={{ scale: 2.4, opacity: 0, rotate: -24 }}
        whileInView={{ scale: 1, opacity: 0.85, rotate: -8 }}
        viewport={{ once: true, amount: 1 }}
        transition={{ delay: 0.4, duration: 0.45, ease: [0.5, 0, 0.75, 0] }}
    >
        {children}
    </motion.div>
);

/* Red brush underline under a word */
const Brushed = ({ children }) => (
    <span className="relative inline-block">
        <svg aria-hidden="true" viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute left-0 -bottom-1 w-full h-3">
            <motion.path
                d="M4 12 C 50 4, 110 18, 196 8"
                fill="none"
                stroke={RED}
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
            />
        </svg>
        <span className="relative">{children}</span>
    </span>
);

/* v3 → v4: old stack is crossed out and the new one is painted over it */
const MigrationBoard = ({ rows }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.4 });
    const [v4, setV4] = useState(false);

    useEffect(() => {
        if (!inView) return;
        const t = setTimeout(() => setV4(true), 500);
        return () => clearTimeout(t);
    }, [inView]);

    return (
        <div ref={ref} className="mt-5 rounded-xl bg-[#faf8f4] p-3 sm:p-4 md:p-6 border border-dashed border-black/15">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="font-finger text-sm md:text-base text-black/70">repainting the stack</p>
                {/* v3 / v4 switch */}
                <button
                    type="button"
                    onClick={() => setV4((v) => !v)}
                    className="relative flex items-center rounded-full bg-black/10 p-1 font-bebas text-sm md:text-base"
                    aria-label={v4 ? "Show the v3 stack" : "Show the v4 stack"}
                >
                    <motion.span
                        className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full"
                        style={{ background: v4 ? RED : NAVY }}
                        animate={{ left: v4 ? "calc(50% + 0px)" : "4px" }}
                        transition={{ duration: 0.35, ease: easing }}
                    />
                    <span className={`relative z-10 px-3 transition-colors ${v4 ? "text-black/60" : "text-white"}`}>v3</span>
                    <span className={`relative z-10 px-3 transition-colors ${v4 ? "text-white" : "text-black/60"}`}>v4</span>
                </button>
            </div>

            <ul className="space-y-2">
                {rows.map((r, i) => {
                    const Old = r.from.icon;
                    const New = r.to.icon;
                    return (
                        <li key={r.to.label} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 sm:gap-2 md:gap-4">
                            {/* old */}
                            <span
                                className={`relative min-w-0 flex items-center gap-1.5 sm:gap-2 rounded-lg px-2 sm:px-2.5 py-2 text-[10px] sm:text-[11px] md:text-sm leading-tight font-finger transition-all duration-500 ${
                                    v4 ? "bg-black/5 text-black/35" : "bg-white text-black shadow-sm"
                                }`}
                                style={{ transitionDelay: `${i * 80}ms` }}
                            >
                                <Old className="shrink-0" />
                                <span className="min-w-0 break-words">{r.from.label}</span>
                                {/* hand-drawn strike-through */}
                                <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-2 w-[calc(100%-16px)]">
                                    <motion.path
                                        d="M2 6 C 30 3, 60 8, 98 4"
                                        fill="none"
                                        stroke={RED}
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        animate={{ pathLength: v4 ? 1 : 0 }}
                                        transition={{ delay: v4 ? i * 0.08 : 0, duration: 0.35 }}
                                    />
                                </svg>
                            </span>

                            {/* arrow */}
                            <svg viewBox="0 0 40 16" className="w-5 sm:w-7 md:w-10 h-4" aria-hidden="true">
                                <motion.path
                                    d="M2 9 C 12 3, 24 13, 34 8 M28 3 L35 8 L28 13"
                                    fill="none"
                                    stroke={v4 ? RED : "rgba(0,0,0,0.25)"}
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    animate={{ pathLength: v4 ? 1 : 0.35 }}
                                    transition={{ delay: v4 ? 0.15 + i * 0.08 : 0, duration: 0.4 }}
                                />
                            </svg>

                            {/* new */}
                            <AnimatePresence mode="wait" initial={false}>
                                {v4 ? (
                                    <motion.span
                                        key="new"
                                        className="min-w-0 flex items-center gap-1.5 sm:gap-2 rounded-lg px-2 sm:px-2.5 py-2 text-[10px] sm:text-[11px] md:text-sm leading-tight font-finger bg-white shadow-md"
                                        style={{ boxShadow: `inset 3px 0 0 ${r.to.color}, 0 4px 12px rgba(0,0,0,0.08)` }}
                                        initial={{ opacity: 0, scale: 0.7, rotate: -4 }}
                                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        transition={{ delay: 0.25 + i * 0.08, duration: 0.45, ease: spring }}
                                    >
                                        <New className="shrink-0" style={{ color: r.to.color }} />
                                        <span className="min-w-0 break-words text-black">{r.to.label}</span>
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="blank"
                                        className="min-w-0 rounded-lg px-2 sm:px-2.5 py-2 text-[10px] sm:text-[11px] md:text-sm leading-tight font-finger border border-dashed border-black/20 text-black/30"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        ?
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

/* Internship work as sticky notes, grouped by tabs */
const NoteBoard = ({ areas }) => {
    const [active, setActive] = useState(areas[0].id);
    const area = areas.find((a) => a.id === active);

    return (
        <div className="mt-6">
            <div className="flex flex-wrap gap-2" role="tablist">
                {areas.map((a) => {
                    const on = a.id === active;
                    return (
                        <button
                            key={a.id}
                            type="button"
                            role="tab"
                            aria-selected={on}
                            onClick={() => setActive(a.id)}
                            className={`relative font-finger text-xs md:text-sm px-3 py-1.5 rounded-full transition-colors ${
                                on ? "text-white" : "text-black/70 bg-black/5 hover:bg-black/10"
                            }`}
                        >
                            {on && (
                                <motion.span
                                    layoutId="note-tab"
                                    className="absolute inset-0 rounded-full"
                                    style={{ background: RED }}
                                    transition={{ duration: 0.35, ease: easing }}
                                />
                            )}
                            <span className="relative">
                                {a.label} <span className={on ? "text-white/70" : "text-black/40"}>({a.items.length})</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-4" role="tabpanel">
                <AnimatePresence mode="popLayout">
                    {area.items.map((item, i) => {
                        const tilt = ((i * 37) % 7) - 3;
                        return (
                            <motion.div
                                key={`${active}-${item}`}
                                className="relative rounded-sm p-3 pt-5 min-h-[84px] md:min-h-[100px] shadow-[0_6px_14px_rgba(0,0,0,0.1)] font-finger text-[11px] md:text-sm text-black/85 leading-snug"
                                style={{ background: NOTE_COLORS[i % NOTE_COLORS.length] }}
                                initial={{ opacity: 0, y: -24, rotate: tilt * 3 }}
                                animate={{ opacity: 1, y: 0, rotate: tilt }}
                                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
                                transition={{ delay: i * 0.05, duration: 0.5, ease: spring }}
                                whileHover={{ rotate: 0, scale: 1.05, zIndex: 2 }}
                            >
                                <span
                                    aria-hidden="true"
                                    className="absolute left-1/2 top-1.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full shadow"
                                    style={{ background: i % 2 ? NAVY : RED }}
                                />
                                {item}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export const Experience = () => {
    const timelineRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: timelineRef, offset: ["start 75%", "end 75%"] });
    const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

    return (
        <section className="relative min-h-screen bg-[#faf8f4] overflow-x-hidden">
            {/* faint canvas texture */}
            <img src="/bg-white.png" alt="" className="fixed inset-0 w-full h-full object-cover opacity-40 pointer-events-none" />

            <div className="relative max-w-5xl mx-auto px-4 md:px-8 pt-24 md:pt-28 pb-10">
                {/* header */}
                <motion.h1
                    className="font-bebas text-black leading-[0.85] text-[64px] sm:text-[100px] md:text-[140px]"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: easing }}
                >
                    <span style={{ color: RED }}>e</span>xperience
                </motion.h1>
                <motion.p
                    className="font-finger text-black/70 text-sm md:text-xl mt-2 max-w-xl"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.8, ease: easing }}
                >
                    Where the sketches turned into <Brushed>shipped work</Brushed>.
                </motion.p>
                <motion.div
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm font-finger text-xs md:text-sm text-black/80"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5, ease: spring }}
                >
                    <span className="relative flex w-2.5 h-2.5">
                        <span className="absolute inset-0 rounded-full animate-ping" style={{ background: RED, opacity: 0.5 }} />
                        <span className="relative w-2.5 h-2.5 rounded-full" style={{ background: RED }} />
                    </span>
                    now: {FULL_TIME.role} @ {FULL_TIME.company} · freelancing on the side
                </motion.div>
            </div>

            {/* timeline */}
            <div ref={timelineRef} className="relative max-w-5xl mx-auto px-4 md:px-8">
                {/* brush line that paints itself as you scroll */}
                <div className="absolute left-[31px] md:left-[71px] top-2 bottom-24 w-[5px] rounded-full bg-black/10" aria-hidden="true">
                    <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{ background: RED, scaleY: lineScale, transformOrigin: "top" }}
                    />
                </div>

                {/* 1. Full time */}
                <Chapter date={FULL_TIME.period} current>
                    <RoleHeader
                        role={FULL_TIME.role}
                        company={FULL_TIME.company}
                        period={FULL_TIME.period}
                        tags={FULL_TIME.tags}
                        extra={<Stamp>now</Stamp>}
                    />

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <h3 className="font-bebas text-2xl md:text-4xl leading-none" style={{ color: NAVY }}>
                            {FULL_TIME.project.name}
                        </h3>
                        <span className="relative overflow-hidden font-finger text-[10px] md:text-xs px-2.5 py-1 rounded-full text-white" style={{ background: NAVY }}>
                            <motion.span
                                aria-hidden="true"
                                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                animate={{ x: ["-120%", "260%"] }}
                                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <span className="relative">{FULL_TIME.project.status}</span>
                        </span>
                    </div>
                    <p className="font-finger text-black/75 text-xs md:text-base mt-2 max-w-3xl">{FULL_TIME.project.summary}</p>

                    <MigrationBoard rows={FULL_TIME.migration} />

                    <div className="mt-7 grid md:grid-cols-[1.4fr_1fr] gap-6 md:gap-10">
                        <div>
                            <p className="font-bebas text-xl md:text-2xl text-black">what I&apos;m building</p>
                            <ul className="mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-2">
                                {FULL_TIME.building.map((b, i) => (
                                    <motion.li
                                        key={b}
                                        className="flex items-start gap-2 font-finger text-xs md:text-sm text-black/80"
                                        initial={{ opacity: 0, x: -8 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.05, duration: 0.4 }}
                                    >
                                        <FaCheck className="mt-0.5 shrink-0 text-[10px] md:text-xs" style={{ color: RED }} />
                                        {b}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <p className="font-bebas text-xl md:text-2xl text-black">also got my hands on</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {FULL_TIME.exposure.map((e, i) => (
                                    <motion.span
                                        key={e}
                                        className="font-finger text-[11px] md:text-sm px-3 py-1 rounded-full border-2 border-dashed border-black/20 text-black/75"
                                        initial={{ opacity: 0, scale: 0.7 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.06, duration: 0.4, ease: spring }}
                                    >
                                        {e}
                                    </motion.span>
                                ))}
                            </div>
                        </div>
                    </div>
                </Chapter>

                {/* 2. Internship */}
                <Chapter date={INTERNSHIP.period}>
                    <RoleHeader
                        role={INTERNSHIP.role}
                        company={INTERNSHIP.company}
                        period={INTERNSHIP.period}
                        extra={<Stamp>completed</Stamp>}
                    />
                    <p className="font-finger text-black/75 text-xs md:text-base mt-4 max-w-3xl">{INTERNSHIP.summary}</p>

                    <div className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-2 md:gap-4">
                        {INTERNSHIP.stats.map((s, i) => (
                            <motion.div
                                key={s.label}
                                className="rounded-xl bg-[#faf8f4] p-2 sm:p-3 md:p-4 text-center"
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.5, ease: easing }}
                            >
                                <div className="font-bebas text-3xl md:text-5xl leading-none" style={{ color: RED }}>
                                    {s.value}
                                </div>
                                <div className="font-finger text-[10px] md:text-sm text-black/65 mt-1 leading-tight">{s.label}</div>
                            </motion.div>
                        ))}
                    </div>

                    <NoteBoard areas={INTERNSHIP.areas} />

                    <p className="font-finger text-xs md:text-sm text-black/55 mt-6">
                        → converted to a full-time role in Sep 2026
                    </p>
                </Chapter>

                {/* 3. Freelance */}
                <Chapter date={FREELANCE.period}>
                    <RoleHeader
                        role={FREELANCE.role}
                        company={FREELANCE.company}
                        period={FREELANCE.period}
                        extra={<Stamp>ongoing</Stamp>}
                    />
                    <p className="font-finger text-black/75 text-xs md:text-base mt-4 max-w-3xl">{FREELANCE.summary}</p>
                    <Link
                        to="/projects"
                        className="inline-block mt-5 font-finger text-sm md:text-base text-white px-5 py-2 rounded-full shadow-lg hover:scale-105 transition-transform"
                        style={{ background: RED }}
                    >
                        see the work →
                    </Link>
                </Chapter>
            </div>

            {/* next chapter */}
            <div className="relative max-w-5xl mx-auto px-4 md:px-8 pb-24 text-center">
                <p className="font-finger text-black/50 text-sm md:text-base">the next page is still blank...</p>
                <Link to="/contact" className="inline-block mt-2 font-bebas text-3xl md:text-5xl text-black hover:opacity-80 transition-opacity">
                    let&apos;s <Brushed>sketch it together</Brushed> →
                </Link>
            </div>
        </section>
    );
};
