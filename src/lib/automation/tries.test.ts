import assert from "node:assert/strict";
import { test } from "node:test";
import { firstSuccess, planTries } from "./tries.ts";

/** A clock that only moves when the code waits or a call takes time. */
function clock() {
  let t = 0;
  return { now: () => t, sleep: async (ms: number) => void (t += ms), pass: (ms: number) => void (t += ms) };
}
const busy = new Error("Gemini 503: high demand");

test("the main model gets four tries, then the backup two", () => {
  const plan = planTries("a", "b");
  assert.deepEqual(plan.map((x) => x.model), ["a", "a", "a", "a", "b", "b"]);
  assert.equal(plan[0].waitMs, 0);
});

test("without a different backup only the main model is tried", () => {
  assert.deepEqual(planTries("a", "a").map((x) => x.model), ["a", "a", "a", "a"]);
});

test("a model that is busy for a minute still gives a post", async () => {
  const c = clock();
  const used: string[] = [];
  const post = await firstSuccess(planTries("a", "b"), async (m) => {
    used.push(m);
    if (c.now() < 60_000) throw busy;
    return "post by " + m;
  }, c);
  assert.equal(post, "post by a");
  assert.deepEqual(used, ["a", "a", "a", "a"]);
});

test("when the main model stays busy, the backup writes the post", async () => {
  assert.equal(await firstSuccess(planTries("a", "b"), async (m) => {
    if (m === "a") throw busy;
    return "post by " + m;
  }, clock()), "post by b");
});

test("when all fail, the error names the models and the last reason", async () => {
  await assert.rejects(firstSuccess(planTries("a", "b"), async () => { throw busy; }, clock()), /6 tries with a, b: Error: Gemini 503/);
});

test("no new try starts when little time is left for the cover and saving", async () => {
  const c = clock();
  let calls = 0;
  await assert.rejects(firstSuccess(planTries("a", "b"), async () => { calls++; c.pass(60_000); throw busy; }, c), /2 tries with a:/);
  assert.equal(calls, 2);
});
