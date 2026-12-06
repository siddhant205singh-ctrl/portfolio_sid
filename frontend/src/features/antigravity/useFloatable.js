import { useEffect } from "react";
import { useAntiGravity } from "./useAntiGravity";

/**
 * Registers a ref element as floatable in Wingardium anti-gravity mode
 * and notifies the engine if mounted while gravity is already suspended.
 */
export function useFloatable(ref, { depth, disabled = false } = {}) {
  const { isActive, notifyFloatableMounted } = useAntiGravity();

  useEffect(() => {
    const el = ref?.current;
    if (!el) return undefined;

    if (disabled) {
      delete el.dataset.floatable;
      delete el.dataset.floatDepth;
      return undefined;
    }

    el.dataset.floatable = "true";
    if (depth !== undefined) {
      el.dataset.floatDepth = String(depth);
    }

    if (isActive) {
      notifyFloatableMounted();
    }

    return () => {
      delete el.dataset.floatable;
      delete el.dataset.floatDepth;
    };
  }, [ref, depth, disabled, isActive, notifyFloatableMounted]);
}
