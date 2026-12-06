import { forwardRef, useRef } from "react";
import { useFloatable } from "./useFloatable";

/**
 * Reusable wrapper component making any element weightless, draggable,
 * and throwable during Wingardium anti-gravity mode.
 */
const Floatable = forwardRef(function Floatable(
  { as: Component = "div", depth, disabled = false, children, ...props },
  forwardedRef
) {
  const localRef = useRef(null);

  const setRefs = (node) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  useFloatable(localRef, { depth, disabled });

  return (
    <Component
      ref={setRefs}
      data-floatable={disabled ? undefined : "true"}
      data-float-depth={depth !== undefined && !disabled ? depth : undefined}
      {...props}
    >
      {children}
    </Component>
  );
});

export default Floatable;
