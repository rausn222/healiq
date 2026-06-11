import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AuditLogTab } from "../AuditLogTab";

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

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children }: any) => (
        <span data-testid="badge">{children}</span>
    ),
}));

vi.mock("lucide-react", () => ({
    Paperclip: () => <span data-testid="icon-paperclip" />,
}));
const logs = [
    {
        id: "1",
        created_at: "2025-01-10T10:30:00Z",
        entity: "Basepack",
        name: "BP-001",
        action: "Update",
        old_status: "Draft",
        new_status: "Active",
        changed_by: "John",
        attachment_link: "http://test.com/file123.pdf",
    },
    {
        id: "2",
        created_at: "2025-01-11T10:30:00Z",
        entity: "Material",
        name: "MAT-1",
        action: "Create",
        old_status: "-",
        new_status: "-",
        changed_by: "Jane",
        attachment_link: "",
    },
];

describe("AuditLogTab", () => {
    it("renders empty state when no data", () => {
        render(<AuditLogTab auditLogs={[]} />);

        expect(
            screen.getByText("No audit logs found.")
        ).toBeInTheDocument();
    });
    it("renders audit log rows", () => {
        render(<AuditLogTab auditLogs={logs} />);

        expect(screen.getByText("Basepack")).toBeInTheDocument();
        expect(screen.getByText("Material")).toBeInTheDocument();

        expect(screen.getByText("BP-001")).toBeInTheDocument();
        expect(screen.getByText("MAT-1")).toBeInTheDocument();
    });
    it("renders badges when status is not '-'", () => {
        render(<AuditLogTab auditLogs={logs} />);

        const badges = screen.getAllByTestId("badge");
        expect(badges.length).toBeGreaterThan(0);

        expect(screen.getByText("Draft")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
    });
    it("renders dash when status is '-'", () => {
        render(<AuditLogTab auditLogs={logs} />);
        const dashes = screen.getAllByText("—");
        expect(dashes.length).toBeGreaterThan(0);
    });
    it("renders attachment link when present", () => {
        render(<AuditLogTab auditLogs={logs} />);
        const link = screen.getByRole("link");
        expect(link).toHaveAttribute("href", "http://test.com/file123.pdf");
        expect(screen.getByTestId("icon-paperclip")).toBeInTheDocument();
    });
    it("renders dash when no attachment", () => {
        render(<AuditLogTab auditLogs={logs} />);
        const dashes = screen.getAllByText("—");
        expect(dashes.length).toBeGreaterThan(0);
    });
    it("renders formatted date", () => {
        render(<AuditLogTab auditLogs={logs} />);
        expect(screen.getAllByText(/2025/).length).toBeGreaterThan(0);
    });
})