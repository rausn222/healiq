import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import TypeStep from "../type-step";

vi.mock("lucide-react", async () => {
    const actual = await vi.importActual<typeof import("lucide-react")>("lucide-react");

    return {
        ...actual,
        CircleCheck: () => <svg data-testid="circle-check-icon" />,
    };
});

vi.mock("@/constants/amendment-request", () => {
    const MockIconOne = () => <svg data-testid="mock-icon-one" />;
    const MockIconTwo = () => <svg data-testid="mock-icon-two" />;

    return {
        TYPE_OPTIONS: [
            {
                id: 1,
                key: "geoExtension",
                label: "New Request",
                description: "Create a new amendment request",
                icon: MockIconOne,
            },
            {
                id: 2,
                key: "channelAmendment",
                label: "Change Request",
                description: "Modify an existing amendment request",
                icon: MockIconTwo,
            },
        ],
    };
});

describe("TypeStep", () => {
    it("renders all type options", () => {
        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={vi.fn()}
            />
        );

        expect(screen.getByText("New Request")).toBeInTheDocument();
        expect(screen.getByText("Create a new amendment request")).toBeInTheDocument();

        expect(screen.getByText("Change Request")).toBeInTheDocument();
        expect(screen.getByText("Modify an existing amendment request")).toBeInTheDocument();
    });

    it("renders option icons", () => {
        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={vi.fn()}
            />
        );

        expect(screen.getByTestId("mock-icon-one")).toBeInTheDocument();
        expect(screen.getByTestId("mock-icon-two")).toBeInTheDocument();
    });

    it("calls selectTypeHandler with selected option key when clicked", async () => {
        const user = userEvent.setup();
        const selectTypeHandler = vi.fn();

        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={selectTypeHandler}
            />
        );

        await user.click(screen.getByRole("button", { name: "New Request" }));

        expect(selectTypeHandler).toHaveBeenCalledTimes(1);
        expect(selectTypeHandler).toHaveBeenCalledWith("geoExtension");
    });

    it("calls selectTypeHandler with correct key for second option", async () => {
        const user = userEvent.setup();
        const selectTypeHandler = vi.fn();

        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={selectTypeHandler}
            />
        );

        await user.click(screen.getByRole("button", { name: "Change Request" }));

        expect(selectTypeHandler).toHaveBeenCalledTimes(1);
        expect(selectTypeHandler).toHaveBeenCalledWith("channelAmendment");
    });



    it("renders selected state icon when option is selected", () => {
        render(
            <TypeStep
                selectType="geoExtension"
                selectTypeHandler={vi.fn()}
            />
        );

        expect(screen.getByTestId("circle-check-icon")).toBeInTheDocument();
    });

    it("does not render selected state icon when no option is selected", () => {
        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={vi.fn()}
            />
        );

        expect(screen.queryByTestId("circle-check-icon")).not.toBeInTheDocument();
    });

    it("sets accessible aria-label for each option", () => {
        render(
            <TypeStep
                selectType={null}
                selectTypeHandler={vi.fn()}
            />
        );

        expect(screen.getByRole("button", { name: "New Request" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Change Request" })).toBeInTheDocument();
    });

    it("handles empty TYPE_OPTIONS safely", async () => {
        vi.resetModules();

        vi.doMock("@/constants/amendment-request", () => ({
            TYPE_OPTIONS: [],
        }));

        const { default: TypeStepWithEmptyOptions } = await import("../type-step");

        const { container } = render(
            <TypeStepWithEmptyOptions
                selectType={null}
                selectTypeHandler={vi.fn()}
            />
        );

        expect(container).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
