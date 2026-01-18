function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(error: unknown) {
  const anyErr = error as any;
  const code = anyErr?.code;

  // Do NOT retry if it's a permission issue or a "not-found"
  if (code === "permission-denied" || code === "not-found") return false;

  const message = String(anyErr?.message ?? "").toLowerCase();
  if (code === 14 || code === "unavailable") return true;
  if (message.includes("etimedout") || message.includes("deadline"))
    return true;

  return false;
}

export async function withFirestoreRetry<T>(
  fn: () => Promise<T>,
  {
    retries = 2,
    baseDelayMs = 250,
  }: {
    retries?: number;
    baseDelayMs?: number;
  } = {},
): Promise<T> {
  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt += 1;

      if (attempt > retries || !shouldRetry(error)) {
        throw error;
      }

      await sleep(baseDelayMs * 2 ** (attempt - 1));
    }
  }
}
