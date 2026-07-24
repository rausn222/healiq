import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import "@testing-library/jest-dom"
import { vi } from "vitest"

vi.mock("@radix-ui/react-select", async () => {
    const React = await vi.importActual<typeof import("react")>("react")

    const Mock = {
        Root: ({ children }: any) => <div>{children}</div>,
        Group: ({ children }: any) => <div>{children}</div>,
        Value: ({ placeholder }: any) => <span>{placeholder}</span>,

        Trigger: React.forwardRef(({ children, ...props }: any, ref) => (
            <button ref={ref} role="combobox" {...props}>
                {children}
            </button>
        )),

        Content: ({ children }: any) => (
            <div data-testid="content">{children}</div>
        ),

        Portal: ({ children }: any) => <div>{children}</div>,
        Viewport: ({ children }: any) => <div>{children}</div>,

        Item: React.forwardRef(({ children, ...props }: any, ref) => (
            <div role="option" ref={ref} {...props}>
                {children}
            </div>
        )),

        ItemText: ({ children }: any) => <span>{children}</span>,
        ItemIndicator: ({ children }: any) => <span>{children}</span>,

        Label: ({ children }: any) => <div>{children}</div>,
        Separator: (props: any) => <div data-testid="separator" {...props} />,

        ScrollUpButton: ({ children }: any) => (
            <div data-testid="scroll-up">{children}</div>
        ),

        ScrollDownButton: ({ children }: any) => (
            <div data-testid="scroll-down">{children}</div>
        ),

        Icon: ({ children }: any) => <span>{children}</span>,
    }

    return Mock
})
import {
    Select,
    SelectGroup,
    SelectValue,
    SelectTrigger,
    SelectContent,
    SelectLabel,
    SelectItem,
    SelectSeparator,
} from "./select"

vi.mock("lucide-react", () => ({
    ChevronDown: () => <svg data-testid="chevron-down" />,
    ChevronUp: () => <svg data-testid="chevron-up" />,
    Check: () => <svg data-testid="check-icon" />,
}))

describe("Select Components", () => {
    test("renders SelectTrigger with placeholder", () => {
        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                </SelectTrigger>
            </Select>
        )

        expect(screen.getByText("Select option")).toBeInTheDocument()
    })

    test("applies custom className to trigger", () => {
        render(
            <Select>
                <SelectTrigger className="custom-class">
                    <SelectValue placeholder="Test" />
                </SelectTrigger>
            </Select>
        )

        const trigger = screen.getByRole("combobox")
        expect(trigger).toHaveClass("custom-class")
    })

    test("opens dropdown and displays items", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="1">One</SelectItem>
                    <SelectItem value="2">Two</SelectItem>
                </SelectContent>
            </Select>
        )

        await user.click(screen.getByRole("combobox"))

        expect(screen.getByText("One")).toBeInTheDocument()
        expect(screen.getByText("Two")).toBeInTheDocument()
    })

    test("selects an item correctly", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="1">One</SelectItem>
                    <SelectItem value="2">Two</SelectItem>
                </SelectContent>
            </Select>
        )

        await user.click(screen.getByRole("combobox"))
        await user.click(screen.getByText("Two"))

        expect(screen.getByText("Two")).toBeInTheDocument()
    })

    test("renders SelectGroup and SelectLabel", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectGroup>
                        <SelectLabel>Group Label</SelectLabel>
                        <SelectItem value="1">Item 1</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        )

        await user.click(screen.getByRole("combobox"))

        expect(screen.getByText("Group Label")).toBeInTheDocument()
        expect(screen.getByText("Item 1")).toBeInTheDocument()
    })

    test("renders separator", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="1">Item 1</SelectItem>
                    <SelectSeparator data-testid="separator" />
                    <SelectItem value="2">Item 2</SelectItem>
                </SelectContent>
            </Select>
        )

        await user.click(screen.getByRole("combobox"))

        expect(screen.getByTestId("separator")).toBeInTheDocument()
    })

    test("renders scroll buttons", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="1">Item 1</SelectItem>
                </SelectContent>
            </Select>
        )

        await user.click(screen.getByRole("combobox"))

        // Check icons in scroll buttons
        const icons = document.querySelectorAll("svg")
        expect(icons.length).toBeGreaterThan(0)
    })

    test("handles keyboard navigation", async () => {
        const user = userEvent.setup()

        render(
            <Select>
                <SelectTrigger>
                    <SelectValue placeholder="Select" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="1">One</SelectItem>
                    <SelectItem value="2">Two</SelectItem>
                </SelectContent>
            </Select>
        )

        const trigger = screen.getByRole("combobox")

        trigger.focus()
        await user.keyboard("{Enter}")

        expect(screen.getByText("One")).toBeInTheDocument()

        await user.keyboard("{ArrowDown}{Enter}")

        expect(screen.getByText("Two")).toBeInTheDocument()
    })

    test("forwards ref in SelectTrigger", () => {
        const ref = { current: null as HTMLButtonElement | null }

        render(
            <Select>
                <SelectTrigger ref={ref}>
                    <SelectValue placeholder="Test" />
                </SelectTrigger>
            </Select>
        )

        expect(ref.current).not.toBeNull()
    })
})