import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import {
    MstnBadge,
    MatStatusBadge,
    YNBadge,
    BpStatusBadge,
    NwStatusBadge,
    SrTypeBadge,
} from "../Badges";

/* ======================
   MOCKS
====================== */
vi.mock("lucide-react", () => ({
    CheckCircle2: () => <span data-testid="icon-check" />,
    XCircle: () => <span data-testid="icon-cross" />,
    Clock: () => <span data-testid="icon-clock" />,
    ArrowRightLeft: () => <span data-testid="icon-arrow" />,
    Globe: () => <span data-testid="icon-globe" />,
    Waypoints: () => <span data-testid="icon-waypoints" />,
    Shuffle: () => <span data-testid="icon-shuffle" />,
    GitCommit: () => <span data-testid="icon-fallback" />,
}));

vi.mock("@/lib/constants", () => ({
    YES_LABEL: "Yes",
    NO_LABEL: "No",
}));

describe("MstnBadge", () => {
    it("renders YES badge", () => {
        render(<MstnBadge status="Yes" />);

        expect(screen.getByText("Yes")).toBeInTheDocument();
        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
    });

    it("renders NO badge", () => {
        render(<MstnBadge status="No" />);

        expect(screen.getByText("No")).toBeInTheDocument();
        expect(screen.getByTestId("icon-cross")).toBeInTheDocument();
    });
});
describe("MatStatusBadge", () => {
    it("renders OK status", () => {
        render(<MatStatusBadge status="OK" />);

        expect(screen.getByText("OK")).toBeInTheDocument();
        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
    });

    it("renders Issue status", () => {
        render(<MatStatusBadge status="Issue" />);

        expect(screen.getByText("Issue")).toBeInTheDocument();
        expect(screen.getByTestId("icon-cross")).toBeInTheDocument();
    });

    it("renders In Progress status", () => {
        render(<MatStatusBadge status="In Progress" />);

        expect(screen.getByText("In Progress")).toBeInTheDocument();
        expect(screen.getByTestId("icon-clock")).toBeInTheDocument();
    });

    it("falls back to In Progress for unknown status", () => {
        render(<MatStatusBadge status="Unknown" />);

        expect(screen.getByText("Unknown")).toBeInTheDocument();
        expect(screen.getByTestId("icon-clock")).toBeInTheDocument();
    });
});
describe("YNBadge", () => {
    it("renders Y correctly", () => {
        render(<YNBadge val="Y" />);

        expect(screen.getByText("Y")).toBeInTheDocument();
    });

    it("renders N correctly", () => {
        render(<YNBadge val="N" />);

        expect(screen.getByText("N")).toBeInTheDocument();
    });
});
describe("BpStatusBadge", () => {
    it("renders known status", () => {
        render(<BpStatusBadge status="Draft" />);

        expect(screen.getByText("Draft")).toBeInTheDocument();
    });

    it("renders fallback for unknown status", () => {
        render(<BpStatusBadge status="Unknown" />);

        expect(screen.getByText("Unknown")).toBeInTheDocument();
    });
});
describe("NwStatusBadge", () => {
    it("renders known status", () => {
        render(<NwStatusBadge status="Active" />);

        expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("renders fallback for unknown status", () => {
        render(<NwStatusBadge status="Unknown" />);

        expect(screen.getByText("Unknown")).toBeInTheDocument();
    });
});
describe("SrTypeBadge", () => {
    it("renders known type", () => {
        render(<SrTypeBadge srType="geo-extension" />);

        expect(screen.getByText("Geo Extension")).toBeInTheDocument();
        expect(screen.getByTestId("icon-globe")).toBeInTheDocument();
    });

    it("renders another known type", () => {
        render(<SrTypeBadge srType="channel-extension" />);

        expect(screen.getByText("Channel Extension")).toBeInTheDocument();
        expect(screen.getByTestId("icon-waypoints")).toBeInTheDocument();
    });

    it("falls back for unknown type", () => {
        render(<SrTypeBadge srType="custom-type" />);

        expect(screen.getByText("custom-type")).toBeInTheDocument();
        expect(screen.getByTestId("icon-fallback")).toBeInTheDocument();
    });
});
