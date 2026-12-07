import { test } from "node:test";
import assert from "node:assert/strict";
import { isOwnerAdmin, isCronCall } from "./access";

const list = "Owner@Example.com, second@example.com";

test("admin needs the flag and a place on the owner's list", () => {
  assert.equal(isOwnerAdmin("owner@example.com", true, list), true);
  assert.equal(isOwnerAdmin("owner@example.com", false, list), false);
  assert.equal(isOwnerAdmin("someone@example.com", true, list), false);
});
test("with no list, nobody is admin", () => {
  for (const l of [undefined, "", " , "]) assert.equal(isOwnerAdmin("owner@example.com", true, l), false);
  assert.equal(isOwnerAdmin(undefined, true, list), false);
});
test("the published demo accounts are never admin", () => {
  assert.equal(isOwnerAdmin("admin@worklane.test", true, "admin@worklane.test"), false);
});
test("cron calls need a configured secret", () => {
  assert.equal(isCronCall("Bearer s3cret", "s3cret"), true);
  assert.equal(isCronCall("Bearer undefined", undefined), false);
  assert.equal(isCronCall("Bearer ", ""), false);
  assert.equal(isCronCall(null, "s3cret"), false);
});
