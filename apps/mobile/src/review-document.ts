/** Keep the site's review cards, ordering, spoiler controls and empty state together. */
export const reviewSelector =
  'section[aria-labelledby="monthly-reviews-heading"]';
export const reviewStyles = [
  `body *:not(:has(${reviewSelector})):not(${reviewSelector}):not(${reviewSelector} *) { display:none !important; }`,
  `body,body *:has(${reviewSelector}) { margin:0 !important; padding:0 !important; width:100% !important; max-width:none !important; min-height:0 !important; display:block !important; }`,
  `${reviewSelector} {margin:0!important; border:0!important; border-radius:0!important; min-height:100vh;}`,
].join("\n");

export function isolateReviews(doc: Document) {
  if (!doc.querySelector(reviewSelector)) return false;
  if (!doc.getElementById("app-reviews-style")) {
    const style = doc.createElement("style");
    style.id = "app-reviews-style";
    style.textContent = reviewStyles;
    doc.head.appendChild(style);
  }
  return true;
}
