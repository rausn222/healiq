import { ReactNode } from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import useAmendment from "../useAmendments";
import { apiFetch } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

vi.mock("@/services/api", () => ({
  apiFetch: vi.fn(),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: vi.fn(),
}));

vi.mock("@/lib/queryClient", () => ({
  API_BASE: "http://test-api.com",
}));

const apiFetchMock = vi.mocked(apiFetch);
const useToastMock = vi.mocked(useToast);

const toastMock = vi.fn();

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return {
    Wrapper,
    queryClient,
  };
};

describe("useAmendment", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useToastMock.mockReturnValue({
      toast: toastMock,
    } as any);
  });

  it("fetches raised amendments successfully", async () => {
    apiFetchMock.mockResolvedValueOnce({
      json: async () => ({
        success: true,
        data: {
          geo_amendment: ["SR001"],
          channel_amendment: ["SR002"],
        },
      }),
    } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(apiFetchMock).toHaveBeenCalledWith(
      "http://test-api.com/api/v1/service-requests/by-cbu?cbu_code=CBU001"
    );

    expect(result.current.raisedAmendments).toEqual({
      geo_amendment: ["SR001"],
      channel_amendment: ["SR002"],
    });
  });

  it("returns empty object when fetch success has no data", async () => {
    apiFetchMock.mockResolvedValueOnce({
      json: async () => ({
        success: true,
        data: undefined,
      }),
    } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.raisedAmendments).toEqual({});
  });

  it("shows error toast when raised amendments fetch fails", async () => {
    apiFetchMock.mockResolvedValueOnce({
      json: async () => ({
        success: false,
        error: "Unable to fetch amendments",
      }),
    } as Response);

    const { Wrapper } = createWrapper();

    renderHook(() => useAmendment({ cubCode: "CBU001" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        title: "Failed",
        description: "Unable to fetch amendments",
        variant: "destructive",
      });
    });
  });

  it("shows default fetch error message when API error is missing", async () => {
    apiFetchMock.mockResolvedValueOnce({
      json: async () => ({
        success: false,
      }),
    } as Response);

    const { Wrapper } = createWrapper();

    renderHook(() => useAmendment({ cubCode: "CBU001" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        title: "Failed",
        description: "Failed to fetch basepacks",
        variant: "destructive",
      });
    });
  });

  it("raises service request successfully", async () => {
    apiFetchMock
      // initial raised amendments query
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response)
      // raise service request mutation
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {
            id: "SR001",
          },
        }),
      } as Response)
      // optional refetch after invalidateQueries
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const payload = {
      type_id: 2,
      raised_by: "test.user@example.com",
      basepack_code: "BP001",
      cbu_code: "CBU001",
      change_data: {
        change_type: "geo_amendment",
      },
    };

    await act(async () => {
      await result.current.raiseServiceRequestHandler.mutateAsync(payload);
    });

    expect(apiFetchMock).toHaveBeenCalledWith(
      "http://test-api.com/api/v1/service-requests/raise",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );

    expect(toastMock).toHaveBeenCalledWith({
      title: "Success",
      description: "Data created successfully",
    });
  });

  it("invalidates raisedAmendments and serviceRequestsResponse queries on successful mutation", async () => {
    apiFetchMock
      // initial raised amendments query
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response)
      // mutation response
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {
            id: "SR001",
          },
        }),
      } as Response)
      // optional refetch after invalidateQueries
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response);

    const { Wrapper, queryClient } = createWrapper();

    const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.raiseServiceRequestHandler.mutateAsync({
        type_id: 2,
      });
    });

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ["raisedAmendments"],
    });

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ["serviceRequestsResponse"],
    });
  });

  it("shows error toast when raise service request fails", async () => {
    apiFetchMock
      // initial raised amendments query
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response)
      // mutation failure response
      .mockResolvedValueOnce({
        json: async () => ({
          success: false,
          error: {
            message: "Failed to create SR",
          },
        }),
      } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.raiseServiceRequestHandler.mutate({
        type_id: 2,
      });
    });

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        title: "Failed",
        description: "Failed to create SR",
        variant: "destructive",
      });
    });
  });

  it("shows default mutation error toast when API error message is missing", async () => {
    apiFetchMock
      // initial raised amendments query
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response)
      // mutation failure response without error message
      .mockResolvedValueOnce({
        json: async () => ({
          success: false,
        }),
      } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.raiseServiceRequestHandler.mutate({
        type_id: 2,
      });
    });

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        title: "Failed",
        description: "Failed to raise service request",
        variant: "destructive",
      });
    });
  });

  it("sets mutation pending state while service request is being raised", async () => {
    apiFetchMock
      // initial raised amendments query
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response)
      // delayed mutation response
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve({
                json: async () => ({
                  success: true,
                  data: {
                    id: "SR001",
                  },
                }),
              } as Response);
            }, 100);
          })
      )
      // optional refetch after invalidateQueries
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: {},
        }),
      } as Response);

    const { Wrapper } = createWrapper();

    const { result } = renderHook(
      () => useAmendment({ cubCode: "CBU001" }),
      {
        wrapper: Wrapper,
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.raiseServiceRequestHandler.mutate({
        type_id: 2,
      });
    });

    await waitFor(() => {
      expect(result.current.raiseServiceRequestHandler.isPending).toBe(true);
    });

    await waitFor(() => {
      expect(result.current.raiseServiceRequestHandler.isPending).toBe(false);
    });
  });
});