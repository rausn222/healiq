import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SummaryCard } from "../SummaryCard";

/* ======================
   MOCKS
====================== */
vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardContent: ({ children }: any) => (
        <div data-testid="card-content">{children}</div>
    ),
}));

vi.mock("@/components/ui/skeleton", () => ({
    Skeleton: () => <div data-testid="skeleton" />,
}));
const icon = <span data-testid="icon" />;
describe("SummaryCard", () => {
    it("renders title", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={100}
                loading={false}
            />
        );

        expect(screen.getByText("Total Sales")).toBeInTheDocument();
    });
    it("renders count when loading is false", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={200}
                loading={false}
            />
        );

        expect(screen.getByText("200")).toBeInTheDocument();
    });
    it("renders skeleton when loading is true", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={200}
                loading={true}
            />
        );

        expect(screen.getByTestId("skeleton")).toBeInTheDocument();
    });
    it("does not render count when loading", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={200}
                loading={true}
            />
        );

        expect(screen.queryByText("200")).not.toBeInTheDocument();
    });
    it("renders icon", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={100}
                loading={false}
            />
        );

        expect(screen.getByTestId("icon")).toBeInTheDocument();
    });
    it("renders card structure", () => {
        render(
            <SummaryCard
                icon={icon}
                title="Total Sales"
                count={100}
                loading={false}
            />
        );

        expect(screen.getByTestId("card")).toBeInTheDocument();
        expect(screen.getByTestId("card-content")).toBeInTheDocument();
    });
})