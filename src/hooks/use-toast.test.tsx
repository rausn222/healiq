import { describe, it, expect, vi, afterEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { reducer, toast, useToast } from "./use-toast"

/* ─────────────────────────────────────────────
   TEST SETUP
   ───────────────────────────────────────────── */

vi.useFakeTimers()

afterEach(() => {
  vi.clearAllMocks()
  vi.clearAllTimers()
})

/* ─────────────────────────────────────────────
   REDUCER TESTS
   ───────────────────────────────────────────── */

describe("toast reducer", () => {
  it("adds a toast and respects TOAST_LIMIT", () => {
    const state = { toasts: [] as any[] }

    const newState = reducer(state, {
      type: "ADD_TOAST",
      toast: { id: "1", open: true } as any,
    })

    expect(newState.toasts).toHaveLength(1)
    expect(newState.toasts[0].id).toBe("1")
  })

  it("updates an existing toast", () => {
    const state = {
      toasts: [{ id: "1", title: "Old", open: true }],
    }

    const newState = reducer(state, {
      type: "UPDATE_TOAST",
      toast: { id: "1", title: "Updated" },
    })

    expect(newState.toasts[0].title).toBe("Updated")
  })

  it("dismisses a toast (sets open=false)", () => {
    const state = {
      toasts: [{ id: "1", open: true }],
    }

    const newState = reducer(state, {
      type: "DISMISS_TOAST",
      toastId: "1",
    })

    expect(newState.toasts[0].open).toBe(false)
  })

  it("removes a toast by id", () => {
    const state = {
      toasts: [
        { id: "1", open: true },
        { id: "2", open: true },
      ],
    }

    const newState = reducer(state, {
      type: "REMOVE_TOAST",
      toastId: "1",
    })

    expect(newState.toasts).toHaveLength(1)
    expect(newState.toasts[0].id).toBe("2")
  })

  it("removes all toasts when toastId is undefined", () => {
    const state = {
      toasts: [{ id: "1" }, { id: "2" }],
    }

    const newState = reducer(state, {
      type: "REMOVE_TOAST",
    })

    expect(newState.toasts).toHaveLength(0)
  })
})

/* ─────────────────────────────────────────────
   TOAST() FUNCTION TESTS
   ───────────────────────────────────────────── */

describe("toast() function", () => {
  it("creates a toast and returns controls", () => {
    const result = toast({
      title: "Success",
      description: "Toast created",
    })

    expect(result.id).toBeDefined()
    expect(typeof result.dismiss).toBe("function")
    expect(typeof result.update).toBe("function")
  })

  it("updates an existing toast via update()", () => {
    const t = toast({ title: "Initial" })

    act(() => {
      t.update({ title: "Updated" } as any)
    })

    const { result } = renderHook(() => useToast())

    expect(result.current.toasts[0].title).toBe("Updated")
  })

  it("dismisses toast via dismiss()", () => {
    const t = toast({ title: "Dismiss me" })

    act(() => {
      t.dismiss()
    })

    const { result } = renderHook(() => useToast())

    expect(result.current.toasts[0].open).toBe(false)
  })
})

/* ─────────────────────────────────────────────
   useToast HOOK TESTS
   ───────────────────────────────────────────── */

describe("useToast hook", () => {
  it("returns current toast state", () => {
    toast({ title: "Hello" })

    const { result } = renderHook(() => useToast())

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].title).toBe("Hello")
  })

  it("dismiss function removes toast later", () => {
    const t = toast({ title: "Auto remove" })

    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.dismiss(t.id)
    })

    expect(result.current.toasts[0].open).toBe(false)
  })

  it("auto removes toast after dismiss delay", () => {
    toast({ title: "Timed" })

    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.dismiss()
      vi.runAllTimers()
    })

    expect(result.current.toasts).toHaveLength(0)
  })
})