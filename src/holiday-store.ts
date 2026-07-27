/** Durable holiday records live in the supplied Worker Durable Object.
 * The HTTP shape deliberately exposes explicit records and indices only; it
 * never enumerates a storage keyspace. */
export interface HolidayEnv {
  CHAT_DO?: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(input: string, init?: { method?: string; body?: string }): Promise<Response> };
  };
}

export interface SearchRecord {
  kind: "flight" | "hotel" | "experience";
  summary: string;
  at: number;
}

export function now(): number {
  return Date.now();
}

function runtimeEnv(ctx: unknown): HolidayEnv | undefined {
  return (ctx as { env?: HolidayEnv }).env;
}

async function call<T>(ctx: unknown, scope: string, payload: unknown): Promise<T | undefined> {
  const env = runtimeEnv(ctx);
  if (!env?.CHAT_DO) return undefined;
  try {
    const stub = env.CHAT_DO.get(env.CHAT_DO.idFromName(scope));
    const response = await stub.fetch("https://do/holiday", { method: "POST", body: JSON.stringify(payload) });
    if (!response.ok) return undefined;
    return (await response.json()) as T;
  } catch {
    return undefined;
  }
}

export async function recordSearch(ctx: unknown, chatId: number, search: SearchRecord): Promise<void> {
  await call(ctx, `holiday:user:${chatId}`, { op: "search", search });
}

export async function recentSearches(ctx: unknown, chatId: number): Promise<SearchRecord[] | undefined> {
  return call<SearchRecord[]>(ctx, `holiday:user:${chatId}`, { op: "recent" });
}

export async function saveProfile(ctx: unknown, chatId: number, profile: { name: string; contact: string }): Promise<void> {
  await call(ctx, `holiday:user:${chatId}`, { op: "profile", profile, at: now() });
}

export async function configureOwner(ctx: unknown, chatId: number, expiryHours: number): Promise<"saved" | "owned" | undefined> {
  return call(ctx, "holiday:global", { op: "configure", chatId, expiryHours });
}

export async function activeHolds(ctx: unknown, chatId: number): Promise<{ authorized: boolean; holds: Array<{ summary: string; expiresAt: number }> } | undefined> {
  return call(ctx, "holiday:global", { op: "active", chatId, at: now() });
}
