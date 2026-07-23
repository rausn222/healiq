import React from "react";

export function getAuditActionDescription(type: string): string {
    const descriptions: Record<string, string> = {
        sourcing_matrix_depot_added: "added Depot to Sourcing Matrix",
        sourcing_matrix_depot_removed: "removed Depot from Sourcing Matrix",
        distribution_channel_added: "added Distribution Channel",
        distribution_channel_removed: "removed Distribution Channel",
        distribution_depot_added: "added Distribution Depot",
        distribution_depot_removed: "removed Distribution Depot",
        sourcing_matrix: "updated the Sourcing Matrix",
        distribution: "updated the Distribution",
        end_date: "changed the End Date",
        start_date: "changed the Start Date",
        network_change_date: "changed the Network Change Date",
        status: "changed the Status",
        draft_saved: "Saved Draft",
        assigned_person_email: "changed the Assigned Person",
        assigned_person: "changed the Assigned Person",
        finance_inputs: "changed the Finance Inputs",
        ftr_approved: "added the images to FTR",
        copy_from_resource_code: "changed the Copy From Resource Code",
        predecessor_code: "changed the Predecessor Code",
        cluster_customer_chain_mappings: "updated the Customer Chain Mappings",
    };
    return descriptions[type] || type;
}

export function getRelativeTime(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 7) {
        const options = {
            day: "numeric" as const,
            month: "short" as const,
        } as any;
        if (date.getFullYear() !== now.getFullYear()) {
            options.year = "numeric";
        }
        return date.toLocaleDateString("en-GB", options);
    }
    if (days > 0) return days === 1 ? "yesterday" : `${days} days ago`;
    if (hours > 0) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
    if (minutes > 0) return minutes === 1 ? "a minute ago" : `${minutes} minutes ago`;
    return "just now";
}

const formatLabel = (label: string) =>
    label
        .replaceAll("_", " ")
        .replaceAll(/\b\w/g, (match) => match.toUpperCase());

// ── Shared table shell ────────────────────────────────────────────────────────

function th(text: string, extraClass = "") {
    return React.createElement(
        "th",
        {
            className: `text-left px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap ${extraClass}`,
        },
        text
    );
}

function tableShell(
    headers: string[],
    rows: React.ReactNode[]
): React.ReactNode {
    return React.createElement(
        "div",
        { className: "overflow-auto max-h-60 rounded-lg border border-slate-200 shadow-sm" },
        React.createElement(
            "table",
            { className: "w-full text-xs border-collapse min-w-[280px]" },
            React.createElement(
                "thead",
                null,
                React.createElement(
                    "tr",
                    { className: "bg-slate-50 border-b border-slate-200 sticky top-0" },
                    ...headers.map((h) => th(h))
                )
            ),
            React.createElement("tbody", null, ...rows)
        )
    );
}

// ── Object (key-value) table ──────────────────────────────────────────────────

const renderObject = (obj: Record<string, any>): React.ReactNode => {
    const rows = Object.entries(obj).map(([key, val], idx) =>
        React.createElement(
            "tr",
            {
                key,
                className:
                    idx % 2 === 0
                        ? "border-b border-slate-100"
                        : "border-b border-slate-100 bg-slate-50/50",
            },
            React.createElement(
                "td",
                { className: "px-3 py-2 font-medium text-slate-600 whitespace-nowrap align-top" },
                formatLabel(key)
            ),
            React.createElement(
                "td",
                { className: "px-3 py-2 text-slate-800 align-top" },
                renderPresentableValue(val)
            )
        )
    );
    return tableShell(["Field", "Value"], rows);
};

// ── Cluster array table ───────────────────────────────────────────────────────

const isImageArray = (arr: any[]): boolean =>
    arr.length > 0 &&
    arr.every(
        (item) => item && typeof item === "object" && "image_name" in item
    );

const isClusterArray = (arr: any[]): boolean =>
    arr.length > 0 && typeof arr[0] === "object" && "cluster" in arr[0];

const renderImageArray = (arr: any[]): string =>
    arr.map((item: any) => item.image_name).filter(Boolean).join(", ");

const renderClusterArray = (arr: any[]): React.ReactNode => {
    const hasChannels = arr.some(
        (item: any) => item.channels && item.channels.length > 0
    );

    const rows = arr.map((item: any, idx: number) =>
        React.createElement(
            "tr",
            {
                key: `${idx}-${item?.cluster}`,
                className:
                    idx % 2 === 0
                        ? "border-b border-slate-100"
                        : "border-b border-slate-100 bg-slate-50/50",
            },
            // Cluster name
            React.createElement(
                "td",
                {
                    className:
                        "px-3 py-2 font-semibold text-slate-700 align-top whitespace-nowrap",
                },
                item.cluster || "—"
            ),
            // Depots — monospace, slightly muted
            React.createElement(
                "td",
                { className: "px-3 py-2 align-top" },
                item.depots && item.depots.length > 0
                    ? React.createElement(
                          "span",
                          { className: "font-mono text-slate-500 text-[11px]" },
                          item.depots.join(", ")
                      )
                    : React.createElement(
                          "span",
                          { className: "text-slate-400 italic" },
                          "—"
                      )
            ),
            // Channels — only column when data has channels
            hasChannels
                ? React.createElement(
                      "td",
                      { className: "px-3 py-2 text-slate-500 align-top text-[11px]" },
                      item.channels && item.channels.length > 0
                          ? item.channels.join(", ")
                          : "—"
                  )
                : null
        )
    );

    const headers = hasChannels
        ? ["Cluster", "Depots", "Channels"]
        : ["Cluster", "Depots"];
    return tableShell(headers, rows);
};

// ── Customer chain mapping table ──────────────────────────────────────────────

const isCustomerChainMappingArray = (arr: any[]): boolean =>
    arr.length > 0 &&
    typeof arr[0] === "object" &&
    "cluster" in arr[0] &&
    "subchannel" in arr[0] &&
    "customer_chains" in arr[0];

const renderCustomerChainMappingArray = (arr: any[]): React.ReactNode => {
    const rows = arr.map((item: any, idx: number) => {
        const chainCodes = (item.customer_chains ?? [])
            .map((cc: any) => cc.customer_chain_code)
            .filter(Boolean)
            .join(", ");

        return React.createElement(
            "tr",
            {
                key: `${idx}-${item?.cluster}-${item?.subchannel}`,
                className:
                    idx % 2 === 0
                        ? "border-b border-slate-100"
                        : "border-b border-slate-100 bg-slate-50/50",
            },
            React.createElement(
                "td",
                { className: "px-3 py-2 font-semibold text-slate-700 align-top whitespace-nowrap" },
                item.cluster || "—"
            ),
            React.createElement(
                "td",
                { className: "px-3 py-2 align-top whitespace-nowrap" },
                item.subchannel
                    ? React.createElement(
                          "span",
                          { className: "font-mono text-slate-500 text-[11px]" },
                          item.subchannel
                      )
                    : React.createElement("span", { className: "text-slate-400 italic" }, "—")
            ),
            React.createElement(
                "td",
                { className: "px-3 py-2 text-slate-500 align-top text-[11px]" },
                chainCodes || React.createElement("span", { className: "text-slate-400 italic" }, "—")
            )
        );
    });

    return tableShell(["Cluster", "Subchannel", "Customer Chains"], rows);
};

// ── Python-style dict → JSON conversion ───────────────────────────────────────

const tryParsePythonStyle = (value: string): any | null => {
    try {
        const jsonString = value
            .replace(/'/g, '"')
            .replace(/\bTrue\b/g, "true")
            .replace(/\bFalse\b/g, "false")
            .replace(/\bNone\b/g, "null");
        return JSON.parse(jsonString);
    } catch {
        return null;
    }
};

// ── Array dispatch ────────────────────────────────────────────────────────────

const handleParsedArray = (parsed: any[]): React.ReactNode => {
    if (isImageArray(parsed)) return renderImageArray(parsed);
    if (isCustomerChainMappingArray(parsed)) return renderCustomerChainMappingArray(parsed);
    if (isClusterArray(parsed)) return renderClusterArray(parsed);
    return parsed.map(String).join(", ");
};

const tryParseJson = (value: string): React.ReactNode => {
    // Try standard JSON first
    try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return handleParsedArray(parsed);
        return renderObject(parsed);
    } catch {
        // Fall back to Python-style dict parsing (single-quoted strings from API)
        const pythonParsed = tryParsePythonStyle(value);
        if (pythonParsed !== null) {
            if (Array.isArray(pythonParsed)) return handleParsedArray(pythonParsed);
            return renderObject(pythonParsed);
        }
        return String(value);
    }
};

const shouldAttemptJsonParse = (value: string): boolean =>
    value.startsWith("[") || value.startsWith("{");

// ── Public API ────────────────────────────────────────────────────────────────

export function renderPresentableValue(value: any): React.ReactNode {
    if (value === null || value === undefined) return "—";
    if (typeof value === "object") return renderObject(value);
    if (typeof value === "string" && shouldAttemptJsonParse(value)) {
        return tryParseJson(value);
    }
    return String(value);
}
