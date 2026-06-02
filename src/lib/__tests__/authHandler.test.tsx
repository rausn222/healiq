import { describe, it, expect, vi, beforeEach } from "vitest";
import { handleUnauthorized } from "../authHandler";
import { toast } from "@/hooks/use-toast";
import { unauthToast } from "../constants";

vi.mock("@/hooks/use-toast", () => ({
  toast: vi.fn(),
}));

describe("handleUnauthorized", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.spyOn(Storage.prototype, "removeItem");
    Object.defineProperty(globalThis, "location", {
      value: { href: "" },
      writable: true,
    });
  });

  it("calls toast and logs user out", () => {
    handleUnauthorized();
    expect(toast).toHaveBeenCalledWith(unauthToast);
    vi.runAllTimers();
    expect(localStorage.removeItem).toHaveBeenCalledWith("id_token");
    expect(globalThis.location.href).toBe("/login");
  });
});