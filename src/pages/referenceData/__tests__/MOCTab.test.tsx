import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MOCTab } from "../MOCTab";

/* ======================
   MOCKS
====================== */
vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));

vi.mock("@/constants/moc-tab", () => ({
    mocHeaders: ["MOC No", "Start Date", "End Date"],
    mocData: [
        {
            mocNo: 1,
            mocStart: "2024-01-01",
            mocEnd: "2024-01-31",
        },
        {
            mocNo: 2,
            mocStart: "2024-02-01",
            mocEnd: "2024-02-28",
        },
    ],
}));
describe("MOC Tab", () => {
    it("renders table headers", () => {
        render(<MOCTab />);
        expect(screen.getByText("MOC No")).toBeInTheDocument();
        expect(screen.getByText("Start Date")).toBeInTheDocument();
        expect(screen.getByText("End Date")).toBeInTheDocument();
    });
    it("renders all moc rows", () => {
        render(<MOCTab />);
        expect(screen.getByText("MOC 1")).toBeInTheDocument();
        expect(screen.getByText("MOC 2")).toBeInTheDocument();
    });
    it("renders correct moc data values", () => {
        render(<MOCTab />);
        expect(screen.getByText("2024-01-01")).toBeInTheDocument();
        expect(screen.getByText("2024-01-31")).toBeInTheDocument();
        expect(screen.getByText("2024-02-01")).toBeInTheDocument();
        expect(screen.getByText("2024-02-28")).toBeInTheDocument();
    });
    it("renders correct number of rows", () => {
        render(<MOCTab />);
        const rows = screen.getAllByRole("row");
        expect(rows.length).toBe(3);
    });
    it("adds MOC prefix to moc number", () => {
        render(<MOCTab />);
        expect(screen.getByText("MOC 1")).toBeInTheDocument();
    });
})