import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import CbuInfo from "../cbu-info";
import { TooltipProvider } from "@/components/ui/tooltip";

const renderWithTooltipProvider = (ui: React.ReactElement) => {
    return render(
        <TooltipProvider>
            {ui}
        </TooltipProvider>
    );
};

describe("CbuInfo", () => {
    it("renders CBU code", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription="Test Material"
                brand="Test Brand"
            />
        );

        expect(screen.getByText("CBU")).toBeInTheDocument();
        expect(screen.getByText("CBU-001")).toBeInTheDocument();
    });

    it("renders material description", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription="Test Material"
                brand="Test Brand"
            />
        );

        expect(screen.getByText("Test Material")).toBeInTheDocument();
    });

    it("renders brand", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription="Test Material"
                brand="Test Brand"
            />
        );

        expect(screen.getByText("Test Brand")).toBeInTheDocument();
    });

    it("does not render material description when materialDescription is empty", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription=""
                brand="Test Brand"
            />
        );

        expect(screen.queryByText("Test Material")).not.toBeInTheDocument();
    });

    it("does not render material description when materialDescription is null", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription={null as any}
                brand="Test Brand"
            />
        );

        expect(screen.queryByText("Test Material")).not.toBeInTheDocument();
    });

    it("renders safely when cbuCode is null", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode={null as any}
                materialDescription="Test Material"
                brand="Test Brand"
            />
        );

        expect(screen.getByText("CBU")).toBeInTheDocument();
        expect(screen.getByText("Test Material")).toBeInTheDocument();
        expect(screen.getByText("Test Brand")).toBeInTheDocument();
    });

    it("renders safely when brand is null", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription="Test Material"
                brand={null as any}
            />
        );

        expect(screen.getByText("CBU-001")).toBeInTheDocument();
        expect(screen.getByText("Test Material")).toBeInTheDocument();
    });

    it("renders safely when all props are null", () => {
        renderWithTooltipProvider(
            <CbuInfo
                cbuCode={null as any}
                materialDescription={null as any}
                brand={null as any}
            />
        );

        expect(screen.getByText("CBU")).toBeInTheDocument();
        expect(screen.queryByText("Test Material")).not.toBeInTheDocument();
    });

    it("has root container styling classes", () => {
        const { container } = renderWithTooltipProvider(
            <CbuInfo
                cbuCode="CBU-001"
                materialDescription="Test Material"
                brand="Test Brand"
            />
        );

        const root = container.firstChild as HTMLElement;

        expect(root).toHaveClass("bg-muted/40");
        expect(root).toHaveClass("rounded-lg");
        expect(root).toHaveClass("flex");
        expect(root).toHaveClass("border");
    });
});