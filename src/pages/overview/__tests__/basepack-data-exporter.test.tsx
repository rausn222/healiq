import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import BasepackDataExporter from "../basepack-data-exporter";

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mocks = vi.hoisted(() => ({
    toast: vi.fn(),
    navigate: vi.fn(),
}));

vi.mock("wouter", () => ({
    useLocation: () => ["/overview", mocks.navigate],
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({
        toast: mocks.toast,
    }),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "",
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) =>
        open ? <div role="dialog">{children}</div> : null,

    DialogContent: ({ children, ...props }: any) => (
        <div {...props}>{children}</div>
    ),

    DialogHeader: ({ children, ...props }: any) => (
        <div {...props}>{children}</div>
    ),

    DialogTitle: ({ children, ...props }: any) => (
        <h2 {...props}>{children}</h2>
    ),

    DialogDescription: ({ children, ...props }: any) => (
        <p {...props}>{children}</p>
    ),

    DialogFooter: ({ children, ...props }: any) => (
        <div {...props}>{children}</div>
    ),
}));

vi.mock("@/components/ui/radio-group", () => ({
    RadioGroup: ({ children, onValueChange, value, ...props }: any) => (
        <div
            {...props}
            data-value={value}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                onValueChange(event.target.value);
            }}
        >
            {children}
        </div>
    ),

    RadioGroupItem: ({ value, id, ...props }: any) => (
        <input {...props} type="radio" value={value} id={id} />
    ),
}));

vi.mock("@/components/ui/checkbox", () => ({
    Checkbox: ({ checked, onCheckedChange, id, ...props }: any) => (
        <input
            {...props}
            type="checkbox"
            id={id}
            checked={checked}
            onChange={(event) => onCheckedChange?.(event.target.checked)}
        />
    ),
}));

vi.mock("@/components/ui/switch", () => ({
    Switch: ({ checked, onCheckedChange, ...props }: any) => (
        <input
            {...props}
            type="checkbox"
            role="switch"
            checked={checked}
            onChange={(event) => onCheckedChange?.(event.target.checked)}
        />
    ),
}));

vi.mock("@/components/ui/label", () => ({
    Label: ({ children, htmlFor, ...props }: any) => (
        <label {...props} htmlFor={htmlFor}>
            {children}
        </label>
    ),
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, disabled, ...props }: any) => (
        <button {...props} onClick={onClick} disabled={disabled}>
            {children}
        </button>
    ),
}));

vi.mock("@/constants/overview", () => ({
    basepackExportOptions: [
        {
            key: "all",
            title: "All visible",
        },
        {
            key: "allBasepacks",
            title: "All basepacks",
        },
        {
            key: "chooseSpecific",
            title: "Choose specific",
        },
    ],

    basepackColumns: [
        {
            key: "col1",
            title: "Col 1",
        },
        {
            key: "col2",
            title: "Col 2",
        },
    ],

    cbuColumns: [
        {
            key: "cbu_col1",
            title: "CBU Col 1",
        },
    ],
}));

vi.mock("lucide-react", () => ({
    Download: (props: any) => <svg data-testid="download-icon" {...props} />,
    FileText: (props: any) => <svg data-testid="file-text-icon" {...props} />,
    LoaderCircle: (props: any) => <svg data-testid="loader-icon" {...props} />,
}));

vi.mock("clsx", () => ({
    default: (...args: any[]) => args.filter(Boolean).join(" "),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeBp = (i: number): any => ({
    id: `id-${i}`,
    basepack_code: `BP-${i}`,
    basepack_description: `Pack ${i}`,
    cbus: i,
    cluster: [],
    channel: [],
    mstn: "CLEARED",
    basepack_status: "Active",
    small_c: "HPC",
    brand: "Dove",
});

const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    basepacks: [makeBp(1), makeBp(2)],
    allBasepack: [makeBp(1), makeBp(2)],
};

const createSuccessResponse = (filename?: string) => {
    const blob = new Blob(["data"], {
        type: "application/octet-stream",
    });

    return {
        ok: true,
        status: 200,
        blob: vi.fn().mockResolvedValue(blob),
        headers: {
            get: vi.fn().mockReturnValue(
                filename ? `attachment; filename="${filename}"` : null
            ),
        },
    };
};

const mockDownloadApis = () => {
    const anchorClick = vi.fn();
    const setAttributeMock = vi.fn();
    const removeMock = vi.fn();

    const originalCreateElement = document.createElement.bind(document);
    const originalAppendChild = document.body.appendChild.bind(document.body);

    Object.defineProperty(globalThis.URL, "createObjectURL", {
        value: vi.fn().mockReturnValue("blob:test-url"),
        configurable: true,
    });

    Object.defineProperty(globalThis.URL, "revokeObjectURL", {
        value: vi.fn(),
        configurable: true,
    });

    vi.spyOn(document, "createElement").mockImplementation(
        ((tagName: string, options?: ElementCreationOptions) => {
            if (tagName.toLowerCase() === "a") {
                const anchor = originalCreateElement("a");

                anchor.click = anchorClick;
                anchor.setAttribute = setAttributeMock;
                anchor.remove = removeMock;

                return anchor;
            }

            return originalCreateElement(tagName, options);
        }) as typeof document.createElement
    );

    vi.spyOn(document.body, "appendChild").mockImplementation(
        ((node: Node) => originalAppendChild(node)) as typeof document.body.appendChild
    );

    return {
        anchorClick,
        setAttributeMock,
        removeMock,
    };
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("BasepackDataExporter", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("renders nothing when open is false", () => {
        render(<BasepackDataExporter {...defaultProps} open={false} />);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders dialog when open is true", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("renders export option labels", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByText("All visible")).toBeInTheDocument();
        expect(screen.getByText("All basepacks")).toBeInTheDocument();
        expect(screen.getByText("Choose specific")).toBeInTheDocument();
    });

    it("renders basepack column checkboxes", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByText("Col 1")).toBeInTheDocument();
        expect(screen.getByText("Col 2")).toBeInTheDocument();
    });

    it("renders CBU toggle switch", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByRole("switch")).toBeInTheDocument();
    });

    it("renders CBU column checkboxes when CBU is enabled", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByText("CBU Col 1")).toBeInTheDocument();
    });

    it("download button is enabled by default", () => {
        render(<BasepackDataExporter {...defaultProps} />);

        expect(screen.getByTestId("button-submit-export")).not.toBeDisabled();
    });

    it("shows specific rows when choose specific is selected", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));

        expect(screen.getByText("BP-1")).toBeInTheDocument();
        expect(screen.getByText("BP-2")).toBeInTheDocument();
    });

    it("selecting a specific basepack row adds it to selectedRows", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));
        await user.click(screen.getByLabelText("Pack 1"));

        expect(screen.getByText(/1 selected/i)).toBeInTheDocument();
    });

    it("unchecking a selected row removes it from selectedRows", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));

        const checkbox = screen.getByLabelText("Pack 1");

        await user.click(checkbox);
        await user.click(checkbox);

        expect(screen.getByText("Select all")).toBeInTheDocument();
    });

    it("select-all checkbox selects all rows", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));
        await user.click(screen.getByLabelText("Select all"));

        expect(screen.getByText(/2 selected/i)).toBeInTheDocument();
    });

    it("unchecking select-all deselects all rows", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));

        const selectAllCheckbox = screen.getByLabelText("Select all");

        await user.click(selectAllCheckbox);
        await user.click(selectAllCheckbox);

        expect(screen.getByText("Select all")).toBeInTheDocument();
    });

    it("unchecking a basepack column removes it from selection", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        const col1Checkbox = screen.getByLabelText("Col 1") as HTMLInputElement;

        expect(col1Checkbox.checked).toBe(true);

        await user.click(col1Checkbox);

        expect(col1Checkbox.checked).toBe(false);
    });

    it("rechecking a basepack column adds it back", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        const col1Checkbox = screen.getByLabelText("Col 1") as HTMLInputElement;

        await user.click(col1Checkbox);
        await user.click(col1Checkbox);

        expect(col1Checkbox.checked).toBe(true);
    });

    it("clicking basepack None button deselects all basepack columns", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getAllByRole("button", { name: "None" })[0]);

        expect(screen.getByLabelText("Col 1")).not.toBeChecked();
        expect(screen.getByLabelText("Col 2")).not.toBeChecked();
    });

    it("clicking basepack All button selects all basepack columns", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getAllByRole("button", { name: "None" })[0]);
        await user.click(screen.getAllByRole("button", { name: "All" })[0]);

        expect(screen.getByLabelText("Col 1")).toBeChecked();
        expect(screen.getByLabelText("Col 2")).toBeChecked();
    });

    it("unchecking CBU column removes it from selection", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        const cbuCheckbox = screen.getByLabelText("CBU Col 1") as HTMLInputElement;

        expect(cbuCheckbox.checked).toBe(true);

        await user.click(cbuCheckbox);

        expect(cbuCheckbox.checked).toBe(false);
    });

    it("toggle CBU switch to false hides CBU columns section", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByRole("switch"));

        expect(screen.queryByText("CBU Col 1")).not.toBeInTheDocument();
        expect(screen.getByText(/one row per basepack/i)).toBeInTheDocument();
    });

    it("toggling CBU switch back on shows CBU columns again", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        const cbuSwitch = screen.getByRole("switch");

        await user.click(cbuSwitch);
        await user.click(cbuSwitch);

        expect(screen.getByText("CBU Col 1")).toBeInTheDocument();
    });

    it("calls fetch and shows success toast on successful export", async () => {
        const user = userEvent.setup();

        mockDownloadApis();

        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(createSuccessResponse()));

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(globalThis.fetch).toHaveBeenCalledWith(
                "/api/v1/paid-bible/basepacks/export",
                expect.objectContaining({
                    method: "POST",
                    headers: expect.objectContaining({
                        "Content-Type": "application/json",
                    }),
                })
            );
        });

        expect(mocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Export successful",
                variant: "default",
            })
        );
    });

    it("shows destructive toast on failed export non-ok response", async () => {
        const user = userEvent.setup();

        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                status: 500,
                headers: {
                    get: vi.fn().mockReturnValue(null),
                },
            })
        );

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(mocks.toast).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: "Export failed",
                    variant: "destructive",
                })
            );
        });
    });

    it("handles 401 unauthorized response and calls navigate and onOpenChange", async () => {
        const user = userEvent.setup();

        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                ok: false,
                status: 401,
                headers: {
                    get: vi.fn().mockReturnValue(null),
                },
            })
        );

        const onOpenChange = vi.fn();

        render(
            <BasepackDataExporter
                {...defaultProps}
                onOpenChange={onOpenChange}
            />
        );

        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(mocks.toast).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: "Export failed",
                    description: "Unauthorized. Please login again.",
                    variant: "destructive",
                })
            );
        });

        expect(mocks.navigate).toHaveBeenCalledWith("/");
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("calls onOpenChange when Cancel button is clicked", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <BasepackDataExporter
                {...defaultProps}
                onOpenChange={onOpenChange}
            />
        );

        await user.click(screen.getByTestId("button-cancel-export"));

        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("download button is disabled in chooseSpecific mode with no rows selected", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));

        expect(screen.getByTestId("button-submit-export")).toBeDisabled();
    });

    it("download button is disabled when allBasepack list is empty in all mode", () => {
        render(
            <BasepackDataExporter
                {...defaultProps}
                allBasepack={[]}
            />
        );

        expect(screen.getByTestId("button-submit-export")).toBeDisabled();
    });

    it("filename extracted from content-disposition header", async () => {
        const user = userEvent.setup();

        const { anchorClick, setAttributeMock } = mockDownloadApis();

        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(createSuccessResponse("test_export.xlsx"))
        );

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(anchorClick).toHaveBeenCalled();
        });

        expect(setAttributeMock).toHaveBeenCalledWith(
            "download",
            "test_export.xlsx"
        );
    });

    it("shows row and column count footer in chooseSpecific mode", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));

        expect(screen.getByText(/0 rows/i)).toBeInTheDocument();
    });

    it("CBU column All and None buttons work within CBU section", async () => {
        const user = userEvent.setup();

        render(<BasepackDataExporter {...defaultProps} />);

        const noneButtons = screen.getAllByRole("button", {
            name: "None",
        });

        const allButtons = screen.getAllByRole("button", {
            name: "All",
        });

        await user.click(noneButtons[1]);

        expect(screen.getByLabelText("CBU Col 1")).not.toBeChecked();

        await user.click(allButtons[1]);

        expect(screen.getByLabelText("CBU Col 1")).toBeChecked();
    });

    it("sends selected specific basepack codes in request body", async () => {
        const user = userEvent.setup();

        mockDownloadApis();

        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(createSuccessResponse()));

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByLabelText("Choose specific"));
        await user.click(screen.getByLabelText("Pack 1"));
        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(globalThis.fetch).toHaveBeenCalled();
        });

        const requestConfig = vi.mocked(globalThis.fetch).mock.calls[0][1] as RequestInit;
        const body = JSON.parse(requestConfig.body as string);

        expect(body.basepack_codes).toEqual(["BP-1"]);
        expect(body.basepack_columns).toEqual(["col1", "col2"]);
        expect(body.include_cbu_data).toBe(true);
        expect(body.cbu_columns).toEqual(["cbu_col1"]);
    });

    it("sends authorization token when token exists", async () => {
        const user = userEvent.setup();

        localStorage.setItem("id_token", "mock-token");

        mockDownloadApis();

        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(createSuccessResponse()));

        render(<BasepackDataExporter {...defaultProps} />);

        await user.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(globalThis.fetch).toHaveBeenCalled();
        });

        expect(globalThis.fetch).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: "Bearer mock-token",
                }),
            })
        );
    });
});