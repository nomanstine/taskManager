export class ApiClientError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}

type Params = Record<string, string | number | boolean | null | undefined>;

export function withQuery(url: string, params: Params = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "" && value !== false) query.set(key, String(value));
  }
  return query.size ? `${url}?${query}` : url;
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null);
  if (!response) throw new ApiClientError("network", 0);

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiClientError(data.code ?? "unknown", response.status);
  return data as T;
}

export const api = {
  get: <T>(url: string, params?: Params) => request<T>("GET", withQuery(url, params)),
  post: <T = unknown>(url: string, body?: unknown) => request<T>("POST", url, body),
  patch: <T = unknown>(url: string, body: unknown) => request<T>("PATCH", url, body),
  delete: <T = unknown>(url: string) => request<T>("DELETE", url),
};
