import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { DimensionsTab } from "../DimensionsTab";

/* ======================
   MOCKS
====================== */

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardHeader: ({ children, className }: any) => <div className={className}>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/helpers/edit-entry/edit-entry-helper", () => ({
    ReadOnlyField: ({ label, value, testId }: any) => (
        <div>
            <label>{label}</label>
            <span data-testid={testId}>{value ?? ""}</span>
        </div>
    ),
}));

/* ======================
   TEST DATA
====================== */

const fullForm = {
    caseConfig: "12x500ml",
    ean: "1234567890123",
    itf: "01234567890123",
    netWeight: 500,
    grossWeight: 550,
    length: 300,
    width: 200,
    height: 150,
    shelfLife: 365,
};

const emptyForm = {
    caseConfig: undefined,
    ean: undefined,
    itf: undefined,
    netWeight: null,
    grossWeight: null,
    length: null,
    width: null,
    height: null,
    shelfLife: null,
};

const entry = {};

/* ======================
   TESTS
====================== */

describe("DimensionsTab", () => {

    /* ---------- Rendering ---------- */

    it("renders the card container", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("card")).toBeInTheDocument();
    });

    it("renders the section heading", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByText("Dimensions & Packaging")).toBeInTheDocument();
    });

    it("renders all field labels", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);

        expect(screen.getByText("Case Config")).toBeInTheDocument();
        expect(screen.getByText("EAN")).toBeInTheDocument();
        expect(screen.getByText("ITF")).toBeInTheDocument();
        expect(screen.getByText("Net Weight (g)")).toBeInTheDocument();
        expect(screen.getByText("Gross Weight (g)")).toBeInTheDocument();
        expect(screen.getByText("Length (mm)")).toBeInTheDocument();
        expect(screen.getByText("Width (mm)")).toBeInTheDocument();
        expect(screen.getByText("Height (mm)")).toBeInTheDocument();
        expect(screen.getByText("Shelf Life (Days)")).toBeInTheDocument();
    });

    /* ---------- String fields ---------- */

    it("renders caseConfig value", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-case-config")).toHaveTextContent("12x500ml");
    });

    it("renders EAN value", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-ean")).toHaveTextContent("1234567890123");
    });

    it("renders ITF value", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-itf")).toHaveTextContent("01234567890123");
    });

    /* ---------- Numeric → string conversion ---------- */

    it("renders netWeight as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-net-weight")).toHaveTextContent("500");
    });

    it("renders grossWeight as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-gross-weight")).toHaveTextContent("550");
    });

    it("renders length as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-length")).toHaveTextContent("300");
    });

    it("renders width as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-width")).toHaveTextContent("200");
    });

    it("renders height as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-height")).toHaveTextContent("150");
    });

    it("renders shelfLife as string", () => {
        render(<DimensionsTab form={fullForm} entry={entry} />);
        expect(screen.getByTestId("input-shelf-life")).toHaveTextContent("365");
    });

    /* ---------- toNullableString — null/undefined branch ---------- */

    it("passes null to ReadOnlyField when netWeight is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-net-weight")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when grossWeight is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-gross-weight")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when length is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-length")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when width is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-width")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when height is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-height")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when shelfLife is null", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-shelf-life")).toHaveTextContent("");
    });

    it("passes null to ReadOnlyField when netWeight is undefined", () => {
        render(<DimensionsTab form={{ ...emptyForm, netWeight: undefined }} entry={entry} />);
        expect(screen.getByTestId("input-net-weight")).toHaveTextContent("");
    });

    /* ---------- Zero value edge case ---------- */

    it("renders zero numeric values as '0' string, not null", () => {
        const zeroForm = { ...fullForm, netWeight: 0, length: 0, shelfLife: 0 };
        render(<DimensionsTab form={zeroForm} entry={entry} />);

        expect(screen.getByTestId("input-net-weight")).toHaveTextContent("0");
        expect(screen.getByTestId("input-length")).toHaveTextContent("0");
        expect(screen.getByTestId("input-shelf-life")).toHaveTextContent("0");
    });

    /* ---------- Empty string fields ---------- */

    it("renders empty string for caseConfig when undefined", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-case-config")).toHaveTextContent("");
    });

    it("renders empty string for EAN when undefined", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-ean")).toHaveTextContent("");
    });

    it("renders empty string for ITF when undefined", () => {
        render(<DimensionsTab form={emptyForm} entry={entry} />);
        expect(screen.getByTestId("input-itf")).toHaveTextContent("");
    });

    /* ---------- entry prop ---------- */

    it("renders without errors when entry is an empty object", () => {
        render(<DimensionsTab form={fullForm} entry={{}} />);
        expect(screen.getByTestId("card")).toBeInTheDocument();
    });

    it("renders without errors when entry has arbitrary data", () => {
        render(<DimensionsTab form={fullForm} entry={{ id: "123", name: "test" }} />);
        expect(screen.getByTestId("card")).toBeInTheDocument();
    });
});
