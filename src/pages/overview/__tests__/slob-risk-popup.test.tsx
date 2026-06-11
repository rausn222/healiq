import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import SlobRiskPopup from "../slob-risk-popup";

vi.mock("@/components/ui/dialog", () => ({
    Dialog:            ({ open, children }: any) => open ? <div role="dialog">{children}</div> : null,
    DialogContent:     ({ children }: any) => <div>{children}</div>,
    DialogHeader:      ({ children }: any) => <div>{children}</div>,
    DialogTitle:       ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
}));

vi.mock("@/components/ui/table", () => ({
    Table:       ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody:   ({ children }: any) => <tbody>{children}</tbody>,
    TableRow:    ({ children }: any) => <tr>{children}</tr>,
    TableHead:   ({ children }: any) => <th>{children}</th>,
    TableCell:   ({ children }: any) => <td>{children}</td>,
}));

describe("SlobRiskPopup", () => {
    const onOpenChange = vi.fn();

    it("renders nothing when open is false", () => {
        render(<SlobRiskPopup open={false} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders the dialog when open is true", () => {
        render(<SlobRiskPopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("renders the title 'SLOB Risk'", () => {
        render(<SlobRiskPopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.getByText("SLOB Risk")).toBeInTheDocument();
    });

    it("renders the description text", () => {
        render(<SlobRiskPopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.getByText(/Predecessor DOH exceeds Successor DOH/)).toBeInTheDocument();
    });

    it("renders all table column headers", () => {
        render(<SlobRiskPopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.getByText("CBU Code")).toBeInTheDocument();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.getByText("Predecessor Code")).toBeInTheDocument();
        expect(screen.getByText("Predecessor DOH")).toBeInTheDocument();
        expect(screen.getByText("Successor DOH")).toBeInTheDocument();
        expect(screen.getByText("Last Updated")).toBeInTheDocument();
    });
});
