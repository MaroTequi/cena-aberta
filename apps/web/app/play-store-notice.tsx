"use client";

import { useState, useSyncExternalStore } from "react";
import styles from "./play-store-notice.module.css";

const subscribe = () => () => {};
const listed = process.env.NEXT_PUBLIC_GOOGLE_PLAY_LISTED === "true";
const listing = "https://play.google.com/store/apps/details?id=br.com.cenaaberta.mobile";

function isEligibleBrowser() {
  const agent = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/i.test(agent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return window.top === window && !ios && !/; wv\)/i.test(agent) && !("ReactNativeWebView" in window);
}

export function PlayStoreNotice() {
  const eligible = useSyncExternalStore(subscribe, isEligibleBrowser, () => false);
  const [dismissed, setDismissed] = useState(false);
  if (!eligible || dismissed) return null;

  return (
    <aside className={styles.notice} aria-label="Aplicativo Android">
      {listed ? (
        <a href={listing}>Instalar o Cena Aberta para Android na Google Play</a>
      ) : (
        <span>O app para Android ainda não está disponível na Google Play.</span>
      )}
      <button type="button" onClick={() => setDismissed(true)} aria-label="Fechar aviso de instalação">
        Fechar
      </button>
    </aside>
  );
}
