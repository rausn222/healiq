import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import React from "react";

import { PeoplePicker } from "../people-picker";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";

/* ───────────────────────── MOCKS ───────────────────────── */

vi.mock("@/controllers/useUserManagementEntries", () => ({
  useUserManagementEntries: vi.fn(),
}));

vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<any>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn().mockReturnValue({ data: undefined }),
  };
});

vi.mock("@/components/ui/input", async () => {
  const React = await import("react");
  return {
    Input: React.forwardRef<HTMLInputElement, any>((props, ref) => (
      <input ref={ref} {...props} />
    )),
  };
});

vi.mock("lucide-react", () => ({
  ChevronDown: () => <span>Chevron</span>,
  Search: () => <span>Search</span>,
  X: () => <span>X</span>,
  UserCircle: () => <span>User</span>,
}));

/* ───────────────────────── DATA ───────────────────────── */

const mockUsers = [
  {
    user_id: 1,
    full_name: "John Doe",
    email: "john@test.com",
    is_active: true,
    roles: [{ role_name: "Network Planner" }],
    business_groups: [{ bg: "BG1" }],
  },
  {
    user_id: 2,
    full_name: "Jane Smith",
    email: "jane@test.com",
    is_active: true,
    roles: [{ role_name: "Super User" }],
    business_groups: [{ bg: "BG2" }],
  },
  {
    user_id: 3,
    full_name: "No Role User",
    email: null,
    is_active: false,
    roles: [],
    business_groups: [],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  (useUserManagementEntries as any).mockReturnValue({
    userDataFinal: mockUsers,
  });
});

/* ───────────────────────── TESTS ───────────────────────── */

describe("PeoplePicker", () => {
  it("renders placeholder when no value selected", () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);
    expect(screen.getByText("Select a person...")).toBeInTheDocument();
  });

  it("opens dropdown on click", async () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    expect(
      screen.getByTestId("input-people-search")
    ).toBeInTheDocument();
  });

  it("closes dropdown on outside click", async () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    fireEvent.mouseDown(document.body);

    expect(
      screen.queryByTestId("input-people-search")
    ).not.toBeInTheDocument();
  });

  it("does not open dropdown when disabled", async () => {
    render(
      <PeoplePicker value={null} onChange={vi.fn()} disabled />
    );

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    expect(
      screen.queryByTestId("input-people-search")
    ).not.toBeInTheDocument();
  });

  it("filters users by name", async () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    await userEvent.type(
      screen.getByTestId("input-people-search"),
      "John"
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(
      screen.queryByText("Jane Smith")
    ).not.toBeInTheDocument();
  });

  it("filters users by business group search", async () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    await userEvent.type(
      screen.getByTestId("input-people-search"),
      "BG2"
    );

    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("renders only Network Planner and Super User", async () => {
    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    expect(
      screen.queryByText("No Role User")
    ).not.toBeInTheDocument();
  });

  it("applies businessGroup filter but still shows Super User", async () => {
    render(
      <PeoplePicker
        value={null}
        onChange={vi.fn()}
        businessGroup="BG1"
      />
    );

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("shows empty state when no eligible users exist", async () => {
    (useUserManagementEntries as any).mockReturnValue({
      userDataFinal: [
        {
          user_id: 99,
          full_name: "Viewer Only",
          email: "v@test.com",
          is_active: true,
          roles: [{ role_name: "Viewer" }],
          business_groups: [{ bg: "BG1" }],
        },
      ],
    });

    render(<PeoplePicker value={null} onChange={vi.fn()} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    expect(
      screen.getByText("No matching team members")
    ).toBeInTheDocument();
  });

  it("selects a user and calls onChange", async () => {
    const onChange = vi.fn();

    render(<PeoplePicker value={null} onChange={onChange} />);

    await userEvent.click(
      screen.getByTestId("button-people-picker-toggle")
    );

    await userEvent.click(
      screen.getByTestId("option-person-john-doe")
    );

    expect(onChange).toHaveBeenCalledWith("John Doe");
  });

  it("renders selected user state", () => {
    render(
      <PeoplePicker value="John Doe" onChange={vi.fn()} />
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(
      screen.getByText("Network Planner")
    ).toBeInTheDocument();
  });
});