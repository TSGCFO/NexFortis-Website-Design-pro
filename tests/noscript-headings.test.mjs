import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { demoteNoscriptHeadings } from "../lib/noscript-headings.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

const countH1 = (html) => (html.match(/<h1[\s>]/gi) ?? []).length;

test("demoteNoscriptHeadings turns a noscript <h1> into a <p> and keeps its attributes", () => {
  const html = `<body><div id="root"><h1 class="hero">Rush Delivery</h1></div><noscript><div><h1 style="font-size:28px;font-weight:700;">Portal</h1><p>Needs JS</p></div></noscript></body>`;
  const out = demoteNoscriptHeadings(html);
  assert.equal(countH1(out), 1);
  assert.ok(out.includes(`<h1 class="hero">Rush Delivery</h1>`));
  assert.ok(out.includes(`<p style="font-size:28px;font-weight:700;">Portal</p>`));
  assert.ok(out.includes(`<p>Needs JS</p>`));
});

test("demoteNoscriptHeadings leaves headings outside <noscript> untouched", () => {
  const html = `<body><div id="root"><h1>One</h1><h2>Two</h2></div></body>`;
  assert.equal(demoteNoscriptHeadings(html), html);
});

test("demoteNoscriptHeadings handles a bare <h1> and several noscript blocks", () => {
  const html = `<noscript><h1>A</h1></noscript><main><h1>Real</h1></main><noscript><H1 id="x">B</H1></noscript>`;
  const out = demoteNoscriptHeadings(html);
  assert.equal(countH1(out), 1);
  assert.ok(out.includes("<p>A</p>"));
  assert.ok(out.includes(`<p id="x">B</p>`));
});

test("demoteNoscriptHeadings does not touch other noscript content such as links", () => {
  const html = `<noscript><h1>A</h1><ul><li><a href="/catalog">Browse our services</a></li></ul></noscript>`;
  const out = demoteNoscriptHeadings(html);
  assert.ok(out.includes(`<a href="/catalog">Browse our services</a>`));
});

test("demoteNoscriptHeadings returns non-string input unchanged", () => {
  assert.equal(demoteNoscriptHeadings(undefined), undefined);
  assert.equal(demoteNoscriptHeadings(""), "");
});

test("qb-portal shell: a prerendered page built from index.html ends up with exactly one <h1>", async () => {
  const shell = await fs.readFile(
    path.join(here, "..", "artifacts", "qb-portal", "index.html"),
    "utf8",
  );
  // The shell on its own must keep its single fallback heading.
  assert.equal(countH1(shell), 1);
  // Simulate what prerender writes: the page's own heading inside #root.
  const page = shell.replace(
    '<div id="root"></div>',
    '<div id="root"><main><h1>Service Catalog</h1></main></div>',
  );
  assert.equal(countH1(page), 2);
  const out = demoteNoscriptHeadings(page);
  assert.equal(countH1(out), 1);
  assert.ok(out.includes("<h1>Service Catalog</h1>"));
});
