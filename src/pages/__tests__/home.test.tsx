import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import HomePage from "../home";

const mockNavigate = vi.fn();
const mockUseNetworkEntries = vi.fn();

vi.mock("wouter", () => ({
    useLocation: () => ["/", mockNavigate],
}));

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => mockUseNetworkEntries(),
}));

vi.mock("@/components/unilever-header", () => ({
    UnileverHeader: () => <div data-testid="unilever-header" />,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        Layers: () => <div data-testid="icon-layers" />,
    };
});

describe("HomePage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseNetworkEntries.mockReturnValue({
            userData: { data: { roles: [{ role_name: "Admin" }] } },
        });
    });

    it("shows loader until auth user data is available", () => {
        mockUseNetworkEntries.mockReturnValue({ userData: undefined });

        render(<HomePage />);

        expect(screen.getByTestId("home-loader")).toBeInTheDocument();
        expect(screen.queryByTestId("module-card-dashboard")).not.toBeInTheDocument();
    });

    it("renders module cards once userData is available", () => {
        render(<HomePage />);

        expect(screen.getByTestId("module-card-network")).toBeInTheDocument();
    });
});
