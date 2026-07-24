import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom";
import { IndividualEntryRow, IndividualBgSection, IndividualAssignments, } from "../individual-mode";

vi.mock("lucide-react", () => ({
    CheckCircle2: () => <span data-testid="icon-check" />,
}));

vi.mock("../reassignment-dialog-helper", () => ({
    PlannerSelect: ({ testId, onChange }: any) => (
        <button
            data-testid={testId}
            onClick={() => onChange("Bob")}
        >
            Select Planner
        </button>
    ),
}));
describe("individual-mode", () => {
    it("renders entry row with data", () => {
        render(
            <IndividualEntryRow
                entry={{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }}
                index={0}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );
        expect(screen.getByText("CBU001")).toBeInTheDocument();
        expect(screen.getByTestId("row-reassign-entry-1")).toBeInTheDocument();
    });
    it("shows unassigned indicator when no planner selected", () => {
        render(
            <IndividualEntryRow
                entry={{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }}
                index={0}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.queryByTestId("icon-check")).not.toBeInTheDocument();
    });
    it("shows check icon when assigned", () => {
        render(
            <IndividualEntryRow
                entry={{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }}
                index={0}
                individual={{ "1": "Bob" }}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
    });
    it("updates individual assignment when planner is selected", () => {
        const setIndividual = vi.fn();

        render(
            <IndividualEntryRow
                entry={{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }}
                index={0}
                individual={{}}
                setIndividual={setIndividual}
                availablePlanners={[{ name: "Bob" }]}
            />
        );

        fireEvent.click(screen.getByTestId("select-assignee-undefined"));

        expect(setIndividual).toHaveBeenCalled();
    });
    it("renders background section header", () => {
        render(
            <IndividualBgSection
                bg="BG1"
                bgEntries={[{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }]}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.getByText("BG1")).toBeInTheDocument();
    });
    it("renders all entries under BG section", () => {
        render(
            <IndividualBgSection
                bg="BG1"
                bgEntries={[
                    { cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" },
                    { cbu_id: "2", cbu_code: "CBU002", business_group: "BG1" },
                ]}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.getByText("CBU001")).toBeInTheDocument();
        expect(screen.getByText("CBU002")).toBeInTheDocument();
    });
    it("renders multiple BG sections", () => {
        render(
            <IndividualAssignments
                bgList={["BG1", "BG2"]}
                entriesByBg={{
                    BG1: [{ cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" }],
                    BG2: [{ cbu_id: "2", cbu_code: "CBU002", business_group: "BG2" }],
                }}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.getByText("BG1")).toBeInTheDocument();
        expect(screen.getByText("BG2")).toBeInTheDocument();
    });
    it("renders entries across different BGs", () => {
        render(
            <IndividualAssignments
                bgList={["BG1"]}
                entriesByBg={{
                    BG1: [
                        { cbu_id: "1", cbu_code: "CBU001", business_group: "BG1" },
                        { cbu_id: "2", cbu_code: "CBU002", business_group: "BG1" },
                    ],
                }}
                individual={{}}
                setIndividual={vi.fn()}
                availablePlanners={[]}
            />
        );

        expect(screen.getByText("CBU001")).toBeInTheDocument();
        expect(screen.getByText("CBU002")).toBeInTheDocument();
    });
})