import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import RolesPermissionsTab from "../RolesPermissionTab";

/* ======================
   MOCKS
====================== */
vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.join(" "),
}));

vi.mock("@/helpers/user-management/user-management-helper", () => ({
    PermIcon: vi.fn(() => <span data-testid="perm-icon" />),
}));

vi.mock("@/lib/constants", () => ({
    rolePermission: {
        fullPermission: "Full",
        partialPermission: "Partial",
        none: "None",
    },
}));

vi.mock("@shared/types/user", () => ({
    ROLES: ["ADMIN", "USER"],
    ROLE_CONFIG: {
        ADMIN: { color: "text-red" },
        USER: { color: "text-blue" },
    },
    PERMISSION_MATRIX: [
        {
            action: "Create",
            ADMIN: "full",
            USER: "partial",
        },
        {
            action: "Delete",
            ADMIN: "full",
            USER: "none",
        },
    ],
}));
describe("RolesPermissionTab", () => {
    it("renders permissions matrix header and legend labels", () => {
        render(<RolesPermissionsTab />);

        expect(screen.getByText("Permissions Matrix")).toBeInTheDocument();

        expect(screen.getByText("Full")).toBeInTheDocument();
        expect(screen.getByText("Partial")).toBeInTheDocument();
        expect(screen.getByText("None")).toBeInTheDocument();
    });
    it("renders role headers", () => {
        render(<RolesPermissionsTab />);

        expect(screen.getByText("ADMIN")).toBeInTheDocument();
        expect(screen.getByText("USER")).toBeInTheDocument();
    });
    it("renders permission actions", () => {
        render(<RolesPermissionsTab />);

        expect(screen.getByText("Create")).toBeInTheDocument();
        expect(screen.getByText("Delete")).toBeInTheDocument();
    });
    it("renders permission icons for each role-action combination", () => {
        render(<RolesPermissionsTab />);

        // 2 rows × 2 roles = 4 icons
        const icons = screen.getAllByTestId("perm-icon");

        expect(icons.length).toBe(4);
    });
    it("renders table structure", () => {
        render(<RolesPermissionsTab />);

        expect(screen.getByText("Permission")).toBeInTheDocument();
    });
    it("maps each role cell correctly", () => {
        render(<RolesPermissionsTab />);

        const rows = screen.getAllByText(/Create|Delete/);
        expect(rows.length).toBe(2);
    });

})