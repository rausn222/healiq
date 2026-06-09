import { describe, it, expect } from "vitest";
import { getLifecycleFlagClasses } from "../useLifecycleData";

describe("getLifecycleFlagClasses", () => {
    it.each([
        ["amber", "bg-amber-500"],
        ["red", "bg-red-600"],
        ["blinking-red", "bg-red-600 lifecycle-blink"],
        ["unknown", ""],
        [null, ""],
        [undefined, ""],
    ])("getLifecycleFlagClasses(%s)", (input, expected) => {
        expect(getLifecycleFlagClasses(input as any)).toBe(expected);
    });
});