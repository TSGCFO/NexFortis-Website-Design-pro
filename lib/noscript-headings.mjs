// Demotes <h1> elements that live inside <noscript> blocks to <p>.
//
// Why this exists:
// The SPA shell (index.html) carries a <noscript> fallback with its own
// <h1>. That is correct for the bare shell, where it is the only heading a
// no-JavaScript visitor sees. But the prerender step serialises the whole
// document, so every prerendered page ends up with TWO <h1> elements in its
// raw HTML: the page's real heading inside #root, plus the fallback's.
// Site-audit tools read the raw HTML and report "multiple H1 tags" on every
// page.
//
// Running this over prerendered output keeps the fallback block (and its
// links) intact while leaving exactly one <h1> per page. The shell itself is
// never passed through here, so it keeps its single fallback heading.
//
// Attributes on the heading (for example an inline style) are preserved, so
// the fallback looks the same to a no-JavaScript visitor.
export function demoteNoscriptHeadings(html) {
  if (!html || typeof html !== "string") return html;
  return html.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, (block) =>
    block
      .replace(/<h1(\s[^>]*)?>/gi, (_match, attrs = "") => `<p${attrs}>`)
      .replace(/<\/h1\s*>/gi, "</p>"),
  );
}
