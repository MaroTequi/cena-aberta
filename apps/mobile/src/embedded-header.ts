export type AccountPageProps = {
  uri: string;
  title: string;
  feedbackOnly?: boolean;
};

const embeddedHeaderCss =
  "header.top, .feedback-dock, :root[data-christmas] body::before { display: none !important; }";
const feedbackCss = `
  body > :not(.feedback-dock, dialog) { display: none !important; }
  body:not(:has(.feedback-trigger))::after {
    display: block;
    padding: 24px;
    content: "Carregando formulário…";
  }
  body > .feedback-dock {
    position: static;
    display: flex !important;
    justify-content: center;
    margin: 24px;
  }
  .feedback-dock .feedback-admin-link { display: none; }
  .feedback-dock .feedback-trigger span { display: inline; }
`;

function openFeedback(doc: Document) {
  const button = doc.querySelector<HTMLButtonElement>(".feedback-trigger");
  button?.click();
  return !!button;
}

export function hideEmbeddedHeader(doc: Document, feedbackOnly = false) {
  if (!doc.head || doc.getElementById("mobile-hide-site-header")) return;
  const style = doc.createElement("style");
  style.id = "mobile-hide-site-header";
  style.textContent = embeddedHeaderCss + (feedbackOnly ? feedbackCss : "");
  doc.head.appendChild(style);
  if (feedbackOnly && !openFeedback(doc)) {
    const observer = new MutationObserver(() => {
      if (openFeedback(doc)) observer.disconnect();
    });
    observer.observe(doc.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 15000);
  }
}

export function embeddedHeaderScript(feedbackOnly = false, openForm = false) {
  return `(function(){
  if (${openForm}) {
    function openFeedback(){
      const button = document.querySelector(".feedback-trigger");
      if (!button) return false;
      button.click();
      return true;
    }
    if (!openFeedback() && document.body) {
      const observer = new MutationObserver(function(){ if (openFeedback()) observer.disconnect(); });
      observer.observe(document.body, {childList:true, subtree:true});
      setTimeout(function(){ observer.disconnect(); }, 15000);
    }
  }
  if (!document.head || document.getElementById("mobile-hide-site-header")) return;
  const style = document.createElement("style");
  style.id = "mobile-hide-site-header";
  style.textContent = ${JSON.stringify(embeddedHeaderCss + (feedbackOnly ? feedbackCss : ""))};
  document.head.appendChild(style);
})();true;`;
}
