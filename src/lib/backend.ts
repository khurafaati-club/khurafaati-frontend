import "server-only";

/** The backend's address. CATALOG_API_URL was named when the API only served products. */
export function backendUrl(path: string) {
  const base = process.env.CATALOG_API_URL;
  return base ? `${base.replace(/\/$/, "")}${path}` : null;
}

export type Failure = {
  ok: false;
  status?: number;
  /** For the customer to read. */
  message: string;
  /** What's wrong with each field, by name, when the backend refused the input. */
  fields?: Record<string, string>;
  retryAfterSeconds?: number;
  attemptsLeft?: number;
};
export type BackendAnswer = { ok: true; body: Record<string, unknown> } | Failure;

/** One request to the backend from a server action. Never throws: failures carry a message to show. */
export async function callBackend(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  { body, headers, timeoutMs = 15_000 }: { body?: object; headers?: Record<string, string>; timeoutMs?: number } = {},
): Promise<BackendAnswer> {
  const url = backendUrl(path);
  if (!url) return { ok: false, message: "Login isn't connected on this site yet." };

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { ...(body ? { "content-type": "application/json" } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return { ok: false, message: "We couldn't reach our server. Please try again." };
  }
  const answer = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (res.ok) return { ok: true, body: answer };

  const { message, fields } = readMessage(answer.message);
  // 4xx messages are written for customers, and so are 503s ("Login by SMS isn't switched on yet.").
  const readable = message && (res.status < 500 || res.status === 503);
  return {
    ok: false,
    status: res.status,
    message: readable ? message : "Something went wrong on our side. Please try again.",
    fields,
    retryAfterSeconds: typeof answer.retryAfterSeconds === "number" ? answer.retryAfterSeconds : undefined,
    attemptsLeft: typeof answer.attemptsLeft === "number" ? answer.attemptsLeft : undefined,
  };
}

/** Refused input comes as a list of "field: what's wrong"; anything else as one sentence. */
function readMessage(raw: unknown): { message?: string; fields?: Record<string, string> } {
  if (typeof raw === "string") return { message: raw };
  if (!Array.isArray(raw)) return {};
  const fields: Record<string, string> = {};
  let first: string | undefined;
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const [, field, problem] = /^(\w+): (.+)$/.exec(item) ?? [];
    if (field) fields[field] ??= problem;
    first ??= problem ?? item;
  }
  return Object.keys(fields).length ? { message: first, fields } : { message: first };
}
