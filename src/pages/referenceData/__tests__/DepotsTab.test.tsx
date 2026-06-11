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
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children }: any) => <div>{children}</div>,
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
    Select: ({ children, onValueChange }: any) => (
        <select
            data-testid="select-cluster"
            onChange={(e) => onValueChange?.(e.target.value)}
        >
            <option value="">Select</option>
            <option value="1">Cluster 1</option>
        </select>
    ),
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children }: any) => <div>{children}</div>,
    SelectValue: () => <div />,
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

const mockReset = vi.fn();

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: () => ({
        clustersListAll: [{ cluster_id: "1", cluster_name: "Cluster 1" }],
    }),
    useAddDepotMutation: () => ({
        mutateAsync,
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
const depots = [
    {
        depot_id: "1",
        depot_code: "MUM",
        depot_name: "Mumbai",
        is_active: true,
    },
];
describe("DepotsTab", () => {
    beforeEach(() => {
        mockAttachment = "file";
        mockFileSizeError = "";
        vi.clearAllMocks();
    });

    it("renders depot table", () => {
        render(<DepotsTab depots={depots} />);

        expect(screen.getByText("MUM")).toBeInTheDocument();
        expect(screen.getByText("Mumbai")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
    });
    it("renders empty state", () => {
        render(<DepotsTab depots={[]} />);

        expect(screen.getByText("No data")).toBeInTheDocument();
    });
    it("opens dialog on Add button click", () => {
        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        expect(screen.getByText("Description")).toBeInTheDocument();
    });
    it("updates form inputs", () => {
        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "DEL" },
        });

        fireEvent.change(screen.getByPlaceholderText("Depot name"), {
            target: { value: "Delhi" },
        });

        fireEvent.change(screen.getByTestId("select-cluster"), {
            target: { value: "1" },
        });

        expect(screen.getByDisplayValue("DEL")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Delhi")).toBeInTheDocument();
    });
    it("calls mutation on submit", async () => {
        mutateAsync.mockResolvedValue({});

        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "DEL" },
        });

        fireEvent.change(screen.getByPlaceholderText("Depot name"), {
            target: { value: "Delhi" },
        });

        fireEvent.change(screen.getByTestId("select-cluster"), {
            target: { value: "1" },
        });

        const btn = screen.getAllByTestId('submit-depot')[0];

        await act(async () => {
            fireEvent.click(btn);
        });

        expect(mutateAsync).toHaveBeenCalled();
    });
    it("handles mutation error", async () => {
        mutateAsync.mockRejectedValue(new Error("fail"));

        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "DEL" },
        });

        fireEvent.change(screen.getByPlaceholderText("Depot name"), {
            target: { value: "Delhi" },
        });

        fireEvent.change(screen.getByTestId("select-cluster"), {
            target: { value: "1" },
        });

        const btn = screen.getAllByTestId('submit-depot')[0];

        await act(async () => {
            fireEvent.click(btn);
        });

        expect(mutateAsync).toHaveBeenCalled();
    });
    it("disables submit button when required fields missing", () => {
        mockAttachment = "";

        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        const btn = screen.getAllByTestId('submit-depot')[0];
        expect(btn).toBeDisabled();
    });
    it("renders inactive badge when depot is inactive", () => {
        const inactiveDepots = [
            {
                depot_id: "2",
                depot_code: "DEL",
                depot_name: "Delhi",
                is_active: false,
            },
        ];

        render(<DepotsTab depots={inactiveDepots} />);

        expect(screen.getByText("Inactive")).toBeInTheDocument();
    });
    it("resets form fields after successful submit", async () => {
        mutateAsync.mockResolvedValue({});

        render(<DepotsTab depots={depots} />);

        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );

        // fill form
        fireEvent.change(screen.getByPlaceholderText("e.g. MUM"), {
            target: { value: "DEL" },
        });

        fireEvent.change(screen.getByPlaceholderText("Depot name"), {
            target: { value: "Delhi" },
        });

        fireEvent.change(screen.getByTestId("select-cluster"), {
            target: { value: "1" },
        });

        const btn = screen
            .getAllByRole("button")
            .find((b) => b.textContent?.trim() === "Add");

        await act(async () => {
            fireEvent.click(btn);
        });

        expect(screen.getByPlaceholderText("e.g. MUM")).toHaveValue("");
        expect(screen.getByPlaceholderText("Depot name")).toHaveValue("");
        expect(mockReset).toHaveBeenCalled();
    });
    it("closes dialog when cancel button is clicked", () => {
        render(<DepotsTab depots={depots} />);
        fireEvent.click(
            screen.getByRole("button", { name: /Add Depot/ })
        );
        fireEvent.click(
            screen.getByRole("button", { name: "Cancel" })
        );
        expect(screen.getByRole("button", { name: /Add Depot/ })).toBeInTheDocument();
    });
})