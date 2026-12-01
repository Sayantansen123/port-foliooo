import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { BoardTeaser } from './BoardTeaser'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { useSiteReady } from '../../context/siteReady'
import { loadImage } from '../../criticalAssets'

const text = "Sayantan Sen."

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.06,
            delayChildren: 0.3,
        },
    },
}

const letterVariants = {
    hidden: {
        opacity: 0,
        y: 20,
        scale: 0.8,
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            damping: 20,
            stiffness: 150,
        },
    },
}

const HIDDEN_CLIP = { clipPath: "inset(100% 100% 50% 100%)" }
const SHOWN_CLIP = { clipPath: "inset(0% 0% 0% 0%)" }
const BRUSH_MASK = {
    WebkitMaskImage: "url('/brush.svg')",
    WebkitMaskSize: "90%",
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskImage: "url('/brush.svg')",
    maskSize: "90%",
    maskRepeat: "no-repeat",
    maskPosition: "center",
}

const HEROES = {
    desktop: { base: "/hero.webp", color: "/hero-color.webp", width: "w-[min(max(50vw,800px),92vw,105svh)]", aspect: "aspect-[1159/912]" },
    mobile: { base: "/hero-mobile.webp", color: "/hero-mobile-color.webp", width: "w-[min(100%,1031px,80svh)]", aspect: "aspect-[1031/1024]" },
}

// resolves once the <img> is downloaded AND decoded (never rejects)
const whenDrawable = (img) => (img?.decode ? img.decode().catch(() => {}) : Promise.resolve())

export const Home = () => {
    const isDesktop = useIsDesktop()
    const hero = HEROES[isDesktop ? "desktop" : "mobile"]
    const siteReady = useSiteReady() // the first-load loader has fully gone
    const baseRef = useRef(null)
    const colorRef = useRef(null)
    const [assetsReady, setAssetsReady] = useState(false)

    // wait until both hero images and the brush mask can actually be drawn
    useEffect(() => {
        let cancelled = false
        const ready = Promise.all([whenDrawable(baseRef.current), whenDrawable(colorRef.current), loadImage("/brush.svg", "high")])
        const safety = new Promise((r) => setTimeout(r, 10000)) // never wait forever
        Promise.race([ready, safety]).then(() => {
            if (!cancelled) setAssetsReady(true)
        })
        return () => {
            cancelled = true
        }
    }, [hero.color])

    // everything starts together, in view, with the images ready
    const go = siteReady && assetsReady

    return (
        <section className="relative h-svh overflow-hidden bg-white">

            <div className="absolute inset-0 pointer-events-none">
                {/* only the hero for this screen size is mounted */}
                <div className="flex h-full w-full justify-center items-center relative">
                    {/* B&W base */}
                    <img
                        ref={baseRef}
                        src={hero.base}
                        fetchPriority="high"
                        alt="Hero"
                        className={`${hero.width} object-cover`}
                    />

                    {/* colour overlay, painted in with the brush stroke */}
                    <motion.div
                        className="absolute inset-0 flex justify-center items-center pointer-events-none"
                        initial={HIDDEN_CLIP}
                        animate={go ? SHOWN_CLIP : HIDDEN_CLIP}
                        transition={{
                            duration: 3,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <img
                            ref={colorRef}
                            src={hero.color}
                            fetchPriority="high"
                            alt="Hero Color"
                            className={`${hero.width} object-cover`}
                            style={BRUSH_MASK}
                        />
                    </motion.div>
                </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none w-full">
                <motion.h1
                    className="outline-text text-[60px] md:text-[120px] lg:text-[250px] font-black uppercase leading-none flex flex-wrap justify-start text-left"
                    variants={containerVariants}
                    initial="hidden"
                    animate={go ? "visible" : "hidden"}
                >
                    {text.split("").map((char, i) => (
                        char === " " ? (
                            <div key={i} className="w-full" />
                        ) : (
                            <motion.span
                                key={i}
                                variants={letterVariants}
                                className="inline-block"
                            >
                                {char}
                            </motion.span>
                        )
                    ))}
                </motion.h1>
            </div>

            {/* clickable polaroid on the corkboard → About (its own timing starts when the intro does) */}
            {go && (
                <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                    <div className={`relative ${hero.width} ${hero.aspect}`}>
                        <BoardTeaser variant={isDesktop ? "desktop" : "mobile"} />
                    </div>
                </div>
            )}

        </section>
    )
}
