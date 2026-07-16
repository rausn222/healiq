import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import useDebounce from "../useDebounce";

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("should return initial value immediately", () => {
    const { result } = renderHook(() =>
      useDebounce("initial", 500)
    );

    expect(result.current).toBe("initial");
  });

  it("should update value after delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      {
        initialProps: { value: "a" },
      }
    );

    // update value
    rerender({ value: "b" });

    // before delay → still old value
    expect(result.current).toBe("a");

    // fast-forward time
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // after delay → updated
    expect(result.current).toBe("b");
  });

  it("should not update before delay", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      {
        initialProps: { value: "a" },
      }
    );

    rerender({ value: "b" });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    // still old value
    expect(result.current).toBe("a");
  });

  it("should reset timer if value changes quickly", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      {
        initialProps: { value: "a" },
      }
    );

    rerender({ value: "b" });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    // change again before delay completes
    rerender({ value: "c" });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    // still not updated (timer reset)
    expect(result.current).toBe("a");

    act(() => {
      vi.advanceTimersByTime(200); // total 500 after last change
    });

    // now updated to latest value
    expect(result.current).toBe("c");
  });
});