import { useHolidayFrame } from "./holiday-frame.web";
import { useState } from "react";
import { origin } from "./data";
import { isolateReviews } from "./review-document";
import { Copy } from "./ui";

export default function ReviewHistory() {
  const { ref, apply } = useHolidayFrame();
  const [error, setError] = useState(false);
  return (
    <>
      {error && <Copy>Abra o histórico no site para ler as resenhas.</Copy>}
      <iframe
        ref={ref}
        title="Histórico de resenhas"
        src={origin + "/resenhas"}
        style={{ width: "100%", height: "100%", flex: 1, border: 0 }}
        onLoad={(event) => {
          try {
            apply();
            const doc = event.currentTarget.contentDocument;
            if (!doc) return;
            if (!isolateReviews(doc)) {
              const observer = new MutationObserver(() => {
                if (isolateReviews(doc)) observer.disconnect();
              });
              observer.observe(doc.body, { childList: true, subtree: true });
            }
          } catch {
            setError(true);
          }
        }}
      />
    </>
  );
}
