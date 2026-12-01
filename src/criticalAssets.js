import PROJECTS from "./data/projects.json";

/*
 * Which images each page needs before its intro animation can start.
 * The loader waits for these (downloaded AND decoded) before showing the site.
 *
 * Keep the "/", "/about" and "/skills" lists in sync with the small inline
 * script in index.html, which starts these downloads before any JS has loaded.
 */
const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

export const criticalImagesFor = (pathname) => {
    const path = pathname.replace(/\/+$/, "") || "/";
    switch (path) {
        case "/":
            return isDesktop()
                ? ["/hero.webp", "/hero-color.webp", "/brush.svg", "/avatar-pixel.webp"]
                : ["/hero-mobile.webp", "/hero-mobile-color.webp", "/brush.svg", "/avatar-pixel.webp"];
        case "/about":
            return ["/bg-white.webp", "/bg-color.webp", "/about-hero-eyes-closed.webp"];
        case "/skills":
            return ["/bg-white.webp", "/bg-color.webp"];
        case "/projects":
            return PROJECTS.slice(0, 1).map((p) => p.mainImage);
        default:
            return [];
    }
};

// everything else the site shows, fetched quietly once the first page is up
export const LATER_IMAGES = [
    "/hero.webp",
    "/hero-color.webp",
    "/hero-mobile.webp",
    "/hero-mobile-color.webp",
    "/brush.svg",
    "/avatar-pixel.webp",
    "/bg-white.webp",
    "/bg-color.webp",
    "/about-hero.webp",
    "/about-hero-eyes-closed.webp",
    "/about-hero-down.webp",
];

/** download + decode one image; resolves even on error so nothing hangs */
export const loadImage = (src, priority = "auto") =>
    new Promise((resolve) => {
        const img = new Image();
        img.fetchPriority = priority;
        img.decoding = "async";
        img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(resolve);
        img.onerror = resolve;
        img.src = src;
    });

/** fetch the rest one after another at low priority, so they never compete with what's on screen */
export const loadLater = async (skip = []) => {
    for (const src of LATER_IMAGES) {
        if (!skip.includes(src)) await loadImage(src, "low");
    }
};
