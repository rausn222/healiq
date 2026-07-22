import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { handleUnauthorized } from "./authHandler";

export const API_BASE = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_CCR = import.meta.env.VITE_API_BASE_URL_CCR;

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

  const bodyText = await res.text();
  let message = res.statusText;

  if (bodyText) {
    try {
      const parsedBody = JSON.parse(bodyText);
      if (parsedBody?.error?.message) {
        message = parsedBody.error.message;
      } else if (parsedBody?.message) {
        message = parsedBody.message;
      } else if (typeof parsedBody === "string") {
        message = parsedBody;
      }
    } catch {
      message = bodyText;
    }
  }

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

/**
 * Upload helper for multipart/form-data requests (FormData body).
 * Preserves Authorization header but does not set Content-Type so the
 * browser can set the multipart boundary automatically.
 */
export async function apiUploadRequest<T>(
  url: string,
  formData: FormData,
  method: "POST" | "PUT" | "PATCH" = "POST"
): Promise<T> {
  const token = localStorage.getItem("id_token");

  const res = await fetch(`${API_BASE}${url}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  await throwIfNotOk(res);

  if (typeof (res as any).json === "function") {
    try {
      return await (res as any).json();
    } catch {
      // Fall through to text fallback if JSON parsing fails.
    }
  }

  if (typeof (res as any).text === "function") {
    const text = await (res as any).text();
    if (!text) {
      return null as any;
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      return text;
    }
  }

  return null as any;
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

