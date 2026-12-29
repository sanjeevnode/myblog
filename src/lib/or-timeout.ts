/**
 * Fails a database read after `ms`. Over the daily limit the Firestore client keeps
 * retrying for about 45 seconds, and a reader should see the error page long before that.
 */
export function orTimeout<T>(read: Promise<T>, ms = 8_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("DATABASE_TIMEOUT")), ms);
  });
  return Promise.race([read, late]).finally(() => clearTimeout(timer));
}
