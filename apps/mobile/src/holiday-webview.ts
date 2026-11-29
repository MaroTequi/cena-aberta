import { useEffect, useRef } from "react";
import type { WebView } from "react-native-webview";
import { holidayScript, useHoliday } from "./holiday";
export function useHolidayWebView() {
  const ref = useRef<WebView<unknown>>(null);
  const { enabled } = useHoliday();
  const script = holidayScript(enabled);
  useEffect(() => {
    ref.current?.injectJavaScript(script);
  }, [script]);
  return { ref, script };
}

