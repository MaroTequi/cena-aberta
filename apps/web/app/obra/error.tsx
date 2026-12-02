"use client";

import Link from "next/link";

export default function ObraError({ retry }: { retry: () => void }) {
  return (
    <main
      className="wrap"
      style={{ minHeight: "100dvh", paddingBlock: "3rem", color: "var(--text)", background: "var(--bg)" }}
    >
      <section className="panel" aria-labelledby="obra-error-title">
        <h1 id="obra-error-title">Não foi possível carregar esta obra</h1>
        <p>Tente abrir a ficha novamente em instantes.</p>
        <div className="row">
          <button type="button" className="primary" onClick={retry}>
            Tentar novamente
          </button>
          <Link href="/">Voltar ao catálogo</Link>
        </div>
      </section>
    </main>
  );
}
