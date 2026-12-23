import test from "node:test";
import assert from "node:assert/strict";
import { validateContact, LIMITS } from "./validate.mjs";

const good = { name: " Asha ", email: "asha@example.com", message: "Hello" };
const bad = (change) => Object.keys(validateContact({ ...good, ...change }).errors);

test("contact validation", () => {
  assert.deepEqual(validateContact(good), {
    values: { name: "Asha", email: "asha@example.com", message: "Hello" },
    errors: {},
  });
  for (const input of [null, undefined, [], "x", {}])
    assert.deepEqual(Object.keys(validateContact(input).errors), ["name", "email", "message"]);
  assert.deepEqual(bad({ name: "   " }), ["name"]);
  assert.deepEqual(bad({ name: "a\r\nBcc: x@y.com" }), ["name"]);
  assert.deepEqual(bad({ name: "a".repeat(LIMITS.name + 1) }), ["name"]);
  assert.deepEqual(bad({ message: { $ne: 1 } }), ["message"]);
  assert.deepEqual(bad({ message: "a".repeat(LIMITS.message + 1) }), ["message"]);
  for (const email of ["nope", "a@b", "a@b.com,c@d.com", "a b@c.com", "<a@b.com>", "a@b.com\nBcc: c@d.com"])
    assert.deepEqual(bad({ email }), ["email"], email);
});
