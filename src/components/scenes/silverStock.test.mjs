import test from "node:test";
import assert from "node:assert/strict";
import { grams, inStock, PIECES } from "./silverStock.ts";

test("stock follows the ledger", () => {
  const bill = { piece: 1, cancel: false };
  const cancel = { piece: 1, cancel: true };
  assert.deepEqual(inStock([]), [0, 1, 2, 3]);
  assert.deepEqual(inStock([bill]), [0, 2, 3]);
  assert.deepEqual(inStock([bill, cancel]), [0, 1, 2, 3]);
  assert.deepEqual(inStock([bill, cancel, bill]), [0, 2, 3]);
  assert.equal(grams(PIECES.reduce((a, b) => a + b, 0)), "178.50 g");
});
