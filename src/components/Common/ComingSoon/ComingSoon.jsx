import { motion } from "framer-motion";
import { Link } from "react-router-dom";

/* Placeholder for sections that don't have a page yet. */
export const ComingSoon = ({ title }) => (
    <section className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center bg-white">
        <motion.h1
            className="font-bebas text-black text-[60px] md:text-[120px] leading-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
            {title}
        </motion.h1>
        <p className="font-finger text-[#e60000] text-lg md:text-2xl">
            Still drying on the canvas... check back soon.
        </p>
        <Link to="/" className="font-finger text-sm underline underline-offset-4 text-black/70">
            back home
        </Link>
    </section>
);
