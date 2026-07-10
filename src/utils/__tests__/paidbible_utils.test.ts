import { describe, it, expect, vi } from "vitest";
import {
    decodeHtml,
    toChangedField,
    formatMoneyINR,
    formatLastUpdate,
    formatPriceValid,
    parseNumericVal,
    formatGrammage,
    formatDate,
    formatDateTime
} from "../paidbible_utils";

describe("decodeHtml", () => {
    it("replaces &amp;amp; with &amp;", () => {
        expect(decodeHtml("foo &amp;amp; bar")).toBe("foo &amp; bar");
    });

    it("replaces multiple occurrences", () => {
        expect(decodeHtml("a &amp;amp; b &amp;amp; c")).toBe("a &amp; b &amp; c");
    });

    it("returns string unchanged when no match", () => {
        expect(decodeHtml("hello world")).toBe("hello world");
    });

    it("handles empty string", () => {
        expect(decodeHtml("")).toBe("");
    });
});

describe("toChangedField", () => {
    it("returns changed:false when both values are undefined/null/empty", () => {
        expect(toChangedField(null, null)).toEqual({ changed: false });
        expect(toChangedField(undefined, undefined)).toEqual({ changed: false });
        expect(toChangedField("", "")).toEqual({ changed: false });
        expect(toChangedField(null, undefined)).toEqual({ changed: false });
    });

    it("returns changed:true with only `to` when fromVal is empty", () => {
        expect(toChangedField(null, "new")).toEqual({ changed: true, to: "new" });
        expect(toChangedField("", "new")).toEqual({ changed: true, to: "new" });
    });

    it("returns changed:false when toVal is empty", () => {
        expect(toChangedField("old", null)).toEqual({ changed: false });
        expect(toChangedField("old", "")).toEqual({ changed: false });
    });

    it("returns changed:false when from === to", () => {
        expect(toChangedField("same", "same")).toEqual({ changed: false });
        expect(toChangedField(42, 42)).toEqual({ changed: false });
    });

    it("returns changed:true with from and to when both present and different", () => {
        expect(toChangedField("old", "new")).toEqual({ changed: true, from: "old", to: "new" });
    });

    it("handles numeric values", () => {
        expect(toChangedField(1, 2)).toEqual({ changed: true, from: "1", to: "2" });
    });

    it("handles boolean values", () => {
        expect(toChangedField(true, false)).toEqual({ changed: true, from: "true", to: "false" });
    });

    it("handles Date values", () => {
        const d = new Date("2024-01-01T00:00:00.000Z");
        const result = toChangedField(d, "2024-06-01");
        expect(result.changed).toBe(true);
        expect((result as any).from).toBe(d.toISOString());
    });

    it("returns changed:false for non-serialisable object values", () => {
        expect(toChangedField({} as any, {} as any)).toEqual({ changed: false });
    });
});

describe("formatMoneyINR", () => {
    it("formats a number with ₹ prefix", () => {
        expect(formatMoneyINR(1000)).toBe("₹1000");
    });

    it("returns null for null input", () => {
        expect(formatMoneyINR(null)).toBeNull();
    });

    it("returns null for undefined input", () => {
        expect(formatMoneyINR(undefined as any)).toBeNull();
    });

    it("formats zero", () => {
        expect(formatMoneyINR(0)).toBe("₹0");
    });
});

describe("formatLastUpdate", () => {
    it("formats a valid ISO date to DD-MMM", () => {
        const result = formatLastUpdate("2024-03-15T10:00:00.000Z");
        // en-GB locale: "15 Mar" → "15-Mar"
        expect(result).toMatch(/^\d{2}-[A-Z][a-z]{2}$/);
    });

    it("returns the original string for an invalid date", () => {
        expect(formatLastUpdate("not-a-date")).toBe("not-a-date");
    });
});

describe("formatPriceValid", () => {
    it("returns '-' for null", () => {
        expect(formatPriceValid(null)).toBe("-");
    });

    it("returns '-' for empty string", () => {
        expect(formatPriceValid("")).toBe("-");
    });

    it("returns '9999 ∞' for strings starting with 9999", () => {
        expect(formatPriceValid("9999-12-31")).toBe("9999 ∞");
    });

    it("formats normal dates with short month", () => {
        expect(formatPriceValid("2024-06-30")).toBe("30 Jun 2024");
    });
});

describe("parseNumericVal", () => {
    it("parses a plain number string", () => {
        expect(parseNumericVal("123.45")).toBe(123.45);
    });

    it("parses a comma-formatted number", () => {
        expect(parseNumericVal("1,234.56")).toBe(1234.56);
    });

    it("parses a number with a currency prefix", () => {
        expect(parseNumericVal("₹500")).toBe(500);
    });

    it("returns null when no numeric content", () => {
        expect(parseNumericVal("abc")).toBeNull();
    });

    it("returns null for empty string", () => {
        expect(parseNumericVal("")).toBeNull();
    });
});

describe("formatGrammage", () => {
    it("returns null for null grammage", () => {
        expect(formatGrammage(null, "Dove Body Wash")).toBeNull();
    });

    it("returns null for undefined grammage", () => {
        expect(formatGrammage(undefined, "desc")).toBeNull();
    });

    it("returns null for empty string grammage", () => {
        expect(formatGrammage("", "desc")).toBeNull();
    });

    it("appends 'g' when description does not contain 'ml'", () => {
        expect(formatGrammage(200, "Dove Soap")).toBe("200g");
    });

    it("appends 'ml' when description contains standalone 'ml' word", () => {
        // regex is /\bml\b/i — needs word boundary before 'm'
        // "250 ml" has a space before 'ml' so it matches
        expect(formatGrammage(250, "Dove Body Wash 250 ml")).toBe("250ml");
        expect(formatGrammage(100, "Shampoo 100 ML")).toBe("100ml");
    });

    it("does NOT append ml when ml is directly preceded by digits (no word boundary)", () => {
        // "250ml" — digit before 'm' means no \b, so regex does not match → appends 'g'
        expect(formatGrammage(250, "Dove Body Wash 250ml")).toBe("250g");
    });

    it("returns decoded string when grammage contains letters", () => {
        expect(formatGrammage("200g", "desc")).toBe("200g");
    });

    it("handles &amp;amp; in grammage string", () => {
        expect(formatGrammage("200 &amp;amp; 100g", "desc")).toBe("200 &amp; 100g");
    });

    it("handles numeric string grammage without letters", () => {
        expect(formatGrammage("300", "desc")).toBe("300g");
    });
});

describe("formatDate", () => {
    it("formats a YYYY-MM-DD string to long date", () => {
        const result = formatDate("2024-03-15");
        expect(result).toContain("2024");
        expect(result).toContain("15");
    });

    it("works for end-of-month dates", () => {
        const result = formatDate("2024-01-31");
        expect(result).toContain("31");
    });
});

describe("formatDateTime", () => {
    it("returns '-' when dateString is empty", () => {
        expect(formatDateTime("")).toBe("-");
    });

    it("formats valid date-time string correctly", () => {
        const result = formatDateTime("2024-03-15T10:30:00.000Z");

        expect(result).toMatch(
            /^\d{2} [A-Z][a-z]{2} \d{4}, \d{2}:\d{2} (AM|PM|am|pm)$/
        );
    });

    it("removes the original comma and inserts comma after year", () => {
        const spy = vi
            .spyOn(Date.prototype, "toLocaleString")
            .mockReturnValue("15 Mar 2024, 10:30 AM");

        expect(formatDateTime("2024-03-15T10:30:00.000Z")).toBe(
            "15 Mar 2024, 10:30 AM"
        );

        spy.mockRestore();
    });

    it("uses en-GB locale with expected formatting options", () => {
        const spy = vi
            .spyOn(Date.prototype, "toLocaleString")
            .mockReturnValue("15 Mar 2024, 10:30 AM");

        formatDateTime("2024-03-15T10:30:00.000Z");

        expect(spy).toHaveBeenCalledWith("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });

        spy.mockRestore();
    });

    it("returns Invalid Date text for invalid date string", () => {
        const result = formatDateTime("invalid-date");

        expect(result).toBe("Invalid Date");
    });
});