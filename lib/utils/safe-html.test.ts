import { test } from "node:test";
import assert from "node:assert/strict";
import { safeHtml } from "./safe-html";
import { safeLink } from "./safe-link";

test("keeps ordinary formatting", () => {
  const html = "<h3>What you get</h3><p>A <strong>clean</strong> build.</p><ul><li>One</li></ul>";
  assert.equal(safeHtml(html), html);
});
test("removes anything that can run", () => {
  const out = safeHtml('<p onclick="x()">Hi</p><script>alert(1)</script><img src=x onerror=alert(1)><iframe src="//e"></iframe><a href="javascript:alert(1)">go</a><svg onload=alert(1)>');
  assert.doesNotMatch(out, /script|onclick|onerror|onload|iframe|javascript:|<img|<svg/i);
  assert.match(out, /Hi/);
});
test("outside links open safely", () => {
  assert.match(safeHtml('<a href="https://example.com">x</a>'), /rel="noopener noreferrer nofollow"/);
});
test("empty input", () => {
  assert.equal(safeHtml(null), "");
});
test("file links must be web addresses", () => {
  assert.equal(safeLink("https://files.example/a.zip"), "https://files.example/a.zip");
  for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "", null]) assert.equal(safeLink(bad), undefined);
});
