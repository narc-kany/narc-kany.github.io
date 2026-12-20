// Framed by the portfolio: ask the parent to close. Opened directly: go back to it.
export function exitToPortfolio() {
  if (window.parent !== window) window.parent.postMessage({ type: "desktop:exit" }, window.location.origin);
  else window.location.href = "../index.html";
}

/** Leave for one section of the main page, by its address ("blogs", "projects", …). */
export function exitToSection(section) {
  if (window.parent !== window) window.parent.postMessage({ type: "desktop:exit", section }, window.location.origin);
  else window.location.href = `../index.html#${section}`;
}
