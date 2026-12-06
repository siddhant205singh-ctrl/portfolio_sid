import { createContext, useContext } from "react";

export const AntiGravityContext = createContext(null);

/**
 * Access global Wingardium anti-gravity state, toggles, and registration helpers.
 */
export function useAntiGravity() {
  const ctx = useContext(AntiGravityContext);
  if (!ctx) {
    return {
      isActive: false,
      isSettling: false,
      reducedMotion: false,
      isTouchDevice: false,
      soundEnabled: false,
      toast: null,
      showHint: false,
      announcement: "",
      activate: () => {},
      deactivate: () => {},
      toggle: () => {},
      toggleSound: () => {},
      dismissHint: () => {},
      notifyFloatableMounted: () => {},
    };
  }
  return ctx;
}
