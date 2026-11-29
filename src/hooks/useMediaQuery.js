import { useSyncExternalStore } from "react";

/**
 * true while the CSS media query matches. Used to render only the layout
 * that is visible, instead of mounting both and hiding one with CSS
 * (hidden elements would still be animated in JavaScript).
 */
export const useMediaQuery = (query, serverValue = false) =>
    useSyncExternalStore(
        (cb) => {
            const mq = window.matchMedia(query);
            mq.addEventListener("change", cb);
            return () => mq.removeEventListener("change", cb);
        },
        () => window.matchMedia(query).matches,
        () => serverValue
    );

export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)", true);
