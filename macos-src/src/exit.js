// Framed by the portfolio: ask the parent to close. Opened directly: go back to it.
export function exitToPortfolio() {
  if (window.parent !== window) window.parent.postMessage({ type: "desktop:exit" }, window.location.origin);
  else window.location.href = "../index.html";
}
