"use client";

import { useSearchParams } from "next/navigation";
import { useRef, type ReactNode } from "react";

export function ReviewCarousel({ children }: { children: ReactNode[] }) {
  const page = Number(useSearchParams().get("pagina"));
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const last = children.length - 1;
  const current = Number.isSafeInteger(page) && page > 0 ? Math.min(page - 1, last) : 0;
  const firstIndicator = Math.max(0, current - 2);
  const lastIndicator = Math.min(last, current + 2);

  function select(index: number) {
    if (index === current) return;
    const url = new URL(window.location.href);
    if (index === 0) url.searchParams.delete("pagina");
    else url.searchParams.set("pagina", String(index + 1));
    window.history.replaceState(null, "", url);
  }

  return (
    <div aria-label="Resenhas do mês" role="region" aria-roledescription="carrossel">
      <div
        style={{ touchAction: "pan-y pinch-zoom" }}
        onPointerDown={(event) => {
          start.current =
            event.isPrimary && event.pointerType !== "mouse"
              ? { x: event.clientX, y: event.clientY, id: event.pointerId }
              : null;
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(event) => {
          const origin = start.current;
          start.current = null;
          if (!origin || origin.id !== event.pointerId) return;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
            select(Math.max(0, Math.min(last, current + (dx < 0 ? 1 : -1))));
          }
        }}
      >
        {children[current]}
      </div>
      {last > 0 && (
        <nav aria-label="Páginas de resenhas" className="review-pages">
          {Array.from({ length: lastIndicator - firstIndicator + 1 }, (_, index) => {
            const page = firstIndicator + index;
            return (
              <button
                type="button"
                key={page}
                aria-label={`Página ${page + 1} de ${last + 1}`}
                aria-current={page === current ? "page" : undefined}
                onClick={() => select(page)}
              >
                {page + 1}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
