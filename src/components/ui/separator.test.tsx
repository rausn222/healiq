import { render } from "@testing-library/react"
import "@testing-library/jest-dom"
import { Separator } from "./Separator"

describe("Separator Component", () => {
    test("renders with default props", () => {
        const { container } = render(<Separator />)

        const separator = container.firstChild

        expect(separator).toBeInTheDocument()
        expect(separator).toHaveClass("bg-border")
        expect(separator).toHaveClass("h-[1px]")
        expect(separator).toHaveClass("w-full")
    })

    test("renders horizontal orientation by default", () => {
        const { container } = render(<Separator />)

        const separator = container.firstChild

        expect(separator).toHaveClass("h-[1px]")
        expect(separator).toHaveClass("w-full")
    })

    test("renders vertical orientation correctly", () => {
        const { container } = render(<Separator orientation="vertical" />)

        const separator = container.firstChild

        expect(separator).toHaveClass("h-full")
        expect(separator).toHaveClass("w-[1px]")
    })

    test("applies custom className", () => {
        const { container } = render(
            <Separator className="custom-class" />
        )

        const separator = container.firstChild
        expect(separator).toHaveClass("custom-class")
    })

    test("passes decorative prop", () => {
        const { container } = render(
            <Separator decorative={false} />
        )

        const separator = container.querySelector(
            '[data-orientation]'
        )

        // Radix sets attributes based on props
        expect(separator).toBeInTheDocument()
    })

    test("forwards ref correctly", () => {
        const ref = { current: null as HTMLDivElement | null }
        render(<Separator ref={ref} />)
        expect(ref.current).not.toBeNull()
    })
    test("accepts additional props", () => {
        const { container } = render(
            <Separator data-testid="separator" />
        )

        const el = container.querySelector('[data-testid="separator"]')

        expect(el).toBeInTheDocument()
    })
})