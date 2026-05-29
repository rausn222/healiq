import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { logout } from "./auth";
import { handleUnauthorized } from "./authHandler";

export const API_BASE = import.meta.env.VITE_API_BASE_URL;

/* ---------------------------------- */
/* Errors */
/* ---------------------------------- */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parseResponse(res: Response) {
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function throwIfNotOk(res: Response) {
  if (res.ok) return;

  const body = await res.text();
  const message = body || res.statusText;

  throw new ApiError(res.status, message);
}

/* ---------------------------------- */
/* Base API Request */
/* ---------------------------------- */
export async function apiRequest<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  data?: unknown
): Promise<T> {
  const token = localStorage.getItem("id_token");

  const res = await fetch(`${API_BASE}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  await throwIfNotOk(res);
  return await parseResponse(res);
}

type UnauthorizedBehavior = "throw" | "returnNull";

export const createQueryFn =
  <T>({ on401 }: { on401: UnauthorizedBehavior }): QueryFunction<T> =>
    async ({ queryKey }) => {
      const token = localStorage.getItem("id_token");

      const url = "/" + queryKey.join("/");

      const res = await fetch(`${API_BASE}${url}`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (res.status === 401 && on401 === "returnNull") {
        return null as T;
      }

      await throwIfNotOk(res);
      return await parseResponse(res);
    };


export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: createQueryFn({ on401: "throw" }),
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,

      retry: (failureCount, error: any) => {
        if (error instanceof ApiError) {
          if (error.status === 401 || error.status === 403) {
            return false;
          }
        }
        return failureCount < 2;
      },
      onError: (error: any) => {
        if (error instanceof ApiError && error.status === 401) {
          handleUnauthorized();
        }
      },
    },

    mutations: {
      retry: false,
      onError: (error: any) => {
        if (error instanceof ApiError && error.status === 401) {
          handleUnauthorized();
        }
      },
    },
  },
});

