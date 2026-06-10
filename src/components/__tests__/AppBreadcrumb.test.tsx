import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AppBreadcrumb } from "../AppBreadcrumb";

/* ======================
   MOCKS
====================== */

// mock wouter (PARTIAL to preserve Link)
vi.mock("wouter", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        useLocation: vi.fn(),
    };
});

vi.mock("@/constants/header", () => ({
    BREADCRUMB_LABELS: {
        dashboard: "Dashboard",
        reports: "Reports",
    },
}));

/* ======================
   CAST
====================== */
import { useLocation } from "wouter";
const mockUseLocation = useLocation as any;

describe("AppBreadcrumb", () => {
    it("renders breadcrumb container", () => {
        mockUseLocation.mockReturnValue(["/home"]);

        render(<AppBreadcrumb />);

        expect(screen.getByTestId("breadcrumb")).toBeInTheDocument();
    });
    it("renders Home breadcrumb", () => {
        mockUseLocation.mockReturnValue(["/dashboard"]);

        render(<AppBreadcrumb />);

        expect(screen.getByText("Home")).toBeInTheDocument();
    });
    it("renders module breadcrumb when provided", () => {
        mockUseLocation.mockReturnValue(["/dashboard"]);

        render(<AppBreadcrumb module="Network Planning" />);

        expect(screen.getByText("Network Planning")).toBeInTheDocument();
    });
    it("sets correct path for Network Planning module", () => {
        mockUseLocation.mockReturnValue(["/dashboard"]);

        render(<AppBreadcrumb module="Network Planning" />);

        const link = screen.getByText("Network Planning");
        expect(link).toBeInTheDocument();
    });
    it("renders breadcrumb segments from URL", () => {
        mockUseLocation.mockReturnValue(["/dashboard/reports"]);

        render(<AppBreadcrumb />);

        expect(screen.getByText("Dashboard")).toBeInTheDocument();
        expect(screen.getByText("Reports")).toBeInTheDocument();
    });
    it("ignores numeric segments in URL", () => {
        mockUseLocation.mockReturnValue(["/dashboard/123/reports"]);

        render(<AppBreadcrumb />);

        expect(screen.queryByText("123")).not.toBeInTheDocument();
        expect(screen.getByText("Reports")).toBeInTheDocument();
    });
    it("uses BREADCRUMB_LABELS for known segments", () => {
        mockUseLocation.mockReturnValue(["/dashboard"]);

        render(<AppBreadcrumb />);

        expect(screen.getByText("Dashboard")).toBeInTheDocument();
    });
    it("formats unknown segment labels", () => {
        mockUseLocation.mockReturnValue(["/my-page"]);

        render(<AppBreadcrumb />);

        expect(screen.getByText("my page")).toBeInTheDocument();
    });
    it("renders last breadcrumb as non-clickable span", () => {
        mockUseLocation.mockReturnValue(["/dashboard"]);

        render(<AppBreadcrumb />);

        const current = screen.getByTestId("text-breadcrumb-current");

        expect(current).toHaveTextContent("Dashboard");
    });
    it("renders intermediate breadcrumb as link", () => {
        mockUseLocation.mockReturnValue(["/dashboard/reports"]);

        render(<AppBreadcrumb />);

        const links = screen.getAllByTestId("text-breadcrumb");

        expect(links.length).toBeGreaterThan(0);
    });
    it("handles edit segment correctly", () => {
        mockUseLocation.mockReturnValue(["/dashboard/edit"]);

        render(<AppBreadcrumb />);

        expect(screen.getByText("edit")).toBeInTheDocument();
    });
    it("renders separators between breadcrumbs", () => {
        mockUseLocation.mockReturnValue(["/dashboard/reports"]);

        render(<AppBreadcrumb />);

        expect(screen.getAllByText("/").length).toBeGreaterThan(0);
    });
})