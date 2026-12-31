"use client";

export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const init: RequestInit = { method, cache: "no-store" };
  if (body instanceof FormData) init.body = body;
  else if (body !== undefined) {
    init.body = JSON.stringify(body);
    init.headers = { "Content-Type": "application/json" };
  }
  const r = await fetch(url, init);
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) {
    window.location.assign(new URL("/admin/login", window.location.origin));
  }
  if (!r.ok) throw new Error((d as { error?: string }).error || "Something went wrong");
  return d as T;
}
