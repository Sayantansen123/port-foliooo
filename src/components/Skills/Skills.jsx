import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useReducer, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPlay, FaRedo, FaLayerGroup, FaHandPointer } from "react-icons/fa";
import { SKILLS, GROUPS, FINAL, BASE_GROUPS, membersOf } from "./skillsData";

const RED = "#e60000";
const NAVY = "#29274D";
const easing = [0.16, 1, 0.3, 1];
const spring = [0.34, 1.56, 0.64, 1];

/* ------------------------------------------------------------------ */
/*  Game state                                                         */
/* ------------------------------------------------------------------ */
const NODES = Object.fromEntries([
    ...SKILLS.map((s) => [s.id, { ...s, kind: "skill" }]),
    ...GROUPS.map((g) => [g.id, { ...g, kind: "group" }]),
]);
const ALL_IDS = Object.keys(NODES);
const PHASE = Object.fromEntries(ALL_IDS.map((id, i) => [id, i * 1.7]));

// each chain is one "string": the three base stacks, then the final 4-way stack
const SIZES = {
    ...Object.fromEntries(BASE_GROUPS.map((g) => [g, membersOf(g).length])),
    stack: GROUPS.length,
};

const chainOf = (id) => (NODES[id].kind === "skill" ? NODES[id].group : "stack");
const isComplete = (st, key) => st.chains[key].length === SIZES[key];

const initialState = {
    chains: { frontend: [], backend: [], devops: [], stack: [] },
    merged: { frontend: false, backend: false, devops: false, stack: false },
    security: false,
    revealed: false,
    last: null,
};

function reducer(state, action) {
    switch (action.type) {
        case "CLICK": {
            const node = NODES[action.id];
            if (!node) return state;
            const key = chainOf(action.id);
            if (key === "stack" && !state.security) return state;
            if (key === "stack" && node.id !== "security" && !state.merged[node.id]) return state;
            if (state.merged[key]) return state;
            const chain = state.chains[key];
            if (chain.includes(action.id) || chain.length >= SIZES[key]) return state;
            return {
                ...state,
                chains: { ...state.chains, [key]: [...chain, action.id] },
                last: action.id,
            };
        }
        case "MERGE":
            return {
                ...state,
                merged: { ...state.merged, [action.key]: true },
                last: state.last && chainOf(state.last) === action.key ? null : state.last,
            };
        case "SECURITY":
            return { ...state, security: true };
        case "REVEAL":
            return { ...state, revealed: true };
        case "RESET":
            return initialState;
        default:
            return state;
    }
}

// where a node wants to be right now (fractions of the board)
const targetOf = (id, st) => {
    const node = NODES[id];
    if (node.kind === "skill") {
        if (isComplete(st, node.group)) return NODES[node.group];
        return node;
    }
    if (isComplete(st, "stack")) return FINAL;
    return node;
};

// a slack string hanging between two points
const sag = (a, b) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const s = Math.min(60, d * 0.18);
    return `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + s} ${b.x} ${b.y}`;
};

/* ------------------------------------------------------------------ */
/*  Hint: a hand taps one skill, drags a thread to the next, taps it    */
/* ------------------------------------------------------------------ */
const HINT_FROM = NODES.html;
const HINT_TO = NODES.css;
const HINT_LOOP = 3.4; // seconds per demo
const HINT_TIMES = [0, 0.12, 0.2, 0.28, 0.62, 0.7, 0.78, 0.92, 1]; // appear, tap, drag, tap, fade

const ThreadHint = () => {
    const fx = HINT_FROM.x * 100, fy = HINT_FROM.y * 100;
    const tx = HINT_TO.x * 100, ty = HINT_TO.y * 100;
    const loop = { duration: HINT_LOOP, times: HINT_TIMES, repeat: Infinity, ease: "easeInOut", delay: 1.2 };

    return (
        <motion.div
            className="absolute inset-0 z-[12] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            aria-hidden="true"
        >
            {/* the thread being pulled from HTML to CSS */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <motion.line
                    x1={fx}
                    y1={fy}
                    x2={tx}
                    y2={ty}
                    stroke={RED}
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                        pathLength: [0, 0, 0, 0, 1, 1, 1, 1, 0],
                        opacity: [0, 0, 0, 1, 1, 1, 1, 0, 0],
                    }}
                    transition={loop}
                />
            </svg>

            {/* tap ripples on each skill */}
            {[
                { x: fx, y: fy, times: [0, 0.12, 0.2, 0.3, 1], at: [0, 0, 1, 0, 0] },
                { x: tx, y: ty, times: [0, 0.62, 0.7, 0.8, 1], at: [0, 0, 1, 0, 0] },
            ].map((r, i) => (
                <motion.span
                    key={i}
                    className="absolute w-16 h-16 md:w-20 md:h-20 -ml-8 -mt-8 md:-ml-10 md:-mt-10 rounded-full border-[3px]"
                    style={{ left: `${r.x}%`, top: `${r.y}%`, borderColor: RED }}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [0.4, 0.4, 0.9, 1.3, 1.3], opacity: r.at }}
                    transition={{ ...loop, times: r.times }}
                />
            ))}

            {/* the hand (fingertip sits on the skill) */}
            <motion.div
                className="absolute"
                initial={{ left: `${fx}%`, top: `${fy}%`, opacity: 0 }}
                animate={{
                    left: [`${fx}%`, `${fx}%`, `${fx}%`, `${fx}%`, `${tx}%`, `${tx}%`, `${tx}%`, `${tx}%`, `${fx}%`],
                    top: [`${fy}%`, `${fy}%`, `${fy}%`, `${fy}%`, `${ty}%`, `${ty}%`, `${ty}%`, `${ty}%`, `${fy}%`],
                    opacity: [0, 1, 1, 1, 1, 1, 1, 0, 0],
                }}
                transition={loop}
            >
                <motion.span
                    className="block -ml-[9px] mt-1"
                    animate={{ scale: [1.15, 1, 0.82, 1, 1, 0.82, 1, 1, 1.15] }}
                    transition={loop}
                >
                    <FaHandPointer className="w-7 h-7 md:w-9 md:h-9 text-[#29274D] drop-shadow-[0_3px_4px_rgba(0,0,0,0.3)]" style={{ stroke: "#fff", strokeWidth: 18 }} />
                </motion.span>
                <span className="absolute -left-6 top-11 md:left-10 md:top-8 whitespace-nowrap font-finger text-[11px] md:text-sm bg-white text-black/80 px-2.5 py-1 rounded-full shadow-md">
                    tap skills that belong together
                </span>
            </motion.div>
        </motion.div>
    );
};

/* ------------------------------------------------------------------ */
export const Skills = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [state, dispatch] = useReducer(reducer, initialState);
    const [autoplay, setAutoplay] = useState(false);
    const [touched, setTouched] = useState(false); // has the visitor tapped a skill yet?
    const [flood, setFlood] = useState(null); // { x, y } where the red paint starts

    const boardRef = useRef(null);
    const stateRef = useRef(state);
    const posRef = useRef({});
    const nodeEls = useRef({});
    const pathEls = useRef({});
    const liveRef = useRef(null);
    const pointerRef = useRef(null);
    const autoTimers = useRef([]);

    useEffect(() => {
        stateRef.current = state;
    }, [state]);

    /* --- merges, Security appearing, final reveal --- */
    const pending = Object.keys(SIZES)
        .filter((k) => isComplete(state, k) && !state.merged[k])
        .join(",");
    useEffect(() => {
        if (!pending) return;
        const ts = pending.split(",").map((key) => setTimeout(() => dispatch({ type: "MERGE", key }), 700));
        return () => ts.forEach(clearTimeout);
    }, [pending]);

    const needSecurity = BASE_GROUPS.every((g) => state.merged[g]) && !state.security;
    useEffect(() => {
        if (!needSecurity) return;
        const t = setTimeout(() => dispatch({ type: "SECURITY" }), 900);
        return () => clearTimeout(t);
    }, [needSecurity]);

    const needReveal = state.merged.stack && !state.revealed;
    useEffect(() => {
        if (!needReveal) return;
        const t = setTimeout(() => dispatch({ type: "REVEAL" }), 500);
        return () => clearTimeout(t);
    }, [needReveal]);

    /* --- animation loop: floating nodes + strings follow them --- */
    useEffect(() => {
        let raf;
        const start = performance.now();
        const tick = (now) => {
            const board = boardRef.current;
            if (board) {
                const W = board.clientWidth;
                const H = board.clientHeight;
                const t = (now - start) / 1000;
                const st = stateRef.current;
                const pts = {};

                for (const id of ALL_IDS) {
                    const tgt = targetOf(id, st);
                    let p = posRef.current[id];
                    if (!p) p = posRef.current[id] = { x: tgt.x, y: tgt.y };
                    p.x += (tgt.x - p.x) * 0.07;
                    p.y += (tgt.y - p.y) * 0.07;
                    const amp = NODES[id].kind === "skill" ? 7 : 4;
                    const x = p.x * W + Math.sin(t * 0.9 + PHASE[id]) * amp;
                    const y = p.y * H + Math.cos(t * 0.7 + PHASE[id] * 1.3) * amp;
                    pts[id] = { x, y };
                    const el = nodeEls.current[id];
                    if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
                }

                for (const key of Object.keys(st.chains)) {
                    const c = st.chains[key];
                    for (let i = 1; i < c.length; i++) {
                        const el = pathEls.current[`${c[i - 1]}>${c[i]}`];
                        if (el) el.setAttribute("d", sag(pts[c[i - 1]], pts[c[i]]));
                    }
                }

                // loose end of the string follows the cursor
                const live = liveRef.current;
                if (live) {
                    const ptr = pointerRef.current;
                    if (st.last && ptr && !isComplete(st, chainOf(st.last))) {
                        live.setAttribute("d", sag(pts[st.last], ptr));
                        live.style.opacity = "0.6";
                    } else {
                        live.style.opacity = "0";
                    }
                }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    /* --- autoplay: plays the whole thing, no clicks allowed meanwhile --- */
    const clearAuto = () => {
        autoTimers.current.forEach(clearTimeout);
        autoTimers.current = [];
    };
    useEffect(() => clearAuto, []);

    // next chapter: red paint floods from the button, then the Experience page
    const goToExperience = (e) => {
        if (flood) return;
        const r = e.currentTarget.getBoundingClientRect();
        setFlood({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        autoTimers.current.push(setTimeout(() => navigate("/experience", { state: { fromPaint: true } }), 1000));
    };

    const reset = () => {
        clearAuto();
        setAutoplay(false);
        posRef.current = {};
        dispatch({ type: "RESET" });
    };

    const runAutoplay = () => {
        reset();
        setTouched(true);
        setAutoplay(true);
        const at = (ms, fn) => autoTimers.current.push(setTimeout(fn, ms));
        let t = 700;
        for (const g of BASE_GROUPS) {
            for (const s of membersOf(g)) {
                at(t, () => dispatch({ type: "CLICK", id: s.id }));
                t += 420;
            }
            t += 1300; // let the stack merge
        }
        t += 1200; // Security shows up
        for (const g of GROUPS) {
            at(t, () => dispatch({ type: "CLICK", id: g.id }));
            t += 550;
        }
        at(t + 1800, () => setAutoplay(false));
    };

    const handleClick = (id) => {
        if (autoplay) return;
        setTouched(true); // the hand hint goes away for good
        dispatch({ type: "CLICK", id });
    };

    const handlePointerMove = (e) => {
        const r = boardRef.current.getBoundingClientRect();
        pointerRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    /* --- derived UI bits --- */
    const anyProgress = Object.values(state.chains).some((c) => c.length > 0);
    const connected = new Set(Object.values(state.chains).flat());
    const hint = !state.security
        ? "Tie the threads — click the skills that belong together."
        : "A new skill just joined: Security. Now tie all four together.";

    const chips = state.security
        ? [{ key: "stack", label: "Full Stack" }]
        : BASE_GROUPS.map((g) => ({ key: g, label: NODES[g].label }));

    return (
        <section className="relative h-svh overflow-hidden bg-[#faf8f4] select-none">
            {/* backgrounds: B&W canvas, colour floods in on the reveal */}
            <img src="/bg-white.webp" alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
            <motion.img
                src="/bg-color.webp"
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: state.revealed ? 0.85 : 0 }}
                transition={{ duration: 1.6, ease: easing }}
            />

            {/* header */}
            <div className="absolute top-0 inset-x-0 z-20 pt-6 md:pt-8 px-16 text-center pointer-events-none">
                <motion.h1
                    className="font-bebas text-black text-4xl md:text-6xl leading-none"
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: easing }}
                >
                    my <span style={{ color: RED }}>s</span>kills
                </motion.h1>
                <AnimatePresence mode="wait">
                    {!state.revealed && (
                        <motion.p
                            key={hint}
                            className="font-finger text-black/70 text-xs md:text-lg mt-1"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.4 }}
                        >
                            {hint}
                        </motion.p>
                    )}
                </AnimatePresence>
                {!state.revealed && (
                    <div className="mt-2 flex justify-center gap-2 flex-wrap">
                        {chips.map((c) => {
                            const done = state.merged[c.key];
                            return (
                                <span
                                    key={c.key}
                                    className="font-finger text-[10px] md:text-xs px-2 py-0.5 rounded-full border transition-colors duration-300"
                                    style={{
                                        borderColor: done ? RED : "rgba(0,0,0,0.2)",
                                        background: done ? RED : "rgba(255,255,255,0.7)",
                                        color: done ? "#fff" : "#000",
                                    }}
                                >
                                    {c.label} {state.chains[c.key].length}/{SIZES[c.key]}
                                </span>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* board */}
            <div
                ref={boardRef}
                className={`absolute inset-0 ${autoplay ? "pointer-events-none" : ""}`}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => { pointerRef.current = null; }}
            >
                {/* strings */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                    <path ref={liveRef} fill="none" stroke={RED} strokeWidth="2" strokeDasharray="4 6" strokeLinecap="round" style={{ opacity: 0 }} />
                    {Object.entries(state.chains).map(([key, chain]) =>
                        state.merged[key]
                            ? null
                            : chain.slice(1).map((id, i) => {
                                  const k = `${chain[i]}>${id}`;
                                  return (
                                      <motion.path
                                          key={k}
                                          ref={(el) => { pathEls.current[k] = el; }}
                                          fill="none"
                                          stroke={RED}
                                          strokeWidth="2.5"
                                          strokeLinecap="round"
                                          initial={{ pathLength: 0 }}
                                          animate={{ pathLength: 1 }}
                                          transition={{ duration: 0.35, ease: "easeOut" }}
                                      />
                                  );
                              })
                    )}
                </svg>

                {/* skill bubbles */}
                {SKILLS.map((s, i) => {
                    const merged = state.merged[s.group];
                    const on = connected.has(s.id);
                    const Icon = s.icon;
                    return (
                        <div
                            key={s.id}
                            ref={(el) => { nodeEls.current[s.id] = el; }}
                            className="absolute left-0 top-0 z-10 will-change-transform"
                        >
                            <motion.button
                                type="button"
                                onClick={() => handleClick(s.id)}
                                disabled={merged}
                                aria-pressed={on}
                                aria-label={s.label}
                                className="flex flex-col items-center gap-1"
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: merged ? 0 : 1, scale: merged ? 0 : 1 }}
                                transition={{ delay: merged ? 0 : 0.2 + i * 0.04, duration: 0.5, ease: spring }}
                                whileHover={merged ? undefined : { scale: 1.12 }}
                                whileTap={merged ? undefined : { scale: 0.92 }}
                            >
                                <span
                                    className="flex items-center justify-center rounded-full bg-white w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 text-xl sm:text-2xl lg:text-3xl transition-shadow duration-300"
                                    style={{
                                        color: s.color,
                                        boxShadow: on
                                            ? `0 0 0 3px ${RED}, 0 8px 20px rgba(230,0,0,0.25)`
                                            : "0 6px 16px rgba(0,0,0,0.12)",
                                    }}
                                >
                                    <Icon />
                                </span>
                                <span className="font-finger text-[9px] sm:text-xs text-black/80 whitespace-nowrap">{s.label}</span>
                            </motion.button>
                        </div>
                    );
                })}

                {/* first-visit hint: a hand ties HTML to CSS until the visitor taps a skill */}
                <AnimatePresence>{!touched && !autoplay && <ThreadHint />}</AnimatePresence>

                {/* stack nodes (Frontend, Backend, DevOps, then Security) */}
                {GROUPS.map((g) => {
                    const visible = g.id === "security" ? state.security : state.merged[g.id];
                    if (!visible) return null;
                    const gone = state.merged.stack;
                    const on = connected.has(g.id);
                    const Icon = g.icon;
                    const members = g.id === "security" ? [] : membersOf(g.id);
                    return (
                        <div
                            key={g.id}
                            ref={(el) => { nodeEls.current[g.id] = el; }}
                            className="absolute left-0 top-0 z-[15] will-change-transform"
                        >
                            <motion.button
                                type="button"
                                onClick={() => handleClick(g.id)}
                                disabled={!state.security || gone}
                                aria-pressed={on}
                                aria-label={g.label}
                                className="relative flex flex-col items-center"
                                initial={{ opacity: 0, scale: 0, rotate: -8 }}
                                animate={{ opacity: gone ? 0 : 1, scale: gone ? 0 : 1, rotate: 0 }}
                                transition={{ duration: 0.6, ease: spring }}
                                whileHover={state.security && !gone ? { scale: 1.08 } : undefined}
                                whileTap={state.security && !gone ? { scale: 0.95 } : undefined}
                            >
                                <span
                                    className="flex items-center gap-2 rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 text-white font-bebas text-xl sm:text-3xl lg:text-4xl leading-none transition-shadow duration-300"
                                    style={{
                                        background: NAVY,
                                        boxShadow: on
                                            ? `0 0 0 3px ${RED}, 0 10px 24px rgba(230,0,0,0.3)`
                                            : "0 10px 24px rgba(0,0,0,0.25)",
                                    }}
                                >
                                    <Icon className="text-base sm:text-2xl" />
                                    {g.label}
                                </span>
                                {members.length > 0 && (
                                    <span className="hidden sm:flex gap-1.5 mt-1.5">
                                        {members.map((m) => (
                                            <m.icon key={m.id} className="text-sm" style={{ color: m.color }} />
                                        ))}
                                    </span>
                                )}
                                {g.id === "security" && (
                                    <motion.span
                                        className="absolute -top-3 -right-3 font-finger text-[10px] text-white px-1.5 rounded-full"
                                        style={{ background: RED }}
                                        initial={{ scale: 0 }}
                                        animate={{ scale: [0, 1.3, 1] }}
                                        transition={{ delay: 0.4, duration: 0.5 }}
                                    >
                                        new!
                                    </motion.span>
                                )}
                            </motion.button>
                        </div>
                    );
                })}
            </div>

            {/* final reveal */}
            <AnimatePresence>
                {state.revealed && (
                    <motion.div
                        className="absolute inset-0 z-30 flex items-center justify-center px-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="w-full max-w-3xl text-center rounded-2xl border border-white/30 bg-white/85 p-6 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
                            initial={{ scale: 0.3, opacity: 0, rotate: -4 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            transition={{ duration: 0.8, ease: spring }}
                        >
                            <FaLayerGroup className="mx-auto text-3xl md:text-4xl" style={{ color: RED }} />
                            <p className="font-finger text-black/70 text-sm md:text-lg mt-2">everything, tied together:</p>
                            <h2 className="font-bebas text-black leading-[0.9] text-5xl sm:text-7xl md:text-8xl mt-1">
                                Full Stack <span style={{ color: RED }}>Developer</span>
                            </h2>

                            <div className="mt-5 flex flex-wrap justify-center gap-2 md:gap-3">
                                {SKILLS.map((s, i) => (
                                    <motion.span
                                        key={s.id}
                                        title={s.label}
                                        className="flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-white shadow text-base md:text-xl"
                                        style={{ color: s.color }}
                                        initial={{ scale: 0, y: 10 }}
                                        animate={{ scale: 1, y: 0 }}
                                        transition={{ delay: 0.5 + i * 0.05, duration: 0.4, ease: spring }}
                                    >
                                        <s.icon />
                                    </motion.span>
                                ))}
                            </div>

                            <p className="font-finger text-black/80 text-xs md:text-base mt-5">
                                Frontend, backend, DevOps and security: the full picture, painted end to end.
                            </p>

                            <div className="mt-6 flex justify-center gap-3 flex-wrap">
                                <button
                                    type="button"
                                    onClick={goToExperience}
                                    className="font-finger text-white text-sm md:text-base px-5 py-2 rounded-full shadow-lg hover:scale-105 transition-transform"
                                    style={{ background: RED }}
                                >
                                    next: my experience →
                                </button>
                                <button
                                    type="button"
                                    onClick={reset}
                                    className="font-finger text-black text-sm md:text-base px-5 py-2 rounded-full border-2 border-black/20 bg-white/70 hover:bg-white transition-colors"
                                >
                                    play again
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* controls */}
            {!state.revealed && (
                <div className="absolute bottom-4 md:bottom-6 inset-x-0 z-20 flex justify-center gap-2 px-4">
                    <motion.button
                        type="button"
                        onClick={runAutoplay}
                        disabled={autoplay}
                        className="flex items-center gap-2 font-finger text-white text-xs md:text-sm px-4 py-2 rounded-full shadow-lg disabled:opacity-80"
                        style={{ background: autoplay ? NAVY : RED }}
                        whileHover={autoplay ? undefined : { scale: 1.05 }}
                        whileTap={autoplay ? undefined : { scale: 0.95 }}
                    >
                        {autoplay ? (
                            <motion.span
                                animate={{ opacity: [1, 0.4, 1] }}
                                transition={{ duration: 1.2, repeat: Infinity }}
                            >
                                building it for you...
                            </motion.span>
                        ) : (
                            <>
                                <FaPlay className="text-[10px]" /> watch it build
                            </>
                        )}
                    </motion.button>
                    {anyProgress && !autoplay && (
                        <motion.button
                            type="button"
                            onClick={reset}
                            className="flex items-center gap-2 font-finger text-black text-xs md:text-sm px-4 py-2 rounded-full border-2 border-black/20 bg-white/80"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                        >
                            <FaRedo className="text-[10px]" /> reset
                        </motion.button>
                    )}
                </div>
            )}

            {/* leaving for the Experience page */}
            {flood && (
                <motion.div
                    className="fixed inset-0 z-[80]"
                    style={{ background: RED }}
                    initial={{ clipPath: `circle(0px at ${flood.x}px ${flood.y}px)` }}
                    animate={{ clipPath: `circle(150vmax at ${flood.x}px ${flood.y}px)` }}
                    transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
                />
            )}

            {/* arriving from the About page's red paint flood */}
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
