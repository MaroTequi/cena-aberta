import { useCallback, useEffect, useRef } from "react";
import { useHoliday } from "./holiday";
export function useHolidayFrame() {
  const ref = useRef<HTMLIFrameElement>(null);
  const { enabled } = useHoliday();
  const apply = useCallback(() => {
    const root = ref.current?.contentDocument?.documentElement;
    if (root) root.dataset.christmas = enabled ? "on" : "off";
  }, [enabled]);
  useEffect(apply, [apply]);
  return { ref, apply };
}
