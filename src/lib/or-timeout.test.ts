import assert from "node:assert/strict";
import { test } from "node:test";
import { orTimeout } from "./or-timeout.ts";

test("a fast answer passes through, value or error", async () => {
  assert.equal(await orTimeout(Promise.resolve(7), 50), 7);
  await assert.rejects(orTimeout(Promise.reject(new Error("no")), 50), /no/);
});

test("a read that never answers fails after the limit", async () => {
  await assert.rejects(orTimeout(new Promise(() => {}), 20), /DATABASE_TIMEOUT/);
});
