import { render, screen, fireEvent, act, } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, } from "vitest";
import { DepotsTab } from "../DepotsTab";

/* ======================
  MOCKS
====================== */
vi.mock("wouter", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        useLocation: () => ["/", vi.fn()],
    };
});

vi.mock("lucide-react", () => ({
    Paperclip: () => <span data-testid="icon-paperclip" />,
    Plus: () => <span data-testid="icon-plus" />,
    Link2: () => <span data-testid="icon-link2" />,
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children, open }: any) => open ? <div data-testid="dialog">{children}</div> : null,
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogDescription: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/input", () => ({
    Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/label", () => ({
    Label: ({ children }: any) => <label>{children}</label>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...props }: any) => (
        <button {...props}>{children}</button>
    ),
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children, onValueChange, value }: any) => (
        <select
            data-testid="select-depot"
            value={value}
            onChange={(e) => onValueChange?.(e.target.value)}
        >
            <option value="">Select depot</option>
            <option value="1">MUM - Mumbai</option>
        </select>
    ),
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children, value }: any) => <option value={value}>{children}</option>,
    SelectValue: () => <div />,
}));

vi.mock("@/components/ui/multi-select", () => ({
    /*
     * Avoid jsdom's proxy rejection of `selectedOptions`.
     * Instead of a real <select multiple>, we render a plain <div> that holds
     * a hidden trigger button per option. Tests call fireEvent.click on the
     * button to invoke onValueChange directly — no proxy, no DOM gymnastics.
     */
    MultiSelect: ({ onValueChange, placeholder, name }: any) => (
        <div data-testid={`multiselect-${name}`}>
            <span>{placeholder}</span>
            <button
                type="button"
                data-testid={`multiselect-${name}-option-1`}
                onClick={() => onValueChange?.(["1"])}
            >
                Cluster 1
            </button>
            <button
                type="button"
                data-testid={`multiselect-${name}-option-2`}
                onClick={() => onValueChange?.(["2"])}
            >
                Cluster 2
            </button>
        </div>
    ),
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children }: any) => <span>{children}</span>,
}));

/* API hooks */
const mutateAsync = vi.fn();
const mapMutateAsync = vi.fn();
const mockReset = vi.fn();

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: () => ({
        clustersListAll: [
            { cluster_id: "1", cluster_name: "Cluster 1" },
            { cluster_id: "2", cluster_name: "Cluster 2" },
        ],
        depots: [
            { depot_id: "1", depot_code: "MUM", depot_name: "Mumbai" },
        ],
    }),
    useAddDepotMutation: () => ({
        mutateAsync,
        isPending: mockIsPending,
    }),
    useMapDepotMutation: () => ({
        mutateAsync: mapMutateAsync,
        isPending: false,
    }),
    useAddEntityHandler: ({ resetState }: any) => ({
        handleSuccess: () => {
            resetState();
            mockReset();
        },
        handleError: vi.fn(),
    }),
}));

/* Attachment hook (dynamic control) */
let mockAttachment = "file";
let mockFileSizeError = "";

vi.mock("../useFileAttachmentHandler", () => ({
    useFileAttachmentHandler: () => ({
        attachment: mockAttachment,
        fileName: mockAttachment ? "file.pdf" : "",
        fileSizeError: mockFileSizeError,
        handleAttachmentChange: vi.fn(),
        resetAttachment: vi.fn(),
    }),
}));

let mockIsPending = false;

/* Constants */
vi.mock("@/constants/depots-tab", () => ({
    addDepotTitle: "Add Depot",
    addDepotDescription: "Description",
    addDepotButton: {
        activeLabel: "Add",
        pendingLabel: "Adding...",
    },
    addLabel: "Add",
    approvedMailLabel: "Attachment",
    clusterLabel: "Cluster",
    depotCode: "Code",
    depotNameLabel: "Name",
    fileAttachMessage: "Attach file",
    maxLabel: "(Max)",
    noCluster: "None",
    noData: "No data",
    status: { active: "Active", inactive: "Inactive" },
    tableHeader: ["Code", "Name", "Status"],
    validationError: "Validation error",
}));

vi.mock("@/lib/constants", () => ({
    cancelButtonLabel: "Cancel",
}));

/* Test data */
const depots = [
    {
        depot_id: "1",
        depot_code: "MUM",
        depot_name: "Mumbai",
        is_active: true,
    },
];

/* ======================
  HELPERS
====================== */

/** Opens the Add Depot dialog */
function openAddDialog() {
    fireEvent.click(screen.getByRole("button", { name: /Add Depot/ }));
}

/** Opens the Map Depot dialog */
function openMapDialog() {
    fireEvent.click(screen.getByRole("button", { name: /Map Depot/ }));
}

/** Fills all required fields in the Add Depot dialog */
function fillAddDepotForm({ code = "DEL", name = "Delhi" } = {}) {
    fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
        target: { value: code },
    });
    fireEvent.change(screen.getByPlaceholderText("Depot name"), {
        target: { value: name },
    });
    // Trigger onValueChange(["1"]) directly via the mock button — avoids jsdom
    // proxy rejection when trying to set `selectedOptions` on a <select multiple>
    fireEvent.click(screen.getByTestId("multiselect-depot-cluster-option-1"));
}

/* ======================
  TESTS
====================== */

describe("DepotsTab", () => {
    beforeEach(() => {
        mockAttachment = "file";
        mockFileSizeError = "";
        mockIsPending = false;
        vi.clearAllMocks();
    });

    /* ---------- Table rendering ---------- */


    it("renders depot table with correct data", () => {
        render(<DepotsTab depots={depots} />);

        expect(screen.getByText("MUM")).toBeInTheDocument();
        expect(screen.getByText("Mumbai")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("renders empty state when no depots", () => {
        render(<DepotsTab depots={[]} />);

        expect(screen.getByText("No data")).toBeInTheDocument();
    });

    it("renders inactive badge when depot is inactive", () => {
        render(<DepotsTab depots={[{ depot_id: "2", depot_code: "DEL", depot_name: "Delhi", is_active: false }]} />);


        expect(screen.getByText("Inactive")).toBeInTheDocument();
    });

    /* ---------- Add Depot dialog ---------- */

    it("opens Add Depot dialog on button click", () => {
        render(<DepotsTab depots={depots} />);

        openAddDialog();

        expect(screen.getByText("Description")).toBeInTheDocument();
    });

    it("closes Add Depot dialog when Cancel is clicked", () => {
        render(<DepotsTab depots={depots} />);

        openAddDialog();
        expect(screen.getByText("Description")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByText("Description")).not.toBeInTheDocument();
    });

    it("updates code and name inputs in Add Depot dialog", () => {
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "DEL" },
        });
        fireEvent.change(screen.getByPlaceholderText("Depot name"), {
            target: { value: "Delhi" },
        });


        expect(screen.getByDisplayValue("DEL")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Delhi")).toBeInTheDocument();
    });


    it("calls addDepot mutation on submit with correct payload", async () => {
        mutateAsync.mockResolvedValue({});
        render(<DepotsTab depots={depots} />);
        openAddDialog();
        fillAddDepotForm();

        await act(async () => {
            fireEvent.click(screen.getByTestId("submit-depot"));
        });

        expect(mutateAsync).toHaveBeenCalledWith(
            expect.objectContaining({
                depot_code: "DEL",
                depot_name: "Delhi",
            })
        );
    });

    it("resets Add Depot form fields after successful submit", async () => {
        mutateAsync.mockResolvedValue({});
        render(<DepotsTab depots={depots} />);
        openAddDialog();
        fillAddDepotForm();

        await act(async () => {
            fireEvent.click(screen.getByTestId("submit-depot"));
        });

        expect(screen.getByPlaceholderText("e.g. MUM")).toHaveValue("");
        expect(screen.getByPlaceholderText("Depot name")).toHaveValue("");
        expect(mockReset).toHaveBeenCalled();
    });

    it("handles addDepot mutation error without crashing", async () => {
        mutateAsync.mockRejectedValue(new Error("fail"));
        render(<DepotsTab depots={depots} />);
        openAddDialog();
        fillAddDepotForm();

        await act(async () => {
            fireEvent.click(screen.getByTestId("submit-depot"));
        });

        expect(mutateAsync).toHaveBeenCalled();
        // Dialog stays open on error (form is still visible)
        expect(screen.getByPlaceholderText("e.g. MUM")).toBeInTheDocument();
    });

    it("disables submit button when attachment is missing", () => {
        mockAttachment = "";
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        expect(screen.getByTestId("submit-depot")).toBeDisabled();
    });

    it("disables submit button when code is empty", () => {
        render(<DepotsTab depots={depots} />);
        openAddDialog();


        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "" },
        });

        expect(screen.getByTestId("submit-depot")).toBeDisabled();
    });

    it("shows validation error message when required fields are incomplete", () => {
        mockAttachment = "";
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        expect(screen.getByText("Validation error")).toBeInTheDocument();
    });

    it("shows file size error when attachment exceeds size limit", () => {
        mockFileSizeError = "File too large";
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        expect(screen.getByText(/File too large/)).toBeInTheDocument();
    });

    it("disables submit button when file size error is present", () => {
        mockFileSizeError = "File too large";
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        expect(screen.getByTestId("submit-depot")).toBeDisabled();
    });

    it("shows pending label on submit button while mutation is in flight", () => {
        mockIsPending = true;
        render(<DepotsTab depots={depots} />);
        openAddDialog();

        expect(screen.getByTestId("submit-depot")).toHaveTextContent("Adding...");
        expect(screen.getByTestId("submit-depot")).toBeDisabled();
    });

    /* ---------- Map Depot dialog ---------- */

    it("opens Map Depot dialog on button click", () => {
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        expect(screen.getByText("Map Depot to Cluster")).toBeInTheDocument();
    });

    it("closes Map Depot dialog when Cancel is clicked", () => {
        render(<DepotsTab depots={depots} />);
        openMapDialog();
        expect(screen.getByText("Map Depot to Cluster")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByText("Map Depot to Cluster")).not.toBeInTheDocument();
    });

    it("renders depot options in the Map Depot select", () => {
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        expect(screen.getByTestId("select-depot")).toBeInTheDocument();
        expect(screen.getByText("MUM - Mumbai")).toBeInTheDocument();
    });

    it("calls mapDepot mutation on submit with correct payload", async () => {
        mapMutateAsync.mockResolvedValue({});
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        // Select a depot
        fireEvent.change(screen.getByTestId("select-depot"), {
            target: { value: "1" },
        });

        // Select clusters via mock button (avoids jsdom selectedOptions proxy)
        fireEvent.click(screen.getByTestId("multiselect-map-cluster-option-1"));

        await act(async () => {
            fireEvent.click(screen.getByTestId("submit-map-depot"));
        });

        expect(mapMutateAsync).toHaveBeenCalledWith(
            expect.objectContaining({
                depot_id: "1",
                attachment: "file",
            })
        );
    });

    it("disables Map Depot submit button when depot is not selected", () => {
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        // No depot selected (default empty value)
        expect(screen.getByTestId("submit-map-depot")).toBeDisabled();
    });

    it("handles mapDepot mutation error without crashing", async () => {
        mapMutateAsync.mockRejectedValue(new Error("map fail"));
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        // Select depot and clusters so the submit button is enabled
        fireEvent.change(screen.getByTestId("select-depot"), {
            target: { value: "1" },
        });
        fireEvent.click(screen.getByTestId("multiselect-map-cluster-option-1"));


        await act(async () => {
            fireEvent.click(screen.getByTestId("submit-map-depot"));
        });

        expect(mapMutateAsync).toHaveBeenCalled();
        // Dialog stays open — select is still visible
        expect(screen.getByTestId("select-depot")).toBeInTheDocument();
    });

    it("shows file size error inside Map Depot dialog", () => {
        mockFileSizeError = "File exceeds 5MB";
        render(<DepotsTab depots={depots} />);
        openMapDialog();

        expect(screen.getByText(/File exceeds 5MB/)).toBeInTheDocument();
    });

    /* ---------- Both dialogs independent ---------- */


    it("Add and Map Depot dialogs are independent — opening one does not affect the other", () => {
        render(<DepotsTab depots={depots} />);

        openAddDialog();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.queryByText("Map Depot to Cluster")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        openMapDialog();
        expect(screen.getByText("Map Depot to Cluster")).toBeInTheDocument();
        expect(screen.queryByText("Description")).not.toBeInTheDocument();
    });
});
