export type AccountPageProps = {
  uri: string;
  title: string;
};

export const embeddedHeaderCss =
  "header.top, :root[data-christmas] body::before { display: none !important; }";

export function hideEmbeddedHeader(doc: Document) {
  if (!doc.head || doc.getElementById("mobile-hide-site-header")) return;
  const style = doc.createElement("style");
  style.id = "mobile-hide-site-header";
  style.textContent = embeddedHeaderCss;
  doc.head.appendChild(style);
}

export const embeddedHeaderScript = `(function(){
  if (!document.head || document.getElementById("mobile-hide-site-header")) return;
  const style = document.createElement("style");
  style.id = "mobile-hide-site-header";
  style.textContent = ${JSON.stringify(embeddedHeaderCss)};
  document.head.appendChild(style);
})();true;`;
