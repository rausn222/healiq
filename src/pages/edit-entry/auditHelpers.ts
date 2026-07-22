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

const renderObject = (obj: Record<string, any>): React.ReactNode =>
    React.createElement(
        "div",
        { className: "space-y-2 text-sm" },
        Object.entries(obj).map(([key, val]) =>
            React.createElement(
                "div",
                { key, className: "flex gap-2" },
                React.createElement(
                    "span",
                    { className: "font-medium text-muted-foreground" },
                    `${formatLabel(key)}:`
                ),
                React.createElement("span", null, renderPresentableValue(val))
            )
        )
    );

export function renderPresentableValue(value: any): React.ReactNode {
    if (value === null || value === undefined) {
        return "—";
    }

    if (typeof value === "object") {
        return renderObject(value);
    }

    // Try to parse as JSON if it looks like JSON
    if (typeof value === "string" && (value.startsWith("[") || value.startsWith("{"))) {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) {
                if (parsed.length > 0 && parsed.every((item) => item && typeof item === "object" && "image_name" in item)) {
                    return parsed
                        .map((item: any) => item.image_name)
                        .filter(Boolean)
                        .join(", ");
                }

                // Check if this is a distribution or sourcing matrix array
                if (parsed.length > 0 && typeof parsed[0] === "object" && "cluster" in parsed[0]) {
                    // Format distribution/sourcing matrix
                    return React.createElement(
                        "div",
                        { className: "space-y-2" },
                        parsed.map((item: any, idx: number) =>
                            React.createElement(
                                "div",
                                { key: `${idx}-${item?.cluster}`, className: "text-sm" },
                                React.createElement("strong", null, item.cluster),
                                item.depots && item.depots.length > 0 &&
                                React.createElement(
                                    "div",
                                    { className: "ml-2 text-xs text-muted-foreground" },
                                    "Depots: " + item.depots.join(", ")
                                ),
                                item.channels && item.channels.length > 0 &&
                                React.createElement(
                                    "div",
                                    { className: "ml-2 text-xs text-muted-foreground" },
                                    "Channels: " + item.channels.join(", ")
                                )
                            )
                        )
                    );
                } else {
                    // For other arrays, join the string representation
                    return parsed.map(String).join(", ");
                }
            } else {
                return renderObject(parsed);
            }
        } catch {
            return String(value);
        }
    }

    return String(value);
}
