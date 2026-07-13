import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import StepIndicator from "../step-indication";

vi.mock("lucide-react", () => ({
    ChevronRight: () => <svg data-testid="chevron-right-icon" />,
}));

const MockComponent = () => <div>Mock Step Component</div>;

const steps = [
    {
        id: 1,
        label: "Select Type",
        component: MockComponent,
    },
    {
        id: 2,
        label: "Edit Request",
        component: MockComponent,
    },
    {
        id: 3,
        label: "Review Request",
        component: MockComponent,
    },
    {
        id: 4,
        label: "Submit Request",
        component: MockComponent,
    },
];

describe("StepIndicator", () => {
    it("renders all step labels", () => {
        render(
            <StepIndicator
                steps={steps}
                currentStep={1}
            />
        );

        expect(screen.getByText("Select Type")).toBeInTheDocument();
        expect(screen.getByText("Edit Request")).toBeInTheDocument();
        expect(screen.getByText("Review Request")).toBeInTheDocument();
        expect(screen.getByText("Submit Request")).toBeInTheDocument();
    });

    it("renders step numbers for non-completed steps", () => {
        render(
            <StepIndicator
                steps={steps}
                currentStep={1}
            />
        );

        expect(screen.getByText("1")).toBeInTheDocument();
        expect(screen.getByText("2")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
        expect(screen.getByText("4")).toBeInTheDocument();
    });

    it("renders check mark for completed steps", () => {
        render(
            <StepIndicator
                steps={steps}
                currentStep={3}
            />
        );

        const completedMarks = screen.getAllByText("✓");

        expect(completedMarks).toHaveLength(2);
        expect(screen.queryByText("1")).not.toBeInTheDocument();
        expect(screen.queryByText("2")).not.toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
        expect(screen.getByText("4")).toBeInTheDocument();
    });

    it("does not render check mark when current step is first step", () => {
        render(
            <StepIndicator
                steps={steps}
                currentStep={1}
            />
        );

        expect(screen.queryByText("✓")).not.toBeInTheDocument();
    });

    it("renders chevron icons between steps", () => {
        render(
            <StepIndicator
                steps={steps}
                currentStep={1}
            />
        );

        expect(screen.getAllByTestId("chevron-right-icon")).toHaveLength(3);
    });

    it("does not render chevron icon for single step", () => {
        render(
            <StepIndicator
                steps={[
                    {
                        id: 1,
                        label: "Only Step",
                        component: MockComponent,
                    },
                ]}
                currentStep={1}
            />
        );

        expect(screen.getByText("Only Step")).toBeInTheDocument();
        expect(screen.queryByTestId("chevron-right-icon")).not.toBeInTheDocument();
    });

    it("renders safely when steps is empty", () => {
        const { container } = render(
            <StepIndicator
                steps={[]}
                currentStep={1}
            />
        );

        expect(container).toBeInTheDocument();
        expect(screen.queryByTestId("chevron-right-icon")).not.toBeInTheDocument();
    });

    it("renders safely when steps is null", () => {
        const { container } = render(
            <StepIndicator
                steps={null as any}
                currentStep={1}
            />
        );

        expect(container).toBeInTheDocument();
        expect(screen.queryByText("Select Type")).not.toBeInTheDocument();
        expect(screen.queryByTestId("chevron-right-icon")).not.toBeInTheDocument();
    });
});