import { test } from "node:test";
import assert from "node:assert/strict";
import { initialStory, money, receiptLines, reduce, type Action, type Story } from "./order-story";

const run = (...actions: Action[]): Story => actions.reduce(reduce, initialStory);
const lines = (s: Story) => receiptLines(s).map((l) => `${l.label} ${l.value}`);
const full: Action[] = [{ type: "choose", pkg: "standard" }, { type: "accept" }, { type: "deliver" }, { type: "release" }];

test("money for the standard package", () => {
  assert.deepEqual(money("standard"), { price: 200, buyerFee: 11, held: 211, commission: 40, sellerGets: 160 });
});

test("accept and release do nothing out of order", () => {
  assert.deepEqual(run({ type: "accept" }), initialStory);
  assert.equal(run({ type: "choose", pkg: "basic" }, { type: "release" }).phase, "offered");
  assert.equal(run({ type: "choose", pkg: "basic" }, { type: "accept" }, { type: "release" }).phase, "held");
});

test("package can change while offered but not once money is held", () => {
  assert.equal(run({ type: "choose", pkg: "basic" }, { type: "choose", pkg: "premium" }).pkg, "premium");
  assert.equal(run({ type: "choose", pkg: "basic" }, { type: "accept" }, { type: "choose", pkg: "premium" }).pkg, "basic");
});

test("a second accept or release changes nothing", () => {
  const held = run({ type: "choose", pkg: "standard" }, { type: "accept" });
  assert.equal(reduce(held, { type: "accept" }), held);
  const done = run(...full);
  assert.equal(done.phase, "released");
  assert.equal(reduce(done, { type: "release" }), done);
});

test("reset starts over", () => {
  assert.deepEqual(run(...full, { type: "reset" }), initialStory);
});

test("receipt prints escrow and release only when they happen", () => {
  const offered = run({ type: "choose", pkg: "standard" });
  assert.ok(!lines(offered).some((l) => l.startsWith("Held")));
  const held = reduce(offered, { type: "accept" });
  assert.ok(lines(held).includes("Held in escrow $211.00"));
  assert.ok(!lines(held).some((l) => l.startsWith("Released")));
  assert.ok(lines(run(...full)).includes("Released to seller $160.00"));
});
