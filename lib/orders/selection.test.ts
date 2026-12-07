import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSelection } from "./selection";

const gig = { id: "g1", seller_id: "s1", status: "active" };
const pkg = { id: "p1", gig_id: "g1" };
const extras = [
  { id: "e1", gig_id: "g1", title: "Fast delivery", price: "30.00", is_active: true },
  { id: "e2", gig_id: "g1", title: "Old add-on", price: "10.00", is_active: false },
  { id: "e9", gig_id: "other", title: "Someone else's", price: "5.00", is_active: true },
];
const run = (ids: unknown, over: Partial<{ gig: typeof gig; pkg: typeof pkg; buyerId: string }> = {}) =>
  checkSelection({ gig, pkg, extras, buyerId: "b1", requested: ids, ...over });

test("prices come from the database, never from the request", () => {
  const r = run([{ id: "e1", title: "free money", price: -500 }]);
  assert.ok(r.ok);
  assert.deepEqual(r.extras, [{ id: "e1", title: "Fast delivery", price: 30 }]);
  assert.equal(r.extrasTotal, 30);
});

test("the same extra sent twice is charged once", () => {
  const r = run([{ id: "e1" }, { id: "e1" }]);
  assert.ok(r.ok);
  assert.equal(r.extrasTotal, 30);
});

test("unknown, inactive or foreign extras are refused", () => {
  for (const id of ["nope", "e2", "e9"]) assert.equal(run([{ id }]).ok, false, id);
});

test("no extras is fine", () => {
  for (const v of [undefined, []]) assert.ok(run(v).ok);
});

test("a package from another gig is refused", () => {
  assert.equal(run([], { pkg: { id: "p9", gig_id: "other" } }).ok, false);
});

test("a gig that is not active is refused", () => {
  assert.equal(run([], { gig: { ...gig, status: "paused" } }).ok, false);
});

test("sellers cannot order their own gig", () => {
  assert.equal(run([], { buyerId: "s1" }).ok, false);
});

test("a malformed list is refused", () => {
  for (const v of ["e1", 5, [null], [{}]]) assert.equal(run(v).ok, false, JSON.stringify(v));
});
