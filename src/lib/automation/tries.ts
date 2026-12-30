export type Try = { model: string; waitMs: number };

/**
 * A busy model often stays busy for a minute, and a second model is rarely busy at the
 * same time. So the main model gets four tries over about a minute, then the backup two.
 */
export function planTries(main: string, backup: string): Try[] {
  const plan = [0, 5_000, 20_000, 40_000].map((waitMs) => ({ model: main, waitMs }));
  if (backup !== main) plan.push({ model: backup, waitMs: 3_000 }, { model: backup, waitMs: 15_000 });
  return plan;
}

/** The run may take 300 s in all. The cover needs up to 90 s, saving and LinkedIn the rest. */
const LAST_START_MS = 110_000;

const realTime = {
  now: () => Date.now(),
  sleep: (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
};

/** Runs the tries in order and returns the first result. */
export async function firstSuccess<T>(
  tries: Try[],
  run: (model: string) => Promise<T>,
  { now, sleep }: typeof realTime = realTime
): Promise<T> {
  const start = now();
  const used: string[] = [];
  let lastError: unknown;
  for (const { model, waitMs } of tries) {
    if (now() - start + waitMs > LAST_START_MS) break;
    if (waitMs > 0) await sleep(waitMs);
    used.push(model);
    try {
      return await run(model);
    } catch (err) {
      lastError = err;
      console.warn(`[automation] try ${used.length} with ${model} failed:`, err);
    }
  }
  throw new Error(`Gemini failed after ${used.length} tries with ${Array.from(new Set(used)).join(", ")}: ${lastError}`);
}
