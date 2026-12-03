import assert from "node:assert/strict";
import { test } from "node:test";
import { isReturnable, refundable } from "./orders.ts";

test("une commande non livrée n'est pas retournable", () => {
  assert.equal(isReturnable({ id: "A-1", total: 10, deliveredAt: null }, new Date("2026-12-01")), false);
});

test("au-delà de 500 €, le remboursement demande une validation", () => {
  assert.equal(refundable({ id: "A-1", total: 800, deliveredAt: null }).needsApproval, true);
});
