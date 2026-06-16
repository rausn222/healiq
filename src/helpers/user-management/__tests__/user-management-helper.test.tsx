import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
    deptAllowed,
    availableDepts,
    getBgLeadsRemovedByRoleChange,
    getBgLeadsRemovedByBgChange,
    isFormValid,
    shouldRemoveBgLeadsByRole,
    checkBgLeadConflicts,
    userHasRole,
    RoleBadge,
    AvatarInitials,
    StatCard,
    renderActions,
    renderStatus,
    renderBusinessGroup,
    renderRoles,
    PermIcon,
} from "../user-management-helper";

vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...props }: any) => (
        <button {...props}>{children}</button>
    ),
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<any>();

    return {
        ...actual,
        Check: () => <span data-testid="icon-check" />,
        Minus: () => <span data-testid="icon-minus" />,
        Crown: () => <span data-testid="icon-crown" />,
    };
});

vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.filter(Boolean).join(" "),
}));
vi.mock("@/helpers/user-management-helper", async (importOriginal) => {
    const actual = await importOriginal<any>();

    return {
        ...actual,
        BgLeadBadge: ({ bgList }: any) => (
            <div data-testid="bg-lead-badge">
                {bgList || "badge"}
            </div>
        ),
    };
});

// ─── deptAllowed ──────────────────────────────────────────────────────────────
describe("deptAllowed", () => {
    it("returns false for unknown department", () => {
        expect(deptAllowed("NonExistent", "Viewer")).toBe(false);
    });

    it("allows 'Supply Chain' for any role (allowedRoles: 'all')", () => {
        expect(deptAllowed("Supply Chain", "Viewer")).toBe(true);
        expect(deptAllowed("Supply Chain", "Network Planner")).toBe(true);
    });

    it("allows 'Finance' only for Viewer", () => {
        expect(deptAllowed("Finance", "Viewer")).toBe(true);
        expect(deptAllowed("Finance", "Network Planner")).toBe(false);
    });

    it("allows 'NCSM' for Viewer and Super User", () => {
        expect(deptAllowed("NCSM", "Viewer")).toBe(true);
        expect(deptAllowed("NCSM", "Super User")).toBe(true);
        expect(deptAllowed("NCSM", "Network Planner")).toBe(false);
    });

    it("returns true for all depts when role is empty", () => {
        // empty role → returns true regardless of dept config
        expect(deptAllowed("Finance", "")).toBe(true);
    });
});

// ─── availableDepts ───────────────────────────────────────────────────────────
describe("availableDepts", () => {
    it("returns all depts for empty role", () => {
        const depts = availableDepts("");
        expect(depts).toContain("Supply Chain");
        expect(depts).toContain("Finance");
        expect(depts).toContain("NCSM");
    });

    it("returns only allowed depts for Viewer", () => {
        const depts = availableDepts("Viewer");
        expect(depts).toContain("Supply Chain");
        expect(depts).toContain("Finance");
        expect(depts).toContain("NCSM");
    });

    it("excludes restricted depts for Network Planner", () => {
        const depts = availableDepts("Network Planner");
        expect(depts).toContain("Supply Chain");
        expect(depts).not.toContain("Finance");
        expect(depts).not.toContain("NCSM");
    });
});

// ─── getBgLeadsRemovedByRoleChange ────────────────────────────────────────────
describe("getBgLeadsRemovedByRoleChange", () => {
    it("returns bgLeads when edit mode and role is Viewer", () => {
        expect(getBgLeadsRemovedByRoleChange("edit", ["Homecare"], "Viewer")).toEqual(["Homecare"]);
    });

    it("returns bgLeads when edit mode and role is Super User", () => {
        expect(getBgLeadsRemovedByRoleChange("edit", ["Foods"], "Super User")).toEqual(["Foods"]);
    });

    it("returns empty array when edit mode and role is Network Planner", () => {
        expect(getBgLeadsRemovedByRoleChange("edit", ["Foods"], "Network Planner")).toEqual([]);
    });

    it("returns empty array when mode is add", () => {
        expect(getBgLeadsRemovedByRoleChange("add", ["Homecare"], "Viewer")).toEqual([]);
    });

    it("returns empty array when initialBgLeadFor is empty", () => {
        expect(getBgLeadsRemovedByRoleChange("edit", [], "Viewer")).toEqual([]);
    });
});

// ─── getBgLeadsRemovedByBgChange ──────────────────────────────────────────────
describe("getBgLeadsRemovedByBgChange", () => {
    it("returns bgLeads when edit mode and department changes", () => {
        const result = getBgLeadsRemovedByBgChange(
            "edit",
            ["Homecare"],
            { departments: ["Supply Chain"] },
            ["Finance"]
        );
        expect(result).toEqual(["Homecare"]);
    });

    it("returns empty when department stays the same", () => {
        const result = getBgLeadsRemovedByBgChange(
            "edit",
            ["Homecare"],
            { departments: ["Supply Chain"] },
            ["Supply Chain"]
        );
        expect(result).toEqual([]);
    });

    it("returns empty when mode is add", () => {
        const result = getBgLeadsRemovedByBgChange("add", ["Homecare"], { departments: ["Supply Chain"] }, ["Finance"]);
        expect(result).toEqual([]);
    });

    it("returns empty when initialBgLeadFor is empty", () => {
        const result = getBgLeadsRemovedByBgChange("edit", [], { departments: ["Supply Chain"] }, ["Finance"]);
        expect(result).toEqual([]);
    });

    it("returns empty when initial departments are not defined", () => {
        const result = getBgLeadsRemovedByBgChange("edit", ["Homecare"], {}, ["Finance"]);
        expect(result).toEqual([]);
    });
});

// ─── isFormValid ──────────────────────────────────────────────────────────────
describe("isFormValid", () => {
    const validForm = {
        name: "Alice",
        email: "alice@example.com",
        role: "Network Planner" as const,
        departments: ["Supply Chain"],
        bg_lead_for: [],
        admin: false,
    };

    it("returns true when all fields valid and replacements selected", () => {
        expect(isFormValid(validForm, true)).toBeTruthy();
    });

    it("returns false when name is empty", () => {
        expect(isFormValid({ ...validForm, name: "" }, true)).toBeFalsy();
    });

    it("returns false when email is empty", () => {
        expect(isFormValid({ ...validForm, email: "" }, true)).toBeFalsy();
    });

    it("returns false when role is empty", () => {
        expect(isFormValid({ ...validForm, role: "" as any }, true)).toBeFalsy();
    });

    it("returns false when not all replacements selected", () => {
        expect(isFormValid(validForm, false)).toBeFalsy();
    });

    it("Viewer/Super User don't need departments", () => {
        expect(isFormValid({ ...validForm, role: "Viewer" as const, departments: [] }, true)).toBeTruthy();
        expect(isFormValid({ ...validForm, role: "Super User" as const, departments: [] }, true)).toBeTruthy();
    });

    it("Network Planner needs at least one department", () => {
        expect(isFormValid({ ...validForm, departments: [] }, true)).toBeFalsy();
    });
});

// ─── shouldRemoveBgLeadsByRole ────────────────────────────────────────────────
describe("shouldRemoveBgLeadsByRole", () => {
    it("returns true in edit mode with bgLeads and Viewer role", () => {
        expect(shouldRemoveBgLeadsByRole("edit", ["Homecare"], "Viewer")).toBe(true);
    });

    it("returns false in add mode", () => {
        expect(shouldRemoveBgLeadsByRole("add", ["Homecare"], "Viewer")).toBe(false);
    });

    it("returns false when no initialBgLeadFor", () => {
        expect(shouldRemoveBgLeadsByRole("edit", [], "Viewer")).toBe(false);
    });

    it("returns false for Network Planner role", () => {
        expect(shouldRemoveBgLeadsByRole("edit", ["Homecare"], "Network Planner")).toBe(false);
    });
});

// ─── checkBgLeadConflicts ─────────────────────────────────────────────────────
describe("checkBgLeadConflicts", () => {
    const alice = { id: "u1", name: "Alice" } as any;

    it("returns conflicts when another user is BG lead", () => {
        const conflicts = checkBgLeadConflicts(
            ["Homecare"],
            "add",
            [],
            (bg) => (bg === "Homecare" ? [alice] : [])
        );
        expect(conflicts).toHaveLength(1);
        expect(conflicts[0].bg).toBe("Homecare");
        expect(conflicts[0].users).toContain(alice);
    });

    it("skips BG if user is already lead for it (edit mode)", () => {
        const conflicts = checkBgLeadConflicts(
            ["Homecare"],
            "edit",
            ["Homecare"],
            (bg) => [alice]
        );
        expect(conflicts).toHaveLength(0);
    });

    it("returns empty when no existing leads", () => {
        const conflicts = checkBgLeadConflicts(["Homecare"], "add", [], () => []);
        expect(conflicts).toHaveLength(0);
    });
});

// ─── userHasRole ──────────────────────────────────────────────────────────────
describe("userHasRole", () => {
    it("returns true when role matches primary role", () => {
        const u: any = { role: "Viewer", roles: [] };
        expect(userHasRole(u, "Viewer")).toBe(true);
    });

    it("returns true when role is in roles array", () => {
        const u: any = { role: "Viewer", roles: [{ role_name: "Network Planner" }] };
        expect(userHasRole(u, "Network Planner")).toBe(true);
    });

    it("returns true when checking Admin via roles array", () => {
        const u: any = { role: "Viewer", roles: [{ role_name: "Admin" }] };
        expect(userHasRole(u, "Admin")).toBe(true);
    });

    it("returns false when role not present", () => {
        const u: any = { role: "Viewer", roles: [] };
        expect(userHasRole(u, "Network Planner")).toBe(false);
    });

    it("returns false for Admin when not in roles array", () => {
        const u: any = { role: "Viewer", roles: [{ role_name: "Viewer" }] };
        expect(userHasRole(u, "Admin")).toBe(false);
    });
});

// ─── RoleBadge component ──────────────────────────────────────────────────────
describe("RoleBadge", () => {
    it("renders the role name", () => {
        render(<RoleBadge role="Viewer" />);
        expect(screen.getByText("Viewer")).toBeInTheDocument();
    });

    it("renders gracefully for unknown role", () => {
        render(<RoleBadge role={"Unknown Role" as any} />);
        expect(screen.getByText("Unknown Role")).toBeInTheDocument();
    });
});

// ─── AvatarInitials component ─────────────────────────────────────────────────
describe("AvatarInitials", () => {
    it("renders first 2 initials of name", () => {
        render(<AvatarInitials name="Alice Bob" isActive={true} />);
        expect(screen.getByText("AB")).toBeInTheDocument();
    });

    it("renders a single initial for single-word name", () => {
        render(<AvatarInitials name="Alice" isActive={false} />);
        expect(screen.getByText("A")).toBeInTheDocument();
    });

    it("applies active gradient when isActive is true", () => {
        const { container } = render(<AvatarInitials name="Alice Bob" isActive={true} />);
        expect(container.firstChild).toHaveClass("from-[#1f36c7]");
    });

    it("applies slate colour when isActive is false", () => {
        const { container } = render(<AvatarInitials name="Alice Bob" isActive={false} />);
        expect(container.firstChild).toHaveClass("bg-slate-300");
    });
});

// ─── StatCard component ───────────────────────────────────────────────────────
describe("StatCard", () => {
    it("renders label and value", () => {
        render(<StatCard label="Total Users" value={42} color="from-blue-500" testId="stat-total" />);
        expect(screen.getByTestId("stat-total")).toBeInTheDocument();
        expect(screen.getByText("42")).toBeInTheDocument();
        expect(screen.getByText("Total Users")).toBeInTheDocument();
    });
});

const user = {
    id: "1",
    name: "Alice",
    email: "alice@test.com",
    isActive: true,
};
const activeUser = { isActive: true } as any;
const baseUser = {
    isActive: true,
    role: "Viewer",
};

describe("render Actions", () => {
    it("renders activate button for inactive user", () => {
        const inactiveUser = { ...user, isActive: false };
        const openActivate = vi.fn();
        render(
            renderActions(
                inactiveUser as any,
                undefined,
                vi.fn(),
                vi.fn(),
                openActivate
            )
        );
        const btn = screen.getByRole("button");
        expect(btn).toBeInTheDocument();
        fireEvent.click(btn);
        expect(openActivate).toHaveBeenCalledWith(inactiveUser);
    });
    it("renders active status correctly", () => {
        render(renderStatus({ isActive: true } as any));
        const text = screen.getByText("Active");
        expect(text).toBeInTheDocument();
        expect(text).toHaveClass("text-emerald-700");
    });

    it("renders inactive status correctly", () => {
        render(renderStatus({ isActive: false } as any));
        const text = screen.getByText("Inactive");
        expect(text).toBeInTheDocument();
        expect(text).toHaveClass("text-slate-500");
    });
    it("renders only one correct icon per state", () => {
        render(renderStatus(activeUser));
        expect(screen.queryByTestId("icon-inactive")).not.toBeInTheDocument();
    });
    it("renders underscore for inactive user", () => {
        render(renderBusinessGroup({ isActive: false } as any));
        expect(screen.getByText("_")).toBeInTheDocument();
    });
    it("renders department for active user", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "Supply Chain",
                bg_lead: null,
            } as any)
        );
        expect(screen.getByText("Supply Chain")).toBeInTheDocument();
    });
    it("shows fallback dash when department is missing", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "",
                bg_lead: null,
            } as any)
        );
        expect(screen.getByText("—")).toBeInTheDocument();
    });
    it("renders BgLeadBadge when bg_lead is valid string", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "Finance",
                bg_lead: "Finance",
            } as any)
        );
        expect(screen.getByText("Finance")).toBeInTheDocument();
    });
    it("does not render badge when bg_lead is '—'", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "Finance",
                bg_lead: "—",
            } as any)
        );
        expect(screen.queryByTestId("bg-lead-badge")).not.toBeInTheDocument();
    });
    it("renders badge when bg_lead is truthy non-string", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "Finance",
                bg_lead: true,
            } as any)
        );
        expect(screen.getByText("Finance")).toBeInTheDocument();
    });

    it("does not render badge when bg_lead is falsy", () => {
        render(
            renderBusinessGroup({
                isActive: true,
                department: "Finance",
                bg_lead: null,
            } as any)
        );
        expect(screen.queryByTestId("bg-lead-badge")).not.toBeInTheDocument();
    });
    it("falls back to user.role when roles is undefined", () => {
        render(renderRoles({ ...baseUser, roles: undefined } as any));
        expect(screen.getByText("Viewer")).toBeInTheDocument();
    });
    it("renders multiple roles", () => {
        const user = {
            isActive: true,
            role: "Viewer",
            roles: [
                { role_name: "Viewer" },
                { role_name: "Network Planner" },
            ],
        };
        render(renderRoles(user as any));
        expect(screen.getByText("Viewer")).toBeInTheDocument();
        expect(screen.getByText("Network Planner")).toBeInTheDocument();
    });
    it("places Admin role last", () => {
        const user = {
            isActive: true,
            role: "Viewer",
            roles: [
                { role_name: "Admin" },
                { role_name: "Viewer" },
            ],
        };
        render(renderRoles(user as any));
        const elements = screen.getAllByText(/Admin|Viewer/);
        expect(elements[1]).toHaveTextContent("Admin");
    });
    it("falls back to user.role when roles empty", () => {
        render(
            renderRoles({
                isActive: true,
                role: "Viewer",
                roles: [],
            } as any)
        );
        expect(screen.getByText("Viewer")).toBeInTheDocument();
    });
    it("renders underscore for inactive user", () => {
        render(renderRoles({ isActive: false } as any));
        expect(screen.getByText("_")).toBeInTheDocument();
    });
    it("renders full permission icon with correct styles", () => {
        const { container } = render(<PermIcon level="full" />);
        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
        const wrapper = container.firstChild as HTMLElement;
        expect(wrapper).toHaveClass("bg-emerald-100");
    });
    it("renders partial permission icon with correct styles", () => {
        const { container } = render(<PermIcon level="partial" />);
        expect(screen.getByTestId("icon-minus")).toBeInTheDocument();
        const wrapper = container.firstChild as HTMLElement;
        expect(wrapper).toHaveClass("bg-amber-100");
    });
    it("renders fallback icon for no permission", () => {
        const { container } = render(<PermIcon level={"none" as any} />);
        expect(screen.getByText("✕")).toBeInTheDocument();
        const wrapper = container.firstChild as HTMLElement;
        expect(wrapper).toHaveClass("bg-slate-100");
    });
    it("does not render check or minus icon for none", () => {
        render(<PermIcon level={"none" as any} />);
        expect(screen.queryByTestId("icon-check")).not.toBeInTheDocument();
        expect(screen.queryByTestId("icon-minus")).not.toBeInTheDocument();
    });
})