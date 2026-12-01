import { motion, useInView } from "framer-motion";
import { useMemo, useRef } from "react";
import { FaInstagram, FaLinkedinIn, FaGithub } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import CONTRIB from "./contributions.json";

const RED = "#e60000";
const easing = [0.16, 1, 0.3, 1];

// leave url "" to show the card as "coming soon"
const SOCIALS = [
    {
        name: "LinkedIn",
        handle: "Sayantan Sen",
        note: "work, wins and the occasional long post",
        url: "https://www.linkedin.com/in/sayantan-sen-b53bba253/",
        icon: FaLinkedinIn,
        color: "#0A66C2",
    },
    {
        name: "GitHub",
        handle: "Sayantansen123",
        note: "where the code lives",
        url: "https://github.com/Sayantansen123",
        icon: FaGithub,
        color: "#181717",
    },
    {
        name: "Instagram",
        handle: "@sayantan0709",
        note: "life outside the editor",
        url: "https://www.instagram.com/sayantan0709/",
        icon: FaInstagram,
        color: "linear-gradient(135deg, #f58529, #dd2a7b 50%, #8134af)",
    },
    {
        name: "LeetCode",
        handle: "coming soon",
        note: "problem solving, one submission at a time",
        url: "",
        icon: SiLeetcode,
        color: "#FFA116",
    },
];

/* ------------------------------------------------------------------ */
/*  Social tile: brand colour floods in from the corner on hover       */
/* ------------------------------------------------------------------ */
const SocialTile = ({ s, index }) => {
    const Icon = s.icon;
    const live = Boolean(s.url);
    const Tag = live ? "a" : "div";
    return (
        <motion.div
            initial={{ opacity: 0, y: 30, rotate: index % 2 ? 1.5 : -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.08, duration: 0.7, ease: easing }}
        >
            <Tag
                {...(live ? { href: s.url, target: "_blank", rel: "noreferrer" } : { "aria-disabled": true })}
                className={`group relative block overflow-hidden rounded-2xl bg-white border border-black/10 p-5 md:p-7 min-h-[170px] md:min-h-[210px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] transition-transform duration-300 ${
                    live ? "hover:-translate-y-1" : "opacity-70"
                }`}
            >
                {/* paint flood */}
                {live && (
                    <span
                        aria-hidden="true"
                        className="absolute -left-1/4 -bottom-1/2 w-[160%] aspect-square rounded-full scale-0 group-hover:scale-100 transition-transform duration-500 ease-out origin-bottom-left"
                        style={{ background: s.color }}
                    />
                )}

                <div className="relative flex items-start justify-between">
                    <span className="font-bebas text-black/25 group-hover:text-white/50 text-lg transition-colors duration-300">
                        0{index + 1}
                    </span>
                    <span className="font-finger text-xs md:text-sm text-black/40 group-hover:text-white/80 transition-colors duration-300">
                        {live ? "open ↗" : "soon"}
                    </span>
                </div>

                <div className="relative mt-5 md:mt-8 flex items-end gap-4">
                    <span
                        className="shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-xl flex items-center justify-center text-white text-2xl md:text-3xl transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"
                        style={{ background: s.color }}
                    >
                        <Icon />
                    </span>
                    <div className="min-w-0">
                        <p className="font-bebas text-black group-hover:text-white text-3xl md:text-5xl leading-none transition-colors duration-300">
                            {s.name}
                        </p>
                        <p className="font-finger text-sm md:text-base text-black/70 group-hover:text-white truncate transition-colors duration-300">
                            {s.handle}
                        </p>
                    </div>
                </div>
                <p className="relative mt-3 font-finger text-[11px] md:text-xs text-black/45 group-hover:text-white/75 transition-colors duration-300">
                    {s.note}
                </p>
            </Tag>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
/*  Contribution graph, repainted in the site's red                    */
/* ------------------------------------------------------------------ */
const LEVELS = ["#efe9df", "#ffc2c2", "#ff7d7d", "#ec2b2b", "#a80000"];
// column where each month label starts (read from the original graph)
const MONTHS = [
    ["Jan", 0], ["Feb", 5], ["Mar", 9], ["Apr", 14], ["May", 18], ["Jun", 22],
    ["Jul", 27], ["Aug", 31], ["Sep", 36], ["Oct", 40], ["Nov", 44], ["Dec", 49],
];

const ContributionGraph = () => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.3 });
    const weeks = CONTRIB.weeks;

    const stats = useMemo(() => {
        const days = weeks.flat().filter((v) => v >= 0);
        let best = 0;
        let run = 0;
        for (const v of days) {
            run = v > 0 ? run + 1 : 0;
            best = Math.max(best, run);
        }
        return { active: days.filter((v) => v > 0).length, best };
    }, [weeks]);

    return (
        <div ref={ref} className={`contrib ${inView ? "contrib-in" : ""}`}>
            <div className="overflow-x-auto pb-2 -mx-1 px-1">
                <div className="inline-block min-w-max">
                    {/* months */}
                    <div className="relative h-5 ml-8 font-finger text-[10px] md:text-xs text-black/50">
                        {MONTHS.map(([m, c]) => (
                            <span key={m} className="absolute" style={{ left: `calc(${c} * var(--cell-step))` }}>
                                {m}
                            </span>
                        ))}
                    </div>
                    <div className="flex">
                        {/* weekday labels */}
                        <div className="w-8 flex flex-col font-finger text-[10px] md:text-xs text-black/50" style={{ gap: "var(--cell-gap)" }}>
                            {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                                <span key={i} className="leading-none flex items-center" style={{ height: "var(--cell)" }}>
                                    {d}
                                </span>
                            ))}
                        </div>
                        {/* cells */}
                        <div className="flex" style={{ gap: "var(--cell-gap)" }}>
                            {weeks.map((week, w) => (
                                <div key={w} className="flex flex-col" style={{ gap: "var(--cell-gap)" }}>
                                    {week.map((lvl, d) => (
                                        <span
                                            key={d}
                                            className="contrib-cell block rounded-[3px]"
                                            style={{
                                                width: "var(--cell)",
                                                height: "var(--cell)",
                                                background: lvl < 0 ? "transparent" : LEVELS[lvl],
                                                "--d": `${(w * 0.018 + d * 0.012).toFixed(3)}s`,
                                            }}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-6">
                    <p className="font-finger text-xs md:text-sm text-black/60">
                        <span className="font-bebas text-2xl md:text-3xl text-black mr-1.5">{stats.active}</span>
                        active days
                    </p>
                    <p className="font-finger text-xs md:text-sm text-black/60">
                        <span className="font-bebas text-2xl md:text-3xl text-black mr-1.5">{stats.best}</span>
                        day best streak
                    </p>
                </div>
                <div className="flex items-center gap-1.5 font-finger text-[10px] md:text-xs text-black/50">
                    less
                    {LEVELS.map((c) => (
                        <span key={c} className="w-3 h-3 rounded-[3px]" style={{ background: c }} />
                    ))}
                    more
                </div>
            </div>
        </div>
    );
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export const Contact = () => (
    <section className="relative min-h-screen bg-[#faf8f4] overflow-x-hidden">
        <div className="relative max-w-6xl mx-auto px-4 md:px-8 pt-24 md:pt-28 pb-20">
            <motion.p
                className="font-finger text-black/55 text-sm md:text-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
            >
                the canvas is yours now
            </motion.p>
            <motion.h1
                className="font-bebas text-black leading-[0.85] text-[72px] sm:text-[110px] md:text-[160px]"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease: easing }}
            >
                let&apos;s <span style={{ color: RED }}>c</span>onnect
            </motion.h1>
            <motion.p
                className="font-finger text-black/70 text-sm md:text-xl mt-2 max-w-xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.7, ease: easing }}
            >
                Find me around the internet. DMs are open for projects, ideas, or just a hello.
            </motion.p>

            {/* socials */}
            <div className="mt-10 md:mt-14 grid sm:grid-cols-2 gap-4 md:gap-6">
                {SOCIALS.map((s, i) => (
                    <SocialTile key={s.name} s={s} index={i} />
                ))}
            </div>

            {/* github activity */}
            <motion.div
                className="mt-12 md:mt-16 rounded-2xl bg-white border border-black/10 p-5 md:p-8 shadow-[0_4px_14px_rgba(0,0,0,0.06)]"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: easing }}
            >
                <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
                    <div>
                        <h2 className="font-bebas text-black text-4xl md:text-5xl leading-none">
                            <span style={{ color: RED }}>g</span>ithub activity
                        </h2>
                        <p className="font-finger text-xs md:text-sm text-black/55 mt-1">
                            a year of commits, painted square by square, before I joined Digitap AI
                        </p>
                    </div>
                    <a
                        href="https://github.com/Sayantansen123"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 font-finger text-xs md:text-sm text-white px-4 py-2 rounded-full bg-[#181717] hover:scale-105 transition-transform"
                    >
                        <FaGithub /> see it on GitHub
                    </a>
                </div>
                <ContributionGraph />
            </motion.div>

            <p className="mt-16 text-center font-finger text-xs md:text-sm text-black/40">
                © {new Date().getFullYear()} Sayantan Sen · painted with code
            </p>
        </div>
    </section>
);
