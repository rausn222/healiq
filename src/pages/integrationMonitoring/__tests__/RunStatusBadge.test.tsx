import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import RunStatusBadge from "../RunStatusBadge";

/* ======================
   MOCKS
====================== */
vi.mock("lucide-react", () => ({
    CheckCircle2: () => <span data-testid="icon-success" />,
    AlertTriangle: () => <span data-testid="icon-partial" />,
    XCircle: () => <span data-testid="icon-failed" />,
}));

vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.join(" "),
}));
describe("RunStatusBadge", () => {
    it("renders SUCCESS status correctly", () => {
        render(<RunStatusBadge status="SUCCESS" as any />);

        expect(screen.getByText("Success")).toBeInTheDocument();
        expect(screen.getByTestId("icon-success")).toBeInTheDocument();
    });
    it("renders PARTIAL status correctly", () => {
        render(<RunStatusBadge status="PARTIAL" as any />);

        expect(screen.getByText("Partial")).toBeInTheDocument();
        expect(screen.getByTestId("icon-partial")).toBeInTheDocument();
    });
    it("renders FAILED status correctly", () => {
        render(<RunStatusBadge status="FAILED" as any />);

        expect(screen.getByText("Failed")).toBeInTheDocument();
        expect(screen.getByTestId("icon-failed")).toBeInTheDocument();
    });
    it("applies status-specific class", () => {
        const { container } = render(
            <RunStatusBadge status="SUCCESS" as any />
        );

        const span = container.querySelector("span");

        expect(span).toHaveClass("bg-emerald-50");
    });
    it("renders only one icon per status", () => {
        render(<RunStatusBadge status="FAILED" as any />);

        expect(screen.queryByTestId("icon-success")).not.toBeInTheDocument();
        expect(screen.queryByTestId("icon-partial")).not.toBeInTheDocument();
        expect(screen.getByTestId("icon-failed")).toBeInTheDocument();
    });
})