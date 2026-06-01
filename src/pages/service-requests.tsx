
import { useMemo, useState } from "react";
import PaidBibleContextHeader from "@/components/PaidBibleContextHeader";
import ServiceRequestsTable from "@/pages/service-requests-table";
import useDebounce from "@/controllers/useDebounce";
import {IRow, RequestType, Status} from "@/../shared/types/service-requests";
import {statusButtons, requestTypes} from "@/constants/service-requests";
import {Search, X} from "lucide-react";
import clsx from "clsx";


/*** MOCK Data ***/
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

const statusCounts = {
    pending: 15,
    approved: 7,
    rejected: 3,
}


const ServiceRequests = () => {
    const [selectedRequest, setSelectedRequest] = useState<RequestType | "">("");
    const [selectedStatus, setSelectedStatus] = useState<Status | "">("");
    const [searchCBU, setSearchCBU] = useState<string>("");
    const debouncedCBUSearch = useDebounce(searchCBU, 300);

    const filterData = useMemo<IRow[]>(() => {
        return mockRowData.filter((item) => {
            if (selectedRequest && item.type !== selectedRequest) return false;
            if (selectedStatus && item.status !== selectedStatus) return false;
            if(debouncedCBUSearch.trim()){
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
        <div className="w-full">
            <main className="flex-1 overflow-y-auto">
                <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                    <PaidBibleContextHeader />
                    <div className="space-y-5">

                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Service Requests</h2>
                                <p className="text-xs text-muted-foreground">
                                    All request types — status changes, geo/channel extensions, sourcing amendments
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {statusButtons.map((btn) => (
                                    <button
                                        key={`statusBtn${btn.key}`}
                                        data-testid={btn.testId}
                                        className={clsx(
                                            "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                                            selectedStatus === btn.key ? btn.active : btn.className,
                                        )}
                                        onClick={() =>setSelectedStatus((prev) => prev === btn.key ? "" : btn.key)}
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
                            {requestTypes.map((rqType) => (
                                <button
                                    key={`rqType-${rqType}`}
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
                                        aria-label="clear search"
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
        </div>
    )
}

export default ServiceRequests;