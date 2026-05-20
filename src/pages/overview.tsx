import { useMemo, useState, useEffect, Fragment } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Clock, MapPin, RefreshCw, LoaderCircle, FileText, Zap, Download, Ticket, Search, X, Filter, Activity, ChevronDown, ChevronRight, CheckCircle2, XCircle, User, CalendarCheck, History, AlertTriangle, Eye, ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import useOverview from "@/controllers/useOverview";
import useDebounce from "@/controllers/useDebounce";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import clsx from "clsx";


/*---------------------------------------------*
 * * MOC Calculation
 *----------------------------------------------*/
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

/*-----------------------------------*
 * * KPI Card
 *------------------------------------*/

const cardCounts = {
    activeBasepacks: 0,
    mstnCleared: 0,
    draft: 100
} as const

type CardKey = keyof typeof cardCounts;



const kpiCards: { title: string, background: string, key: CardKey }[] = [
    {
        title: "Total Active Basepacks",
        background: "linear-gradient(135deg, #1f36c7 0%, #0d8ecf 100%)",
        key: "activeBasepacks"
    },
    {
        title: "MSTN Cleared",
        background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
        key: "mstnCleared"
    },
    {
        title: "Draft",
        background: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
        key: "draft"
    }
]


const triggerDefs = [
    {
        id: "price-inactive",
        name: "Price Inactive",
        rule: "MSTN coverage > 80% but price inactive for respective channel",
        stakeholder: "Network Planner",
        border: "border-l-red-400",
        badge: "bg-red-100 text-red-700",
        severity: "high"
    },
    {
        id: "slob-risk",
        name: "SLOB Risk",
        rule: "CBU status is Network Transition Complete AND Predecessor DOH exceeds Successor DOH by more than 5 days",
        stakeholder: "Availability Planner",
        border: "border-l-amber-400",
        badge: "bg-amber-100 text-amber-700",
        severity: "medium"
    },
    {
        id: "trigger-card-mstn-check",
        name: "MSTN Clearance Pending — MOC",
        rule: "New launch packs due for MSTN clearance check (Days 8–11 of current MOC) where clearance is not yet achieved",
        stakeholder: "Paid Bible Owner",
        border: "border-l-blue-400",
        badge: "bg-blue-100 text-blue-700",
        severity: "low"
    }
] as const;

export const getFilterConfig = ({ statuses, channels, clusters, bgs, }: any) => [
    {
        key: "bpStatusFilter",
        label: "Basepack Status",
        type: "select",
        width: "w-44",
        placeholder: "All Status",
        options: [
            ...statuses.map((el: any) => ({
                label: el.status_name,
                value: el.status_name,
            })),
        ],
    },
    {
        key: "channelFilter",
        label: "Channel",
        type: "select",
        width: "w-36",
        placeholder: "All Channels",
        options: [
            ...channels.map((el: any) => ({
                label: el.channel_code,
                value: el.channel_code,
            })),
        ],
    },
    {
        key: "materialSearch",
        label: "Material",
        type: "input",
        width: "w-40",
        placeholder: "Search material…",
    },
    {
        key: "locationFilter",
        label: "Location (Cluster)",
        type: "select",
        width: "w-48",
        placeholder: "All Location",
        options: [
            ...clusters.map((el: any) => ({
                label: el.cluster_name,
                value: el.cluster_name,
            })),
        ],
    },
    {
        key: "mstnFilter",
        label: "MSTN Status",
        type: "select",
        width: "w-32",
        placeholder: "All",
        options: [
            { label: "Yes", value: "Yes" },
            { label: "No", value: "No" },
        ],
    },
    {
        key: "bgFilter",
        label: "Business Group",
        type: "select",
        width: "w-40",
        placeholder: "All BGs",
        options: [
            ...bgs.map((el: any) => ({
                label: el.name,
                value: el.short_description,
            })),
        ],
    },
];


const FilterField = ({ config, value, onChange }: any) => {

    return config.type === "select" ? (
        <div className="space-y-1">
            <MultiSelect
                label={config.label}
                value={value}
                onChange={onChange}
                options={config.options}
                placeholder={config.placeholder}
                width={config.width}
            />
        </div>
    ) : (
        <div className="space-y-1">
            <label className="text-xs text-muted-foreground font-medium">{config.label}</label>
            <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                    className={`pl-8 h-9 ${config.width}`}
                    placeholder={config.placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                {value && (
                    <button
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        onClick={() => onChange("")}
                        aria-label="Clear search"
                    >
                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                )}
            </div>
        </div>
    )
};


/*--------------------------------------------*
 * * Badges
 *---------------------------------------------*/
function MstnBadge({ status }: Readonly<{ status: "Yes" | "No" }>) {
    return status === "Yes" ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Yes
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-red-50 text-red-600 border-red-200">
            <XCircle className="h-3 w-3" /> No
        </span>
    );
}

function NwStatusBadge({ status }: Readonly<{ status: string }>) {
    const map: Record<string, string> = {
        "Draft": "bg-slate-100 text-slate-600",
        "Active": "bg-emerald-100 text-emerald-700",
        "Pricing Updated": "bg-blue-100 text-blue-700",
        "Production Started": "bg-amber-100 text-amber-700",
        "FTR Approved": "bg-cyan-100 text-cyan-700",
        "Stock Movement Initiated": "bg-violet-100 text-violet-700",
        "Network transition complete": "bg-emerald-100 text-emerald-800",
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
            {status}
        </span>
    );
}

function MatStatusBadge({ status }: Readonly<{ status: string }>) {
    const map: Record<string, { cls: string; icon: JSX.Element }> = {
        "OK": { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <CheckCircle2 className="h-3 w-3" /> },
        "Issue": { cls: "bg-red-50 text-red-700 border-red-200", icon: <XCircle className="h-3 w-3" /> },
        "In Progress": { cls: "bg-amber-50 text-amber-700 border-amber-200", icon: <Clock className="h-3 w-3" /> },
    };
    const s = map[status] ?? map["In Progress"];
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${s.cls}`}>
            {s.icon} {status}
        </span>
    );
}







const Overview = () => {
    const moc = getCurrentMoc();
    const [showFilters, setShowFilters] = useState<boolean>(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const [subExpandedId, setSubExpandedId] = useState<string | null>(null);

    const [expandedTab, setExpandedTab] = useState<"materials" | "history">("materials");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [searchBp, setSearchBp] = useState<string | "">("");
    const [bpStatusFilter, setBpStatusFilter] = useState([]);
    const [channelFilter, setChannelFilter] = useState([]);
    const [locationFilter, setLocationFilter] = useState([]);
    const [materialSearch, setMaterialSearch] = useState("");
    const [mstnFilter, setMstnFilter] = useState([]);
    const [bgFilter, setBgFilter] = useState([]);
    const [page, setPage] = useState(1);

    const debounceSearchBp = useDebounce(searchBp, 1000);
    const debounceMaterialSearch = useDebounce(materialSearch, 1000);

    const filterState: any = { bpStatusFilter, channelFilter, materialSearch, locationFilter, mstnFilter, bgFilter };
    const filterSetters: any = {
        bpStatusFilter: setBpStatusFilter,
        channelFilter: setChannelFilter,
        materialSearch: setMaterialSearch,
        locationFilter: setLocationFilter,
        mstnFilter: setMstnFilter,
        bgFilter: setBgFilter,
    };

    const params = useMemo(() => ({
        page: page
    }), [bpStatusFilter, channelFilter, locationFilter, mstnFilter, bgFilter, debounceSearchBp, debounceMaterialSearch, page]);


    const { statuses, channels, clusters, bgs, basepacks, meta } = useOverview(params);
    const filters = getFilterConfig({ statuses, channels, clusters, bgs });

    const activeFilterCount = [
        bpStatusFilter.length > 0, channelFilter.length > 0, materialSearch !== "",
        locationFilter.length > 0, mstnFilter.length > 0, bgFilter.length > 0
    ].filter(Boolean).length;

    const basepacksData = useMemo(() => {
        return basepacks.map((arr: any) => ({
            ...arr, id: arr?.basepack_code,
            network_planner: arr?.cbus ? arr?.cbu_data?.[0]?.network_planner : "-",

        }))
    }, [basepacks])

    const toggleExpand = (id: string) => {
        if (expandedId !== id) setExpandedTab("materials");
        setExpandedId(p => p === id ? null : id);
    };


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
                                <p className="text-sm text-muted-foreground mt-0.5">Assortment &amp; Listing Automation · What to sell · Where · To Whom · How · When</p>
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

                    <div className="grid grid-cols-3 gap-3">
                        {kpiCards.map((card, idx) => (
                            <div
                                key={`kpiCard${idx}`}
                                data-testid="stat-total-active"
                                className="relative rounded-xl p-5 overflow-hidden text-white flex flex-col justify-between min-h-[100px]"
                                style={{ background: card.background }}
                            >
                                <p className="text-xs font-medium text-white/80">{card.title}</p>
                                <p className="text-3xl font-bold mt-1">{cardCounts[card.key]}</p>
                                <FileText className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 text-white/20" />
                            </div>
                        ))}
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                            <Zap className="h-4 w-4 text-amber-500" /> Triggers for Improvement
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            {triggerDefs.map((el, idx) => (
                                <Card
                                    key={`triggerDefs${idx}`}
                                    className={clsx(`shadcn-card rounded-xl border bg-card border-card-border text-card-foreground shadow-sm border-l-4 transition-colors ${el.border} cursor-pointer hover:bg-muted/40`)}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between mb-1">
                                            <p className="text-sm font-semibold">{el.name}</p>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${el.badge}`}>2 items</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-2">{el.rule}</p>
                                        <p className="text-xs text-muted-foreground">Action: <span className="font-medium text-foreground">{el.stakeholder}</span></p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                        {/* dialog-box */}

                    </div>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3 flex-wrap">

                                <div className="relative flex-1 min-w-[220px] max-w-sm">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search basepack, brand, planner…"
                                        value={searchBp}
                                        onChange={e => setSearchBp(e.target.value)}
                                        className="pl-9" data-testid="input-bp-search"
                                    />
                                    {searchBp && (
                                        <button
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                            onClick={() => setSearchBp("")}
                                            aria-label="Clear search"
                                        >
                                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    variant={showFilters ? "secondary" : "outline"} size="sm"
                                    onClick={() => setShowFilters(v => !v)}
                                    className="gap-1.5" data-testid="button-toggle-filters"
                                >
                                    <Filter className="h-4 w-4" /> Filters
                                    {activeFilterCount > 0 && <span className="ml-1 bg-[#1f36c7] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{activeFilterCount}</span>}
                                </Button>

                                <div className="ml-auto flex items-center gap-2">
                                    <Button size="sm" variant="outline" className="gap-1.5" data-testid="button-export">
                                        <Download className="h-3.5 w-3.5" /> Export
                                    </Button>
                                    <Button size="sm" variant="outline" className="gap-1.5" data-testid="button-raise-ticket">
                                        <Ticket className="h-3.5 w-3.5" /> Raise Ticket
                                    </Button>
                                </div>

                            </div>
                            {showFilters && (
                                <div className="flex items-end gap-3 mt-4 pt-4 border-t flex-wrap">
                                    {filters.map((config: any) => (
                                        <FilterField
                                            key={config.key}
                                            config={config}
                                            value={filterState[config.key]}
                                            onChange={filterSetters[config.key]}
                                        />
                                    ))}
                                    {activeFilterCount > 0 && (
                                        <Button variant="ghost" size="sm"
                                            onClick={() => {
                                                setBpStatusFilter([]);
                                                setChannelFilter([]);
                                                setLocationFilter([]);
                                                setMstnFilter([]);
                                                setBgFilter([]);
                                                setMaterialSearch("");
                                            }}
                                            data-testid="button-clear-filters"
                                        >
                                            <X className="h-3.5 w-3.5 text-muted-foreground" /> Clear all
                                        </Button>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5">
                        <Activity className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />To change a basepack from
                        <span className="font-semibold text-slate-600 mx-1">Draft → Active Pack</span>,
                        click the pencil icon next to the status. A criteria check will run automatically.
                    </div>
                    <Card>
                        <CardContent className="p-0">
                            <div className="rounded-md overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/60">
                                            <TableHead className="w-8 sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]" />
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Basepack</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Code</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Location / Cluster</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Channels</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">MSTN</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Basepack Status</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">BG</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]">Network Planner</TableHead>
                                            <TableHead className="text-xs font-semibold sticky top-0 z-20 bg-muted/60 w-20 shadow-[0_1px_0_0_hsl(var(--border))]">CBUs</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {basepacksData.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={10} className="text-center text-muted-foreground py-16">No basepacks found — try adjusting your filters</TableCell>
                                            </TableRow>
                                        ) : basepacksData.map((bp: any) => {
                                            const isExpanded = expandedId === bp.id;
                                            const isEditing = editingId === bp.id;
                                            return (
                                                <Fragment key={bp.id}>
                                                    <TableRow
                                                        data-testid={`bp-row-${bp.id}`}
                                                        className={`cursor-pointer transition-colors ${isExpanded ? "bg-[#1f36c7]/5 border-l-2 border-l-[#1f36c7]" : "hover:bg-muted/40"}`}
                                                    // onClick={() => !isEditing && navigate(`/paid-bible/basepacks/${bp.id}`)}
                                                    >
                                                        <TableCell className="py-3 pl-4" onClick={e => { e.stopPropagation(); !isEditing && toggleExpand(bp.id); }}>
                                                            {isExpanded ? <ChevronDown className="h-4 w-4 text-[#1f36c7]" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                                        </TableCell>
                                                        <TableCell className="py-3">
                                                            <div>
                                                                <p className="text-sm font-medium">{bp.basepack_description}</p>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-sm font-mono font-medium py-3">{bp.basepack_code}</TableCell>
                                                        <TableCell className="text-xs text-muted-foreground py-3 max-w-40 truncate" title={bp.cluster}>{bp.cluster}</TableCell>
                                                        <TableCell className="py-3">
                                                            <div className="flex flex-wrap gap-1">
                                                                {bp.channel?.length > 0
                                                                    ? bp.channel.slice(0, 3).map(ch => <Badge key={ch} variant="outline" className="text-xs px-1.5 py-0">{ch}</Badge>)
                                                                    : <span className="text-xs text-muted-foreground">-</span>
                                                                }
                                                                {bp.channel?.length > 3 && <Badge variant="outline" className="text-xs px-1.5 py-0">+{bp.channel?.length - 3}</Badge>}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-3"><MstnBadge status={bp.mstn} /></TableCell>
                                                        <TableCell className="py-3" onClick={e => e.stopPropagation()}></TableCell>
                                                        <TableCell className="py-3">
                                                            <span className="text-xs font-medium text-muted-foreground">{bp.bg}</span>
                                                        </TableCell>
                                                        <TableCell className="py-3">
                                                            <div className="flex items-center gap-1.5">
                                                                <div className="w-6 h-6 rounded-full bg-[#1f36c7]/10 flex items-center justify-center flex-shrink-0">
                                                                    <User className="h-3 w-3 text-[#1f36c7]" />
                                                                </div>
                                                                <span className="text-xs">{bp.network_planner}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="py-3">
                                                            <span className="text-xs text-muted-foreground">{bp.cbus} CBU{bp.cbus !== 1 ? "s" : ""}</span>
                                                        </TableCell>
                                                    </TableRow>
                                                    {isExpanded && (
                                                        <TableRow key={`${bp.id}-exp`} data-testid={`bp-expanded-${bp.id}`}>
                                                            <TableCell colSpan={10} className="p-0 bg-muted/20">
                                                                <div className="px-10 py-5 border-l-4 border-l-[#1f36c7]/40">

                                                                    <div
                                                                        className="flex items-center gap-5 mb-4 px-3 py-2 rounded-md bg-muted/40 border border-border/50 w-fit text-xs"
                                                                    >
                                                                        <div className="flex items-center gap-1.5">
                                                                            <CalendarCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                                                            <span className="text-muted-foreground">Activation Date:</span>
                                                                            <span data-testid={`dates-activation-${bp.id}`} className="font-semibold text-emerald-700"></span>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center gap-1 mb-4" onClick={e => e.stopPropagation()}>
                                                                        <button
                                                                            onClick={() => setExpandedTab("materials")}
                                                                            data-testid={`tab-materials-${bp.id}`}
                                                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${expandedTab === "materials" ? "bg-[#1f36c7]/10 text-[#1f36c7]" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"}`}
                                                                        >
                                                                            <BookOpen className="h-3.5 w-3.5" /> Materials
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setExpandedTab("history")}
                                                                            data-testid={`tab-history-${bp.id}`}
                                                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${expandedTab === "history" ? "bg-[#1f36c7]/10 text-[#1f36c7]" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"}`}
                                                                        >
                                                                            <History className="h-3.5 w-3.5" /> History
                                                                        </button>
                                                                        <span className="ml-2 text-xs text-muted-foreground">— {bp.basepack_description}</span>
                                                                    </div>
                                                                    {expandedTab === "history" && (
                                                                        <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                                                                            <History className="h-8 w-8 text-muted-foreground/30" />
                                                                            <p className="text-sm text-muted-foreground font-medium">No history yet</p>
                                                                            <p className="text-xs text-muted-foreground/70">Service requests raised for this basepack will appear here.</p>
                                                                        </div>
                                                                    )}
                                                                    {expandedTab === "materials" && (
                                                                        <div className="rounded-lg border overflow-hidden bg-white shadow-sm">
                                                                            <Table>
                                                                                <TableHeader>
                                                                                    <TableRow className="bg-muted/50">
                                                                                        <TableHead className="w-8 sticky top-0 z-20 bg-muted/60 shadow-[0_1px_0_0_hsl(var(--border))]" />
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4">CBU Code</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4">Description</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[160px]">NW Status</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[100px]">Mat. Status</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4">Type of Network</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">MSTN %</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 whitespace-nowrap">Predecessor CBU DOH</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 min-w-[90px]">Price Active</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4">Price End</TableHead>
                                                                                        <TableHead className="text-xs font-semibold py-3 px-4 w-16"></TableHead>
                                                                                    </TableRow>
                                                                                </TableHeader>
                                                                                <TableBody>
                                                                                    {bp.cbu_data.map((m, idx) => {
                                                                                        const isExpanded = subExpandedId === m.id;
                                                                                        return (
                                                                                            <Fragment key={m.id}>
                                                                                                <TableRow key={m.id} data-testid={`mat-row-${m.id}-${idx}`} className="cursor-pointer hover:bg-muted/30">
                                                                                                    <TableCell className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap" onClick={() => setSubExpandedId(p => p !== m.id ? m.id : null)}>
                                                                                                        {isExpanded ? <ChevronDown className="h-4 w-4 text-[#1f36c7]" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                                                                                    </TableCell>
                                                                                                    <TableCell className="text-sm font-mono font-semibold text-blue-600 py-3 px-4 whitespace-nowrap">{m.cbu_code}</TableCell>
                                                                                                    <TableCell className="text-sm py-3 px-4 max-w-56 truncate" title={m.description}>{m.description}</TableCell>
                                                                                                    <TableCell className="py-3 px-4"><NwStatusBadge status={m.network_status} /></TableCell>
                                                                                                    <TableCell className="py-3 px-4"><MatStatusBadge status={m.mat_status} /></TableCell>
                                                                                                    <TableCell className="text-sm py-3 px-4 text-muted-foreground whitespace-nowrap">{m.type_of_network}</TableCell>
                                                                                                    <TableCell className="py-3 px-4 whitespace-nowrap">
                                                                                                        {m.mstn_percentage != null ? (
                                                                                                            <span className={`text-sm font-semibold ${m.mstn_percentage >= 80 ? "text-emerald-600" : "text-red-500"}`}>
                                                                                                                {m.mstn_percentage}%
                                                                                                            </span>
                                                                                                        ) : (
                                                                                                            <span className="text-sm text-muted-foreground">—</span>
                                                                                                        )}
                                                                                                    </TableCell>
                                                                                                    <TableCell className="py-3 px-4 whitespace-nowrap text-center">
                                                                                                        {m.predecessor_cbu_doh != null ? (
                                                                                                            <span className="inline-flex items-center justify-center gap-1.5">
                                                                                                                <span className="text-sm text-muted-foreground">{m.predecessor_cbu_doh}</span>
                                                                                                                {/* {m.slobRisk && (
                                                                                                            <span title="SLOB Risk" aria-label="SLOB Risk" data-testid={`icon-slob-risk-${m.id}`}>
                                                                                                                <AlertTriangle className="h-3.5 w-3.5 text-amber-500 cursor-help" />
                                                                                                            </span>
                                                                                                            )} */}
                                                                                                            </span>
                                                                                                        ) : <span className="text-sm text-muted-foreground">-</span>}
                                                                                                    </TableCell>
                                                                                                    <TableCell className="py-3 px-4">
                                                                                                        <span className={`text-sm font-semibold ${m.price_active === "Yes" ? "text-emerald-600" : "text-red-500"}`}>{m.price_active}</span>
                                                                                                    </TableCell>
                                                                                                    <TableCell className={`text-sm font-medium py-3 px-4 whitespace-nowrap ${m.price_end === "-" ? "text-muted-foreground" : "text-slate-700"}`}>
                                                                                                        {m.price_end}
                                                                                                    </TableCell>
                                                                                                    <TableCell className="py-3 px-4">
                                                                                                        <Button size="sm" variant="ghost" className="h-7 text-xs text-[#1f36c7] hover:text-[#1f36c7] hover:bg-[#1f36c7]/10 px-2" data-testid={`btn-view-cbu-${m.id}`}>
                                                                                                            <Eye className="h-3.5 w-3.5" />
                                                                                                        </Button>
                                                                                                    </TableCell>
                                                                                                </TableRow>
                                                                                                {isExpanded && <p >No data yet</p>}

                                                                                            </Fragment>
                                                                                        )
                                                                                    })}
                                                                                </TableBody>

                                                                            </Table>
                                                                        </div>
                                                                    )}

                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </Fragment>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>

                    </Card>
                </div>


            </div>
        </main>
    )
}

export default Overview;