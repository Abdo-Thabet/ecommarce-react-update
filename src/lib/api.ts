import type { User } from "../types";

const BASE = "https://ecommerce.routemisr.com/api/v1";
const BASE2 = "https://ecommerce.routemisr.com/api/v2";
export const TOKEN_KEY = "fc_token";
export const USER_KEY = "fc_user";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const getToken = (): string => localStorage.getItem(TOKEN_KEY) || "";

export const setToken = (token: string): void => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export const getUser = (): User | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const setUser = (user: User | null): void => {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
};

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  v2?: boolean;
}

type ErrorBody = {
  message?: string | string[];
  errors?: { msg?: string };
  statusMsg?: string;
};

export async function api<T = unknown>(
  path: string,
  { method = "GET", body, token, v2 = false }: RequestOptions = {}
): Promise<T> {
  const url = (v2 ? BASE2 : BASE) + path;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const authToken = token !== undefined ? token : getToken();
  if (authToken) headers.token = authToken;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Network error - check your connection", 0, null);
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const body = (data ?? {}) as ErrorBody;
    const raw = body.message || body.errors?.msg || body.statusMsg || "Request failed (" + res.status + ")";
    throw new ApiError(Array.isArray(raw) ? raw.join(", ") : raw, res.status, data);
  }

  return data as T;
}

export const qs = (obj: Record<string, string | number | boolean | undefined | null>): string => {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  });
  const search = params.toString();
  return search ? "?" + search : "";
};
