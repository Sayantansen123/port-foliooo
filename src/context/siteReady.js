import { createContext, useContext } from "react";

/**
 * true once the first-load bird loader has completely gone (its exit
 * animation finished). Page intros wait for it so they never play
 * hidden behind the loader. Defaults to true for any later navigation.
 */
export const SiteReadyContext = createContext(true);
export const useSiteReady = () => useContext(SiteReadyContext);
