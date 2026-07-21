import {ComparableFieldValue} from "@/../shared/types/overview";

export const decodeHtml = (s: string) => {
    return s.replaceAll("&amp;amp;", "&amp;");
};

const normalizeChangedFieldValue = (value: ComparableFieldValue): string | undefined => {
    if (value === null || value === undefined || value === "") return undefined;
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") return String(value);
    if (value instanceof Date) return value.toISOString();
    return undefined;
};

export const toChangedField = (fromVal: ComparableFieldValue, toVal: ComparableFieldValue) => {
    const from = normalizeChangedFieldValue(fromVal);
    const to = normalizeChangedFieldValue(toVal);
    if (from === undefined && to === undefined) return { changed: false }
    if (from === undefined) return { changed: true, to };
    if (to === undefined || from === to) return { changed: false };
    return { changed: true, from, to };
};


export const formatMoneyINR = (val: number | null): string | null => {
    if (val === null || val === undefined) return null;
    return `₹${val}`;
}


export const formatLastUpdate = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const day = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(d);
    return `${day.replace(" ", "-")}`;
}


export const parseNumericVal = (s: string): number | null => {
    const normalizedValue = s.replaceAll(",", "");
    const numericMatch = /[\d.]+/.exec(normalizedValue);
    if (numericMatch === null) return null;
    return Number.parseFloat(numericMatch[0]);
}


export const formatGrammage = (grammage: string|number|null|undefined, description: string) => {
    if (grammage === null || grammage === undefined || grammage === "") return null;
    const text = String(description ?? "");
    const isMl = /\bml\b/i.test(text);
    if (typeof grammage === "string" && /[a-z]/i.test(grammage)) return decodeHtml(grammage);
    return `${grammage}${isMl ? "ml" : "g"}`;
}


export const formatDate = (dateStr: string): string => {
    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}


export const formatPriceValid = (priceValid: string | null): string => {
    if (!priceValid) return "-";
    if (priceValid.startsWith("9999")) return "9999 ∞";
    // optional: format to DD-MMM-YY if you want; keeping as is for now
    return formatDate(priceValid);
}


export const formatDateTime = (dateString: string) => {
    if (!dateString) return "-";

    const date = new Date(dateString);

    const formatted = date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });

    return formatted.replace(",", "").replace(/(\d{4})/, "$1,");
};



export const formatDateForInput = (date: Date | string | null | undefined): string => {
    if (!date) return "";

    if (typeof date === "string") {
        return date.split("T")[0];
    }

    if (date instanceof Date && !Number.isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }
    return "";
};