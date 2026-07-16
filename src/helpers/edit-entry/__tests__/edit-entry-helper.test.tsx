import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom";

/* ======================
   MOCKS
====================== */

vi.mock("@/components/ui/input", () => ({
    Input: ({ value, disabled, className, "data-testid": testId }: any) => (
        <input
            value={value}
            disabled={disabled}
            className={className}
            data-testid={testId}
            readOnly
        />
    ),
}));

vi.mock("@/components/ui/label", () => ({
    Label: ({ children, className }: any) => (
        <label className={className}>{children}</label>
    ),
}));

vi.mock("lucide-react", () => ({
    Lock: () => <span data-testid="icon-lock" />,
}));

vi.mock("@/lib/distribution-data", () => ({
    TOP_CHANNELS: [
        { code: "GT" },
        { code: "MT" },
        { code: "EC" },
    ],
    MT_SUB_CHANNELS: [
        { code: "HYP" },
        { code: "SUP" },
        { code: "CVS" },
    ],
}));

import {
    getAvailableDepots,
    getStatusVariant,
    FormField,
    ReadOnlyField,
    sortChannels,
} from "../edit-entry-helper";

/* ======================
   getAvailableDepots
====================== */

describe("getAvailableDepots", () => {
    const clusters = [
        {
            cluster_name: "North",
            depots: [
                { depot_code: "DEL" },
                { depot_code: "AGR" },
            ],
        },
        {
            cluster_name: "South",
            depots: [
                { depot_code: "CHE" },
                { depot_code: "BLR" },
            ],
        },
        {
            cluster_name: "West",
            depots: [
                { depot_code: "MUM" },
            ],
        },
    ];

    it("returns empty array when selectedGeographies is empty", () => {
        expect(getAvailableDepots([], clusters)).toEqual([]);
    });

    it("returns empty array when clusters is empty", () => {
        expect(getAvailableDepots(["North"], [])).toEqual([]);
    });

    it("returns empty array when clusters is null/undefined", () => {
        expect(getAvailableDepots(["North"], null as any)).toEqual([]);
    });

    it("returns depots for a single selected geography", () => {
        const result = getAvailableDepots(["North"], clusters);
        expect(result).toContain("North::AGR");
        expect(result).toContain("North::DEL");
        expect(result).not.toContain("South::CHE");
    });

    it("returns depots for multiple selected geographies", () => {
        const result = getAvailableDepots(["North", "South"], clusters);
        expect(result).toContain("North::DEL");
        expect(result).toContain("North::AGR");
        expect(result).toContain("South::CHE");
        expect(result).toContain("South::BLR");
        expect(result).not.toContain("West::MUM");
    });

    it("returns sorted depot keys alphabetically", () => {
        const result = getAvailableDepots(["North"], clusters);
        const sorted = [...result].sort((a, b) => a.localeCompare(b));
        expect(result).toEqual(sorted);
    });

    it("does not return depots from unselected clusters", () => {
        const result = getAvailableDepots(["West"], clusters);
        expect(result).toEqual(["West::MUM"]);
        expect(result).not.toContain("North::DEL");
    });

    it("uses '::' as separator between cluster name and depot code", () => {
        const result = getAvailableDepots(["North"], clusters);
        result.forEach((key) => expect(key).toContain("::"));
    });

    it("returns empty array when geography does not match any cluster", () => {
        const result = getAvailableDepots(["East"], clusters);
        expect(result).toEqual([]);
    });

    it("handles cluster with empty depots array", () => {
        const emptyClusters = [{ cluster_name: "Empty", depots: [] }];
        expect(getAvailableDepots(["Empty"], emptyClusters)).toEqual([]);
    });

    it("handles cluster with undefined depots", () => {
        const noDeps = [{ cluster_name: "NoDeps" }];
        expect(getAvailableDepots(["NoDeps"], noDeps as any)).toEqual([]);
    });

    it("deduplicates if same depot appears twice (via Set)", () => {
        const dupClusters = [
            {
                cluster_name: "North",
                depots: [{ depot_code: "DEL" }, { depot_code: "DEL" }],
            },
        ];
        const result = getAvailableDepots(["North"], dupClusters);
        expect(result.filter((k) => k === "North::DEL")).toHaveLength(1);
    });
});

/* ======================
   getStatusVariant
====================== */

describe("getStatusVariant", () => {
    it("returns 'default' for 'Active'", () => {
        expect(getStatusVariant("Active")).toBe("default");
    });

    it("returns 'secondary' for 'Draft'", () => {
        expect(getStatusVariant("Draft")).toBe("secondary");
    });

    it("returns 'outline' for 'Production Started'", () => {
        expect(getStatusVariant("Production Started")).toBe("outline");
    });

    it("returns 'outline' for 'Pricing Updated'", () => {
        expect(getStatusVariant("Pricing Updated")).toBe("outline");
    });

    it("returns 'default' for 'FTR Approved'", () => {
        expect(getStatusVariant("FTR Approved")).toBe("default");
    });

    it("returns 'default' for 'Stock Movement Initiated'", () => {
        expect(getStatusVariant("Stock Movement Initiated")).toBe("default");
    });

    it("returns 'default' for 'Network Transition Complete'", () => {
        expect(getStatusVariant("Network Transition Complete")).toBe("default");
    });

    it("returns 'secondary' for an unknown status string", () => {
        expect(getStatusVariant("Unknown Status")).toBe("secondary");
    });

    it("returns 'secondary' for null", () => {
        expect(getStatusVariant(null)).toBe("secondary");
    });

    it("returns 'secondary' for empty string", () => {
        expect(getStatusVariant("")).toBe("secondary");
    });
});

/* ======================
   FormField
====================== */

describe("FormField", () => {
    it("renders label text", () => {
        render(<FormField label="My Label"><input /></FormField>);
        expect(screen.getByText("My Label")).toBeInTheDocument();
    });

    it("renders children", () => {
        render(
            <FormField label="Field">
                <input data-testid="child-input" />
            </FormField>
        );
        expect(screen.getByTestId("child-input")).toBeInTheDocument();
    });

    it("renders hint text when hint prop is provided", () => {
        render(<FormField label="Field" hint="This is a hint"><input /></FormField>);
        expect(screen.getByText("This is a hint")).toBeInTheDocument();
    });

    it("does not render hint paragraph when hint prop is omitted", () => {
        render(<FormField label="Field"><input /></FormField>);
        expect(screen.queryByText("This is a hint")).not.toBeInTheDocument();
    });

    it("renders multiple children", () => {
        render(
            <FormField label="Multi">
                <input data-testid="a" />
                <input data-testid="b" />
            </FormField>
        );
        expect(screen.getByTestId("a")).toBeInTheDocument();
        expect(screen.getByTestId("b")).toBeInTheDocument();
    });
});

/* ======================
   ReadOnlyField  (covers formatReadOnlyValue branches)
====================== */

describe("ReadOnlyField", () => {
    function renderField(value: unknown) {
        render(<ReadOnlyField label="Test Field" value={value} testId="ro-field" />);
        return screen.getByTestId("ro-field");
    }

    /* ── Rendering structure ──────────────────────────────────── */

    it("renders label text", () => {
        render(<ReadOnlyField label="My Label" value="x" testId="f" />);
        expect(screen.getByText("My Label")).toBeInTheDocument();
    });

    it("renders Lock icon", () => {
        render(<ReadOnlyField label="Label" value="x" testId="f" />);
        expect(screen.getByTestId("icon-lock")).toBeInTheDocument();
    });

    it("renders disabled input", () => {
        const input = renderField("hello");
        expect(input).toBeDisabled();
    });

    it("passes testId to input", () => {
        render(<ReadOnlyField label="L" value="v" testId="my-test-id" />);
        expect(screen.getByTestId("my-test-id")).toBeInTheDocument();
    });

    /* ── formatReadOnlyValue — null / undefined / empty string ── */

    it("displays '-' for null value", () => {
        expect(renderField(null)).toHaveValue("-");
    });

    it("displays '-' for undefined value", () => {
        expect(renderField(undefined)).toHaveValue("-");
    });

    it("displays '-' for empty string value", () => {
        expect(renderField("")).toHaveValue("-");
    });

    /* ── string ─────────────────────────────────────────────── */

    it("displays string value as-is", () => {
        expect(renderField("Hello World")).toHaveValue("Hello World");
    });

    it("displays a string with spaces correctly", () => {
        expect(renderField("  trimmed  ")).toHaveValue("  trimmed  ");
    });

    /* ── number ─────────────────────────────────────────────── */

    it("displays number value as string", () => {
        expect(renderField(42)).toHaveValue("42");
    });

    it("displays zero as '0'", () => {
        expect(renderField(0)).toHaveValue("0");
    });

    it("displays negative number correctly", () => {
        expect(renderField(-7)).toHaveValue("-7");
    });

    it("displays float number correctly", () => {
        expect(renderField(3.14)).toHaveValue("3.14");
    });

    /* ── boolean ─────────────────────────────────────────────── */

    it("displays true as 'true'", () => {
        expect(renderField(true)).toHaveValue("true");
    });

    it("displays false as 'false'", () => {
        expect(renderField(false)).toHaveValue("false");
    });

    /* ── object — code + material_description ────────────────── */

    it("displays 'code: material_description' for object with both fields", () => {
        expect(
            renderField({ code: "ABC", material_description: "Widget" })
        ).toHaveValue("ABC: Widget");
    });

    it("displays only code when material_description is absent", () => {
        expect(renderField({ code: "XYZ" })).toHaveValue("XYZ");
    });

    it("displays only material_description when code is absent", () => {
        expect(
            renderField({ material_description: "Only Desc" })
        ).toHaveValue("Only Desc");
    });

    /* ── object — code + description fallback ────────────────── */

    it("uses description field when material_description is absent", () => {
        expect(
            renderField({ code: "C1", description: "Fallback Desc" })
        ).toHaveValue("C1: Fallback Desc");
    });

    it("uses only description when code and material_description are absent", () => {
        expect(renderField({ description: "Just Desc" })).toHaveValue("Just Desc");
    });

    it("prefers material_description over description when both present", () => {
        expect(
            renderField({
                code: "C2",
                material_description: "MatDesc",
                description: "AltDesc",
            })
        ).toHaveValue("C2: MatDesc");
    });

    /* ── object — no recognisable fields → JSON.stringify ────── */

    it("JSON.stringifies object with no code/description fields", () => {
        const obj = { foo: "bar", baz: 42 };
        expect(renderField(obj)).toHaveValue(JSON.stringify(obj));
    });

    it("JSON.stringifies empty object", () => {
        expect(renderField({})).toHaveValue("{}");
    });

    /* ── object — non-string code/description ignored ─────────── */

    it("ignores numeric code field and falls back to JSON.stringify", () => {
        // code is number, not string → code="" → description="" → JSON.stringify
        expect(renderField({ code: 123 })).toHaveValue(JSON.stringify({ code: 123 }));
    });

    it("ignores numeric description and falls back to JSON.stringify", () => {
        expect(renderField({ description: 99 })).toHaveValue(
            JSON.stringify({ description: 99 })
        );
    });

    /* ── symbol ──────────────────────────────────────────────── */

    it("displays symbol as its toString() representation", () => {
        const sym = Symbol("testSym");
        expect(renderField(sym)).toHaveValue("Symbol(testSym)");
    });

    /* ── bigint ──────────────────────────────────────────────── */

    it("displays bigint as string", () => {
        expect(renderField(BigInt(9007199254740991))).toHaveValue("9007199254740991");
    });

    it("displays bigint zero as '0'", () => {
        expect(renderField(BigInt(0))).toHaveValue("0");
    });
});

/* ======================
   sortChannels
====================== */

describe("sortChannels", () => {
    /* TOP_CHANNELS order: GT, MT, EC
       MT_SUB_CHANNELS order: HYP, SUP, CVS */

    it("returns empty array for empty input", () => {
        expect(sortChannels([])).toEqual([]);
    });

    it("sorts non-MT channels by TOP_CHANNELS order", () => {
        const result = sortChannels(["EC", "GT", "MT"]);
        expect(result).toEqual(["GT", "MT", "EC"]);
    });

    it("sorts MT sub-channels by MT_SUB_CHANNELS order", () => {
        const result = sortChannels(["CVS", "HYP", "SUP"]);
        expect(result).toEqual(["HYP", "SUP", "CVS"]);
    });

    it("places non-MT channels before MT sub-channels", () => {
        const result = sortChannels(["CVS", "GT", "HYP", "EC"]);
        const gtIndex = result.indexOf("GT");
        const ecIndex = result.indexOf("EC");
        const hypIndex = result.indexOf("HYP");
        const cvsIndex = result.indexOf("CVS");

        expect(gtIndex).toBeLessThan(hypIndex);
        expect(ecIndex).toBeLessThan(cvsIndex);
    });

    it("handles only non-MT channels", () => {
        expect(sortChannels(["EC", "GT"])).toEqual(["GT", "EC"]);
    });

    it("handles only MT sub-channels", () => {
        expect(sortChannels(["SUP", "HYP"])).toEqual(["HYP", "SUP"]);
    });

    it("handles channels not in either list (unknown channels)", () => {
        // indexOf returns -1 for unknowns; they sort to the front of their group
        const result = sortChannels(["UNKNOWN", "GT"]);
        // UNKNOWN has indexOf -1 < GT indexOf 0 → sorts before GT
        expect(result).toContain("UNKNOWN");
        expect(result).toContain("GT");
    });

    it("returns single channel unchanged", () => {
        expect(sortChannels(["GT"])).toEqual(["GT"]);
        expect(sortChannels(["HYP"])).toEqual(["HYP"]);
    });

    it("preserves all channels — no channels are dropped", () => {
        const input = ["CVS", "EC", "HYP", "GT", "SUP"];
        const result = sortChannels(input);
        expect(result).toHaveLength(input.length);
        input.forEach((ch) => expect(result).toContain(ch));
    });

    it("handles full mixed set in correct order", () => {
        const input = ["SUP", "EC", "CVS", "MT", "HYP", "GT"];
        const result = sortChannels(input);

        // Non-MT first: GT, MT, EC (TOP_CHANNELS order)
        expect(result.indexOf("GT")).toBeLessThan(result.indexOf("MT"));
        expect(result.indexOf("MT")).toBeLessThan(result.indexOf("EC"));

        // MT sub-channels after: HYP, SUP, CVS
        expect(result.indexOf("HYP")).toBeLessThan(result.indexOf("SUP"));
        expect(result.indexOf("SUP")).toBeLessThan(result.indexOf("CVS"));

        // All non-MT come before all MT sub-channels
        expect(result.indexOf("EC")).toBeLessThan(result.indexOf("HYP"));
    });
});

