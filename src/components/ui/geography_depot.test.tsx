import React from "react"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import GeographyDepot from "./geography_depot"

/* ─────────────────────────────────────────────
   MOCKS
   ───────────────────────────────────────────── */

vi.mock("@/components/ui/checkbox", () => ({
    Checkbox: ({ checked, disabled, onCheckedChange }: any) => (
        <input
            type="checkbox"
            checked={!!checked}
            disabled={disabled}
            onChange={() => onCheckedChange?.(!checked)}
            data-testid="checkbox"
        />
    ),
}))

vi.mock("./card", () => ({
    CardContent: ({ children }: any) => <div>{children}</div>,
}))

const mockUseReferenceData = vi.fn()

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: () => mockUseReferenceData(),
}))

/* ─────────────────────────────────────────────
   TEST DATA
   ───────────────────────────────────────────── */

const clustersMock = [
    {
        cluster_id: "c1",
        cluster_name: "North",
        depots: [
            { depot_id: "d1", depot_code: "D1" },
            { depot_id: "d2", depot_code: "D2" },
        ],
    },
    {
        cluster_id: "c2",
        cluster_name: "South",
        depots: [{ depot_id: "d3", depot_code: "D3" }],
    },
]

const baseProps = {
    selectedGeo: [],
    selectedDepotKeys: [],
    toggleArrayItem: vi.fn(),
}

/* ─────────────────────────────────────────────
   SETUP
   ───────────────────────────────────────────── */

beforeEach(() => {
    vi.clearAllMocks()
    mockUseReferenceData.mockReturnValue({ clusters: clustersMock })
})

/* ─────────────────────────────────────────────
   TESTS
   ───────────────────────────────────────────── */

describe("GeographyDepot", () => {
    it("renders empty state when no clusters exist", () => {
        mockUseReferenceData.mockReturnValue({ clusters: [] })

        render(<GeographyDepot {...baseProps} />)

        expect(
            screen.getByText("No geography data available")
        ).toBeInTheDocument()
    })

    it("renders geographies and depots", () => {
        render(<GeographyDepot {...baseProps} />)

        expect(screen.getByText("North")).toBeInTheDocument()
        expect(screen.getByText("South")).toBeInTheDocument()
        expect(screen.getByText("D1")).toBeInTheDocument()
        expect(screen.getByText("D2")).toBeInTheDocument()
        expect(screen.getByText("D3")).toBeInTheDocument()
    })

    it("toggles geography when geography checkbox is clicked", () => {
        render(<GeographyDepot {...baseProps} />)

        const northRow = screen.getByText("North").closest("label")
        const checkbox = within(northRow as HTMLElement).getByTestId("checkbox")

        fireEvent.click(checkbox)

        expect(baseProps.toggleArrayItem).toHaveBeenCalledWith(
            "geography",
            "North"
        )
    })

    it("does not auto-select depot when selecting geography - user must select explicitly", () => {
        const toggleArrayItem = vi.fn()
        render(<GeographyDepot {...baseProps} toggleArrayItem={toggleArrayItem} />)

        const southRow = screen.getByText("South").closest("label")
        const checkbox = within(southRow as HTMLElement).getByTestId("checkbox")

        fireEvent.click(checkbox)

        // ✅ Only geography toggle should be called
        expect(toggleArrayItem).toHaveBeenCalledWith(
            "geography",
            "South"
        )

        // ✅ Depot should NOT be auto-selected
        expect(toggleArrayItem).not.toHaveBeenCalledWith(
            "depot",
            "South::D3"
        )
    })

    it("toggles depot when geography is already selected", () => {
        const toggleArrayItem = vi.fn()

        render(
            <GeographyDepot
                {...baseProps}
                selectedGeo={["North"]}   // ✅ geography pre-selected
                toggleArrayItem={toggleArrayItem}
            />
        )

        const depotLabel = screen.getByText("D1").closest("label")
        const checkbox = within(depotLabel as HTMLElement).getByTestId("checkbox")

        fireEvent.click(checkbox)

        // ✅ geography is NOT toggled again
        expect(toggleArrayItem).not.toHaveBeenCalledWith(
            "geography",
            "North"
        )

        // ✅ only depot toggle happens
        expect(toggleArrayItem).toHaveBeenCalledWith(
            "depot",
            "North::D1"
        )
    })

    it("selects all depots when ALL checkbox is clicked", () => {
        const toggleArrayItem = vi.fn()
        render(
            <GeographyDepot
                {...baseProps}
                selectedGeo={["North"]}
                selectedDepotKeys={[]}
                toggleArrayItem={toggleArrayItem}
            />
        )

        const allLabel = screen.getByText("All").closest("label")
        const checkbox = within(allLabel as HTMLElement).getByTestId("checkbox")

        fireEvent.click(checkbox)

        expect(toggleArrayItem).toHaveBeenCalledWith("depot", "North::D1")
        expect(toggleArrayItem).toHaveBeenCalledWith("depot", "North::D2")
    })

    it("handles partially selected depots (someSelected)", () => {
        render(
            <GeographyDepot
                {...baseProps}
                selectedGeo={["North"]}
                selectedDepotKeys={["North::D1"]}
            />
        )

        expect(screen.getByText("D1")).toBeInTheDocument()
        expect(screen.getByText("D2")).toBeInTheDocument()
    })

    it("disables all checkboxes when disabled is true", () => {
        render(
            <GeographyDepot
                {...baseProps}
                disabled
            />
        )

        screen
            .getAllByTestId("checkbox")
            .forEach(cb => expect(cb).toBeDisabled())
    })
})