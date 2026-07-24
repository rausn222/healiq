import { vi } from "vitest"
import * as React from "react"

// MUST come before imports
vi.mock("@radix-ui/react-tooltip", async () => {
    const React = await vi.importActual<typeof import("react")>("react")

    return {
        Provider: ({ children }: any) => <div>{children}</div>,
        Root: ({ children }: any) => <div>{children}</div>,

        Trigger: React.forwardRef(({ children, ...props }: any, ref) => (
            <button ref={ref} data-testid="tooltip-trigger" {...props}>
                {children}
            </button>
        )),

        Content: React.forwardRef(
            ({ children, sideOffset, className, ...props }: any, ref) => (
                <div
                    ref={ref}
                    data-testid="tooltip-content"
                    data-side-offset={sideOffset}
                    className={className}
                    {...props}
                >
                    {children}
                </div>
            )
        ),
    }
})
import { render, screen } from "@testing-library/react"
import "@testing-library/jest-dom"

import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
    TooltipProvider,
} from "./tooltip"

describe("Tooltip Components", () => {
    test("renders tooltip trigger", () => {
        render(
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>Hover me</TooltipTrigger>
                </Tooltip>
            </TooltipProvider>
        )

        expect(screen.getByText("Hover me")).toBeInTheDocument()
        expect(screen.getByTestId("tooltip-trigger")).toBeInTheDocument()
    })

    test("renders tooltip content", () => {
        render(
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>Trigger</TooltipTrigger>
                    <TooltipContent>Tooltip text</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )

        expect(screen.getByText("Tooltip text")).toBeInTheDocument()
    })

    test("applies default sideOffset", () => {
        render(
            <TooltipContent>Default Offset</TooltipContent>
        )

        const content = screen.getByTestId("tooltip-content")

        expect(content).toHaveAttribute("data-side-offset", "4")
    })

    test("overrides sideOffset prop", () => {
        render(
            <TooltipContent sideOffset={10}>
                Custom Offset
            </TooltipContent>
        )

        const content = screen.getByTestId("tooltip-content")

        expect(content).toHaveAttribute("data-side-offset", "10")
    })

    test("applies custom className", () => {
        render(
            <TooltipContent className="custom-class">
                Styled Tooltip
            </TooltipContent>
        )

        const content = screen.getByTestId("tooltip-content")

        expect(content).toHaveClass("custom-class")
    })

    test("forwards ref correctly", () => {
        const ref = { current: null as HTMLDivElement | null }

        render(
            <TooltipContent ref={ref}>Ref Test</TooltipContent>
        )

        expect(ref.current).not.toBeNull()
    })
})