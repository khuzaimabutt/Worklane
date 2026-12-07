import { test } from "node:test";
import assert from "node:assert/strict";
import { safeRedirect } from "./safe-redirect";

test("keeps paths on this site, query included", () => {
  assert.equal(safeRedirect("/messages?with=abc"), "/messages?with=abc");
});
test("refuses anything that would leave the site", () => {
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "evil", "/\t/evil.example", null, ""]) {
    assert.equal(safeRedirect(bad), "/dashboard", String(bad));
  }
});
