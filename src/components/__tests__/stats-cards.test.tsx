import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { StatsCards } from "../stats-cards";

/* ======================
   MOCKS
====================== */
vi.mock("lucide-react", () => ({
    FileText: () => <span data-testid="icon-file" />,
    CheckCircle: () => <span data-testid="icon-check" />,
    Clock: () => <span data-testid="icon-clock" />,
    Zap: () => <span data-testid="icon-zap" />,
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children, className }: any) => (
        <div data-testid="card" className={className}>
            {children}
        </div>
    ),
    CardContent: ({ children }: any) => (
        <div data-testid="card-content">{children}</div>
    ),
}));
const stats = {
    total: 100,
    active: 60,
    draft: 30,
    productionStarted: 10,
};
describe("Stats-Cards", () => {
    it("renders stats cards container", () => {
        render(<StatsCards stats={stats} />);

        expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
    });
    it("renders all stat cards", () => {
        render(<StatsCards stats={stats} />);

        const cards = screen.getAllByTestId("card");

        expect(cards).toHaveLength(4);
    });
    it("renders all labels", () => {
        render(<StatsCards stats={stats} />);

        expect(screen.getByText("Total Entries")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
        expect(screen.getByText("Draft")).toBeInTheDocument();
        expect(screen.getByText("Production Started")).toBeInTheDocument();
    });
    it("renders correct stat values", () => {
        render(<StatsCards stats={stats} />);

        expect(screen.getByTestId("stat-total-entries")).toHaveTextContent("100");
        expect(screen.getByTestId("stat-active")).toHaveTextContent("60");
        expect(screen.getByTestId("stat-draft")).toHaveTextContent("30");
        expect(
            screen.getByTestId("stat-production-started")
        ).toHaveTextContent("10");
    });
    it("renders all icons", () => {
        render(<StatsCards stats={stats} />);

        expect(screen.getByTestId("icon-file")).toBeInTheDocument();
        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
        expect(screen.getByTestId("icon-clock")).toBeInTheDocument();
        expect(screen.getByTestId("icon-zap")).toBeInTheDocument();
    });
    it("renders zero values correctly", () => {
        const zeroStats = {
            total: 0,
            active: 0,
            draft: 0,
            productionStarted: 0,
        };

        render(<StatsCards stats={zeroStats} />);

        expect(screen.getByTestId("stat-total-entries")).toHaveTextContent("0");
        expect(screen.getByTestId("stat-active")).toHaveTextContent("0");
    });
})