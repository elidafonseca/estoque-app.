import { API_BASE_URL } from "../constants/api";

export class ApiError extends Error {
  status: number;
  payload?: any;
  constructor(status: number, message: string, payload?: any) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

function safeJsonParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return { raw: s };
  }
}

type RequestOptions = {
  method: "GET" | "POST" | "PATCH";
  path: string;
  token?: string | null;
  body?: any;
};

export async function apiRequest<T>(opts: RequestOptions): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.token) headers["Authorization"] = `Bearer ${opts.token}`;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  const resp = await fetch(`${API_BASE_URL}${opts.path}`, {
    method: opts.method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  const text = await resp.text();
  const data = text ? safeJsonParse(text) : null;

  if (!resp.ok) {
    const msg = (data && (data.error || data.message)) || `HTTP ${resp.status}`;
    throw new ApiError(resp.status, msg, data);
  }

  return data as T;
}
