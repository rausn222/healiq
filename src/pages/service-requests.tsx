import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import clsx from "clsx";
import useDebounce from "@/controllers/useDebounce";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import {
    BookOpen,
    Clock,
    MapPin,
    RefreshCw,
    LoaderCircle,
    Eye,
    CircleCheck,
    CircleX,
    ListChecks,
    Search,
    X,
} from "lucide-react";

// ─── MOC Calculator ──────────────────────────────────────────────────────────
const MONTH_NAMES = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
];

function getCurrentMoc(): { number: number; label: string } {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    let endMonth: number;
    let endYear: number;

    if (day >= 21) {
        endMonth = (month % 12) + 1;
        endYear = month === 12 ? year + 1 : year;
    } else {
        endMonth = month;
        endYear = year;
    }

    const mocNumber = endMonth;
    const label = `${MONTH_NAMES[endMonth - 1]} ${endYear}`;
    return { number: mocNumber, label };
}

type RequestType =
    | "Geo Extension"
    | "Status Change"
    | "Sourcing Amendment"
    | "Channel Extension";
type Status = "pending" | "approved" | "rejected";

interface IRow {
    id: string;
    type: RequestType;
    status: Status;
    title: string;
    metaLeft?: string; // e.g. CBU-50018001 or empty
    brand?: string; // e.g. Lakme
    category?: string; // e.g. Colour Cosmetics
    raisedBy: string;
    raisedAt: string;
    mstnLabel?: string; // e.g. "MSTN 100%"
    mstnTone?: "good" | "bad";
    progressDone: number;
    progressTotal: number;
}

/*------------------------------
 ** Mock Data
 *-----------------------------*/
const mockRowData: IRow[] = [
    {
        id: "aff1a75d-fe73-42bf-8146-e6a6ac42b377",
        type: "Geo Extension",
        status: "pending",
        title: "Lakme 9to5 Weightless Mousse Foundation Ivory 25ml",
        metaLeft: "CBU-50018001",
        brand: "Lakme",
        category: "Colour Cosmetics",
        raisedBy: "Sneha Gupta",
        raisedAt: "12 May 2026, 03:29 pm",
        progressDone: 0,
        progressTotal: 4,
    },
    {
        id: "c2a12f49-2d16-4c24-86c4-9b3c62efb2f1",
        type: "Channel Extension",
        status: "pending",
        title: "Surf Excel Matic Liquid 1L",
        metaLeft: "CBU-2024-001",
        brand: "Surf Excel",
        category: "Home Care",
        raisedBy: "Priya Sharma",
        raisedAt: "13 May 2026, 10:12 am",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "74c9e3e6-8f6f-4cc6-9b75-2a3b31e7fcb3",
        type: "Sourcing Amendment",
        status: "pending",
        title: "DOVE CREAM BAR 100g",
        metaLeft: "CBU-50017002",
        brand: "Dove",
        category: "Beauty and Wellness",
        raisedBy: "Ananya Singh",
        raisedAt: "13 May 2026, 11:46 am",
        progressDone: 2,
        progressTotal: 4,
    },
    {
        id: "93b6b8fe-4e9a-4f8f-960c-6de48a6d5b2a",
        type: "Geo Extension",
        status: "pending",
        title: "KISSAN MIXED FRUIT JAM 500g",
        metaLeft: "CBU-50017001",
        brand: "Kissan",
        category: "Foods",
        raisedBy: "Deepak Verma",
        raisedAt: "13 May 2026, 01:05 pm",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "6cfe1d5c-5e2d-4e3f-b0b3-97e88fb1e6aa",
        type: "Status Change",
        status: "pending",
        title: "Closeup Ever Fresh Gel 150g",
        metaLeft: "BP-0800",
        brand: "Closeup",
        category: "Beauty and Wellness",
        raisedBy: "PB SPOC",
        raisedAt: "13 May 2026, 03:10 pm",
        mstnLabel: "MSTN 75%",
        mstnTone: "bad",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "8b4c0a90-22e6-4c16-9d0e-71bdb381f8c1",
        type: "Channel Extension",
        status: "pending",
        title: "TRESEMME SHAMPOO SMOOTH & SHINE 400ml",
        metaLeft: "CBU-50017003",
        brand: "TRESemmé",
        category: "Beauty and Wellness",
        raisedBy: "Amit Verma",
        raisedAt: "14 May 2026, 09:14 am",
        progressDone: 0,
        progressTotal: 4,
    },
    {
        id: "0f2f65f2-b1e8-4c67-8fbd-792c10a7d3e9",
        type: "Geo Extension",
        status: "pending",
        title: "WHEEL GREEN BAR FW 180g+50g",
        metaLeft: "CBU-50008902",
        brand: "Wheel",
        category: "Home Care",
        raisedBy: "Priya Sharma",
        raisedAt: "14 May 2026, 09:52 am",
        progressDone: 2,
        progressTotal: 4,
    },
    {
        id: "4b63d0b8-7a74-48c0-99bd-12c4d1c4a0d3",
        type: "Sourcing Amendment",
        status: "pending",
        title: "Surf Excel Matic Liquid 1L – Relaunch South",
        metaLeft: "CBU-2024-002",
        brand: "Surf Excel",
        category: "Home Care",
        raisedBy: "Amit Verma",
        raisedAt: "14 May 2026, 10:20 am",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "be0c86e4-8c26-4d15-9d14-b4b9bfe91a22",
        type: "Status Change",
        status: "pending",
        title: "Lakme Absolute Skin Natural Mousse 25ml",
        metaLeft: "BP-1821",
        brand: "Lakme",
        category: "Colour Cosmetics",
        raisedBy: "PB SPOC",
        raisedAt: "14 May 2026, 10:58 am",
        mstnLabel: "MSTN 90%",
        mstnTone: "good",
        progressDone: 2,
        progressTotal: 4,
    },
    {
        id: "2d5fbbe1-7b4f-4e45-99fb-6f0c58b42e87",
        type: "Geo Extension",
        status: "pending",
        title: "Dove Deeply Nourishing Body Wash 250ml",
        metaLeft: "CBU-50017111",
        brand: "Dove",
        category: "Beauty and Wellness",
        raisedBy: "Ananya Singh",
        raisedAt: "14 May 2026, 11:16 am",
        progressDone: 0,
        progressTotal: 4,
    },
    {
        id: "3cfd0b64-5b6d-49ad-8d28-5fd17c2b3192",
        type: "Channel Extension",
        status: "pending",
        title: "Kissan Tomato Ketchup 500g",
        metaLeft: "CBU-50017112",
        brand: "Kissan",
        category: "Foods",
        raisedBy: "Deepak Verma",
        raisedAt: "14 May 2026, 11:29 am",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "7f7d5c1f-4d08-4f80-bf08-c36f1f0c70e2",
        type: "Sourcing Amendment",
        status: "pending",
        title: "Wheel Detergent Bar 200g",
        metaLeft: "CBU-50017113",
        brand: "Wheel",
        category: "Home Care",
        raisedBy: "Priya Sharma",
        raisedAt: "14 May 2026, 12:05 pm",
        progressDone: 2,
        progressTotal: 4,
    },
    {
        id: "c3d7a1e0-0e6d-414e-9d4a-2b1d25d0f5a9",
        type: "Status Change",
        status: "pending",
        title: "Closeup Ever Fresh Gel 80g",
        metaLeft: "BP-0801",
        brand: "Closeup",
        category: "Beauty and Wellness",
        raisedBy: "PB SPOC",
        raisedAt: "14 May 2026, 12:22 pm",
        mstnLabel: "MSTN 60%",
        mstnTone: "bad",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "a6b802df-6a98-48c1-90c1-8f7e8c5a8b0c",
        type: "Geo Extension",
        status: "pending",
        title: "TRESemmé Conditioner Smooth & Shine 190ml",
        metaLeft: "CBU-50017114",
        brand: "TRESemmé",
        category: "Beauty and Wellness",
        raisedBy: "Amit Verma",
        raisedAt: "14 May 2026, 12:47 pm",
        progressDone: 0,
        progressTotal: 4,
    },
    {
        id: "f0d08728-a2f5-4e73-90bf-7e41a8a1bcb8",
        type: "Channel Extension",
        status: "pending",
        title: "Lakme Eyeconic Kajal 0.35g",
        metaLeft: "CBU-50017115",
        brand: "Lakme",
        category: "Colour Cosmetics",
        raisedBy: "Sneha Gupta",
        raisedAt: "14 May 2026, 01:10 pm",
        progressDone: 3,
        progressTotal: 4,
    },
    {
        id: "9199b953-f140-403c-835b-3d7964257aaa",
        type: "Status Change",
        status: "approved",
        title: "Lakme 9to5 Weightless Mousse Foundation 25ml",
        brand: "Lakme",
        category: "Beauty and Wellness",
        metaLeft: "BP-1800",
        raisedBy: "PB SPOC",
        raisedAt: "12 May 2026, 02:43 pm",
        mstnLabel: "MSTN 100%",
        mstnTone: "good",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "8d0c23d4-7f11-4700-9a75-ff4c2f7b6e21",
        type: "Geo Extension",
        status: "approved",
        title: "WHEEL GREEN BAR FW 180g+50g",
        metaLeft: "CBU-50008902",
        brand: "Wheel",
        category: "Home Care",
        raisedBy: "Priya Sharma",
        raisedAt: "11 May 2026, 04:18 pm",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "5e4ef5c9-49a0-4d1b-bcbb-ef63c8ed1bd0",
        type: "Channel Extension",
        status: "approved",
        title: "DOVE CREAM BAR 100g",
        metaLeft: "CBU-50017002",
        brand: "Dove",
        category: "Beauty and Wellness",
        raisedBy: "Ananya Singh",
        raisedAt: "10 May 2026, 12:05 pm",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "7b0a09aa-6246-4b56-b9db-3fdf7c1d81b2",
        type: "Sourcing Amendment",
        status: "approved",
        title: "KISSAN MIXED FRUIT JAM 500g",
        metaLeft: "CBU-50017001",
        brand: "Kissan",
        category: "Foods",
        raisedBy: "Deepak Verma",
        raisedAt: "09 May 2026, 03:44 pm",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "d09e0b4d-5a3d-49c7-b8f1-7ef4d1c7463b",
        type: "Status Change",
        status: "approved",
        title: "Surf Excel Matic Liquid 1L",
        metaLeft: "BP-1401",
        brand: "Surf Excel",
        category: "Home Care",
        raisedBy: "PB SPOC",
        raisedAt: "09 May 2026, 11:26 am",
        mstnLabel: "MSTN 100%",
        mstnTone: "good",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "ab41e7cb-7a9a-4ad8-82aa-2c1d63e92b16",
        type: "Channel Extension",
        status: "approved",
        title: "TRESEMME SHAMPOO SMOOTH & SHINE 400ml",
        metaLeft: "CBU-50017003",
        brand: "TRESemmé",
        category: "Beauty and Wellness",
        raisedBy: "Amit Verma",
        raisedAt: "08 May 2026, 05:15 pm",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "e21a8ee2-3f08-4b08-8f10-52d1af1de450",
        type: "Geo Extension",
        status: "approved",
        title: "Dove Body Wash 250ml",
        metaLeft: "CBU-50017111",
        brand: "Dove",
        category: "Beauty and Wellness",
        raisedBy: "Ananya Singh",
        raisedAt: "07 May 2026, 10:02 am",
        progressDone: 4,
        progressTotal: 4,
    },
    {
        id: "e16b8bf8-620c-4191-9334-b65e252a8f95",
        type: "Status Change",
        status: "rejected",
        title: "Closeup Ever Fresh Gel 150g",
        brand: "Closeup",
        category: "Beauty and Wellness",
        metaLeft: "BP-800",
        raisedBy: "PB SPOC",
        raisedAt: "29 Apr 2026, 10:09 am",
        mstnLabel: "MSTN 50%",
        mstnTone: "bad",
        progressDone: 0,
        progressTotal: 4,
    },
    {
        id: "12e7e3b0-46c3-4a8e-bad1-8c6f9d9b1db0",
        type: "Geo Extension",
        status: "rejected",
        title: "Kissan Tomato Ketchup 500g",
        metaLeft: "CBU-50017112",
        brand: "Kissan",
        category: "Foods",
        raisedBy: "Deepak Verma",
        raisedAt: "02 May 2026, 02:41 pm",
        progressDone: 1,
        progressTotal: 4,
    },
    {
        id: "f66a1d13-bb52-4a73-9cf7-3f1549a33e8c",
        type: "Sourcing Amendment",
        status: "rejected",
        title: "Wheel Detergent Bar 200g",
        metaLeft: "CBU-50017113",
        brand: "Wheel",
        category: "Home Care",
        raisedBy: "Priya Sharma",
        raisedAt: "01 May 2026, 11:12 am",
        progressDone: 2,
        progressTotal: 4,
    },
];

const requestTypes: RequestType[] = [
    "Status Change",
    "Geo Extension",
    "Channel Extension",
    "Sourcing Amendment",
];

const statusCounts = {
    pending: 15,
    approved: 7,
    rejected: 3,
} as const;

const typeBadgeClasses: Record<RequestType, string> = {
    "Geo Extension": "bg-emerald-100 text-emerald-700 border-emerald-300",
    "Status Change": "bg-blue-100 text-blue-700 border-blue-300",
    "Sourcing Amendment": "bg-amber-100 text-amber-700 border-amber-300",
    "Channel Extension": "bg-violet-100 text-violet-700 border-violet-300",
};

const statusBadgeClasses: Record<Status, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-300",
    approved: "bg-emerald-50 text-emerald-700 border-emerald-300",
    rejected: "bg-red-50 text-red-700 border-red-300",
};

function StatusIcon({ status }: Readonly<{ status: Status }>) {
    if (status === "pending") return <Clock className="h-3 w-3" />;
    if (status === "approved") return <CircleCheck className="h-3 w-3" />;
    return <CircleX className="h-3 w-3" />;
}

function MSTNBadge({ label, tone }: Readonly<{ label: string; tone?: "good" | "bad" }>) {
    const cls = tone === "bad" ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-700 border-emerald-200";
    const Icon = tone === "bad" ? CircleX : CircleCheck;
    return (
        <span
            className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${cls}`}
        >
            <Icon className="h-2.5 w-2.5" />
            {label}
        </span>
    );
}

function shortId(id: string) {
    // Example: aff1a75d…b377
    if (!id) return id;
    if (id.length <= 14) return id;
    return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

function ServiceRequestsTable({ gridData }: Readonly<{ gridData: IRow[] }>) {
    return (
        <Card className="rounded-xl bg-card border border-card-border text-card-foreground shadow-sm overflow-hidden p-0">
            {/* table-auto prevents forced widths that often cause horizontal scroll */}
            <Table className="w-full table-auto">
                {/* Header */}
                <TableHeader className="bg-muted/40 border-b">
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="w-10 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                        <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Request ID
                        </TableHead>
                        <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Status
                        </TableHead>
                        <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Basepack
                        </TableHead>
                        <TableHead className="hidden xl:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Raised by
                        </TableHead>
                        <TableHead className="hidden lg:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            MSTN
                        </TableHead>
                        <TableHead className="hidden md:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Progress
                        </TableHead>
                        <TableHead className="w-20 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                    </TableRow>
                </TableHeader>

                {/* Body */}
                <TableBody>
                    {gridData.map((r) => {
                        const pct = r.progressTotal > 0 ? Math.round((r.progressDone / r.progressTotal) * 100) : 0;

                        return (
                            <TableRow
                                key={r.id}
                                data-testid={`sr-row-${r.id}`}
                                className="group border-b last:border-b-0 hover:bg-muted/30 transition-colors"
                            >
                                {/* Icon */}
                                <TableCell className="w-10 px-2 sm:px-4 py-3 align-middle">
                                    <div className="w-7 h-7 rounded-md bg-[#1f36c7]/10 flex items-center justify-center">
                                        <ListChecks className="h-3.5 w-3.5 text-[#1f36c7]" />
                                    </div>
                                </TableCell>

                                {/* Request ID + Type */}
                                <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                                    <p className="text-xs font-mono font-semibold text-slate-500 leading-tight truncate" title={r.id}>
                                        {shortId(r.id)}
                                    </p>
                                    <span
                                        className={[
                                            "inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border leading-tight mt-0.5",
                                            typeBadgeClasses[r.type],
                                        ].join(" ")}
                                    >
                                        {r.type}
                                    </span>
                                </TableCell>

                                {/* Status */}
                                <TableCell className="px-2 sm:px-4 py-3 align-middle whitespace-nowrap">
                                    <span
                                        className={[
                                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize",
                                            statusBadgeClasses[r.status],
                                        ].join(" ")}
                                    >
                                        <StatusIcon status={r.status} />
                                        {r.status}
                                    </span>
                                </TableCell>

                                {/* Basepack */}
                                <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                                    <div className="min-w-0">
                                        {/* break-words prevents overflow on very small screens */}
                                        <p className="text-sm font-medium leading-tight break-words">
                                            {r.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground break-words">
                                            {r.metaLeft ? (
                                                <span className="font-mono">{r.metaLeft}</span>
                                            ) : null}
                                            {r.metaLeft ? " · " : ""}
                                            {r.brand ?? ""}
                                            {r.brand ? " · " : ""}
                                            {r.category ?? ""}
                                        </p>
                                    </div>
                                </TableCell>

                                {/* Raised by */}
                                <TableCell className="hidden xl:table-cell px-2 sm:px-4 py-3 align-middle min-w-0">
                                    <p className="text-xs text-foreground truncate">
                                        {r.raisedBy}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">
                                        {r.raisedAt}
                                    </p>
                                </TableCell>

                                {/* MSTN */}
                                <TableCell className="hidden lg:table-cell px-2 sm:px-4 py-3 align-middle">
                                    {r.mstnLabel ? (
                                        <MSTNBadge label={r.mstnLabel} tone={r.mstnTone} />
                                    ) : null}
                                </TableCell>

                                {/* Progress */}
                                <TableCell className="hidden md:table-cell px-2 sm:px-4 py-3 align-middle">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden min-w-0">
                                            <div
                                                className="h-full bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] rounded-full transition-all"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                                            {r.progressDone}/{r.progressTotal}
                                        </span>
                                    </div>
                                </TableCell>

                                {/* Actions */}
                                <TableCell className="w-20 px-2 sm:px-4 py-3 align-middle">
                                    <Button
                                        variant="outline"
                                        className="h-7 px-3 text-xs gap-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-xs whitespace-nowrap"
                                        data-testid={`button-view-sr-${r.id}`}
                                    >
                                        <Eye className="h-3 w-3" />
                                        View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </Card>
    );
}

/**----------------------------
 ** Service Requests
 *-----------------------------*/
type StatusKey = keyof typeof statusCounts;

interface StatusButton {
    name: string;
    key: StatusKey;
    testId: string;
    className: string;
    active: string;
}

const statusButtons: StatusButton[] = [
    {
        name: "Pending",
        key: "pending",
        testId: "stat-pending-requests",
        className: "bg-amber-50 border-amber-200 text-amber-700",
        active: "bg-amber-50 border-amber-200 text-amber-700 ring-2 ring-amber-400",
    },
    {
        name: "Approved",
        key: "approved",
        testId: "stat-approved-requests",
        className: "bg-emerald-50 border-emerald-200 text-emerald-700",
        active:
            "bg-emerald-50 border-emerald-200 text-emerald-700 ring-2 ring-emerald-400",
    },
    {
        name: "Rejected",
        key: "rejected",
        testId: "stat-approved-requests",
        className: "bg-red-50 border-red-200 text-red-700",
        active: "bg-red-50 border-red-200 text-red-700 ring-2 ring-red-400",
    },
];

const ServiceRequests = () => {
    const [selectedRequest, setSelectedRequest] = useState<RequestType | "">("");
    const [selectedStatus, setSelectedStatus] = useState<Status | "">("");
    const [searchCBU, setSearchCBU] = useState<string | "">("");
    const debouncedCBUSearch = useDebounce(searchCBU, 300);
    const moc = getCurrentMoc();

    const filterData = useMemo<IRow[]>(() => {
        return mockRowData.filter((item) => {
            if (selectedRequest && item.type !== selectedRequest) return false;
            if (selectedStatus && item.status !== selectedStatus) return false;
            if (debouncedCBUSearch.trim()) {
                const search = debouncedCBUSearch.toLowerCase();
                const row = item?.metaLeft?.toLowerCase().includes(search);
                if (!row) return false;
            }
            return true;
        });
    }, [mockRowData, selectedRequest, selectedStatus, debouncedCBUSearch]);

    const activeFilterCount = [
        selectedRequest !== "",
        selectedStatus !== "",
        searchCBU !== "",
    ].filter(Boolean).length;

    return (
        <main className="flex-1 overflow-y-auto">
            <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-[#0d8ecf] to-[#00b0d7] p-2.5 rounded-md">
                                <BookOpen className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">Paid Bible</h1>
                                <p className="text-sm text-muted-foreground mt-0.5">
                                    Assortment &amp; Listing Automation · What to sell · Where ·
                                    To Whom · How · When
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="gap-1.5 text-xs">
                                <MapPin className="h-3 w-3" /> All India
                            </Badge>
                            <Badge variant="outline" className="gap-1.5 text-xs">
                                <Clock className="h-3 w-3" /> MOC {moc.number} · {moc.label}
                            </Badge>
                            {/* <Button size="sm" variant="outline" className="gap-1.5">
                                <RefreshCw className="h-3.5 w-3.5" /> Sync Listing Master
                            </Button> */}
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Service Requests</h2>
                            <p className="text-xs text-muted-foreground">
                                All request types — status changes, geo/channel extensions, sourcing amendments
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            {statusButtons.map((btn, idx) => (
                                <button
                                    key={`statusBtn${idx}`}
                                    data-testid={btn.testId}
                                    className={clsx(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                                        selectedStatus === btn.key ? btn.active : btn.className,
                                    )}
                                    onClick={() => setSelectedStatus((prev) => prev === btn.key ? "" : btn.key)}
                                >
                                    <span className="font-bold text-sm">
                                        {statusCounts[btn.key]}
                                    </span>{" "}
                                    {btn.name}
                                </button>
                            ))}
                            {activeFilterCount > 0 && (
                                <button
                                    className="inline-flex items-center justify-center whitespace-nowrap font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-transparent min-h-8 rounded-md h-7 text-xs px-2 gap-1"
                                    onClick={() => {
                                        setSelectedRequest("");
                                        setSelectedStatus("");
                                        setSearchCBU("")
                                    }}
                                >
                                    <X className="h-3 w-3" /> Clear
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            data-testid="type-filter-all"
                            className={clsx(
                                "text-xs px-3 py-1 rounded-full border transition-all font-medium",
                                selectedRequest === ""
                                    ? "bg-[#1f36c7] text-white border-[#1f36c7]"
                                    : "bg-white text-muted-foreground border-border hover:border-[#1f36c7]/50",
                            )}
                            onClick={() => setSelectedRequest("")}
                        >
                            All Types
                        </button>
                        {requestTypes.map((rqType, idx) => (
                            <button
                                key={`rqType${idx}`}
                                data-testid={`type-filter-${rqType}`}
                                className={clsx(
                                    "text-xs px-3 py-1 rounded-full border transition-all font-medium",
                                    selectedRequest === rqType
                                        ? "bg-[#1f36c7] text-white border-[#1f36c7]"
                                        : "bg-white text-muted-foreground border-border hover:border-[#1f36c7]/50",
                                )}
                                onClick={() => setSelectedRequest(rqType)}
                            >
                                {rqType}
                            </button>
                        ))}

                        <div className="relative ml-auto">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                            <input
                                className="flex rounded-md border border-input bg-background px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-7 pl-7 pr-7 text-xs w-44"
                                data-testid="input-cbu-id-search"
                                placeholder="Search CBU ID…"
                                value={searchCBU}
                                onChange={(e) => setSearchCBU(e.target.value)}
                            />
                            {searchCBU && (
                                <button
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                    onClick={() => setSearchCBU("")}
                                    data-testid="button-clear-search"
                                >
                                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                                </button>
                            )}
                        </div>
                    </div>
                    {filterData.length ? <ServiceRequestsTable gridData={filterData} /> : (
                        <div className="shadcn-card rounded-xl border bg-card border-card-border text-card-foreground shadow-sm border-dashed">
                            <div className="p-6 py-16 flex flex-col items-center gap-3">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-list-checks h-10 w-10 text-muted-foreground/40">
                                    <path d="m3 17 2 2 4-4"></path><path d="m3 7 2 2 4-4"></path><path d="M13 6h8"></path><path d="M13 12h8"></path><path d="M13 18h8"></path>
                                </svg>
                                <p className="text-sm font-medium text-muted-foreground">No requests matching</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
};

export default ServiceRequests;