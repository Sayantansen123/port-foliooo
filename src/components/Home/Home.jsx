import { motion } from 'framer-motion'
import { BoardTeaser } from './BoardTeaser'
import { useIsDesktop } from '../../hooks/useMediaQuery'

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

export const Home = () => {
    const isDesktop = useIsDesktop()

    return (
        <section className="relative h-svh overflow-hidden bg-white">

            <div className="absolute inset-0 pointer-events-none">
                {/* only the hero for this screen size is mounted */}
                {isDesktop ? (
                <div className="flex h-full w-full justify-center items-center relative">
                    {/* B&W Base */}
                    <img
                        src="/hero.webp"
                        fetchPriority="high"
                        decoding="async"
                        alt="Hero"
                        className="w-[min(max(50vw,800px),92vw,105svh)] object-cover"
                    />

                    {/* Color Overlay with Paint Stroke Reveal */}
                    <motion.div
                        className="absolute inset-0 flex justify-center items-center pointer-events-none"
                        initial={{ clipPath: "inset(100% 100% 50% 100%)" }}
                        animate={{ clipPath: "inset(0 0 0 0)" }}
                        transition={{
                            duration: 3,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <img
                            src="/hero-color.webp"
                        fetchPriority="high"
                        decoding="async"
                            alt="Hero Color"
                            className="w-[min(max(50vw,800px),92vw,105svh)] object-cover"
                            style={{
                                WebkitMaskImage: "url('/brush.svg')",
                                WebkitMaskSize: "90%",
                                WebkitMaskRepeat: "no-repeat",
                                WebkitMaskPosition: "center",
                                maskImage: "url('/brush.svg')",
                                maskSize: "90%",
                                maskRepeat: "no-repeat",
                                maskPosition: "center",
                            }}
                        />
                    </motion.div>
                </div>
                ) : (
                <div className="flex h-full w-full items-center justify-center relative">
                    {/* B&W Base */}
                    <img
                        src="/hero-mobile.webp"
                        fetchPriority="high"
                        decoding="async"
                        alt="Hero"
                        className="w-[min(100%,1031px,80svh)] object-cover"
                    />

                    {/* Color Overlay with Paint Stroke Reveal */}
                    <motion.div
                        className="absolute inset-0 flex justify-center items-center pointer-events-none"
                        initial={{ clipPath: "inset(100% 100% 50% 100%)" }}
                        animate={{ clipPath: "inset(0 0 0 0)" }}
                        transition={{
                            duration: 3,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                    >
                        <img
                            src="/hero-mobile-color.webp"
                        fetchPriority="high"
                        decoding="async"
                            alt="Hero Color"
                            className="w-[min(100%,1031px,80svh)] object-cover"
                            style={{
                                WebkitMaskImage: "url('/brush.svg')",
                                WebkitMaskSize: "90%",
                                WebkitMaskRepeat: "no-repeat",
                                WebkitMaskPosition: "center",
                                maskImage: "url('/brush.svg')",
                                maskSize: "90%",
                                maskRepeat: "no-repeat",
                                maskPosition: "center",
                            }}
                        />
                    </motion.div>
                </div>
                )}
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none w-full">
                <motion.h1
                    className="outline-text text-[60px] md:text-[120px] lg:text-[250px] font-black uppercase leading-none flex flex-wrap justify-start text-left"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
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

            {/* Clickable polaroid on the corkboard → About */}
            <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                {isDesktop ? (
                    <div className="relative w-[min(max(50vw,800px),92vw,105svh)] aspect-[1159/912]">
                        <BoardTeaser variant="desktop" />
                    </div>
                ) : (
                    <div className="relative w-[min(100%,1031px,80svh)] aspect-[1031/1024]">
                        <BoardTeaser variant="mobile" />
                    </div>
                )}
            </div>

        </section>
    )
}
