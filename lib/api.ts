export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");

export class ApiFail extends Error {
  constructor(public status: number, message: string, public code: string, public data: Record<string, unknown> | null) {
    super(message);
  }
}

type Opts = { method?: string; token?: string | null; json?: unknown; form?: FormData; signal?: AbortSignal };

export async function request<T>(path: string, { method = "GET", token, json, form, signal }: Opts = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(json !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: form ?? (json !== undefined ? JSON.stringify(json) : undefined),
      signal,
    });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    throw new ApiFail(0, "Can't reach the server. Check your internet and try again.", "NETWORK", null);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiFail(res.status, (data as { error?: string } | null)?.error || "Something went wrong. Please try again.", (data as { code?: string } | null)?.code || "ERROR", data);
  return data as T;
}

export const isAbort = (e: unknown) => (e as Error)?.name === "AbortError";
export const errorText = (e: unknown) => (e instanceof ApiFail ? e.message : e instanceof Error ? e.message : "Something went wrong.");
