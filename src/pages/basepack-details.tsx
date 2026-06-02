import {useState, Fragment} from "react";
import { useParams, useLocation } from "wouter";
import {
    IBasepakDetails,
    ICbuRecord,
    ILinkedSr,
    IStatusHistoryEntry,
} from "@/shared/types/basepack-details";
import { 
    ChevronRight, ArrowLeft, User, CalendarCheck, CalendarX, Archive,
    Activity, Package, GitCommit, History
} from "lucide-react";
import clsx from "clsx";
import {basepackDetails, cbus, linkedSrs, history} from "@/mock-data/basepack-details";
import { useSrStore, CBU_SR_TYPES } from "@/lib/sr-store";

import { OverviewTab } from "./basepack-details-overview-tab";
import { CbusTab } from "./basepack-details-cbus-tab";
import { ServiceRequestsTab } from "./basepack-details-service-request-tab";
import { StatusHistoryTab } from "./basepack-details-status-history-tab";





// ─── Tab Nav ──────────────────────────────────────────────────────────────────

type TabId = "overview" | "cbus" | "service-requests" | "history";

const TABS: { id: TabId; label: string; icon: JSX.Element }[] = [
    { 
        id: "overview",
        label: "Overview",         
        icon: <Activity className="h-3.5 w-3.5" /> 
    },
    { 
        id: "cbus",              
        label: "CBUs",             
        icon: <Package className="h-3.5 w-3.5" /> 
    },
    { 
        id: "service-requests",  
        label: "Service Requests", 
        icon: <GitCommit className="h-3.5 w-3.5" /> 
    },
    { 
        id: "history",           
        label: "Status History",   
        icon: <History className="h-3.5 w-3.5" /> 
    },
];


const BasepackDetails = () => {
    const { bpCode } = useParams<{ bpCode: string }>();
    const [, navigate] = useLocation();
    const [activeTab, setActiveTab] = useState<TabId>("overview");
    const { requests: allSrRequests } = useSrStore();

    const fmtDate = (val?: string) => val ? val.split(",")[0] : "—";
    const profile: IBasepakDetails = basepackDetails; // In real scenario, fetch details using bpCode
    const cbusData: ICbuRecord[] = cbus; // In real scenario, fetch CBUs using bpCode
    const linkedSrsData: ILinkedSr[] = linkedSrs; // In real scenario, fetch linked service requests using bpCode
    const historyData: IStatusHistoryEntry[] = history; // In real scenario, fetch status history using bpCode


    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-5">
                <button onClick={() => navigate("/overview")} className="hover:text-foreground transition-colors">
                    Paid Bible
                </button>
                <ChevronRight className="h-3 w-3" />
                <span className="text-slate-500 font-mono">{profile.basepackCode}</span>
            </div>

            {/* ── Profile Hero Card ── */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-6 py-5 mb-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">

                    <div className="flex items-start gap-3 min-w-0">
                        <button 
                            className="mt-0.5 flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center text-slate-500" 
                            data-testid="button-back-to-paid-bible"
                            onClick={() => navigate("/overview")}
                            aria-label="Back to Paid Bible"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                                <h1 className="text-xl font-bold text-slate-900 leading-tight" data-testid="bp-detail-name">Lakme 9to5 Weightless Mousse Foundation 25ml</h1>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-slate-100 text-slate-600 border-slate-200">Draft</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200 font-medium">Override Active</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                                <span className="font-mono font-bold text-slate-600 text-xs" data-testid="bp-detail-code">{profile.basepackCode}</span>
                                {profile.brand && (
                                    <Fragment>
                                        <span className="text-slate-300">·</span>
                                        <span>{profile.brand}</span>
                                    </Fragment>
                                )}
                                {profile.bg && (
                                    <Fragment>
                                        <span className="text-slate-300">·</span>
                                        <span>{profile.bg}</span>
                                    </Fragment>
                                )}
                                {profile.networkPlanner && (
                                    <Fragment>
                                        <span className="text-slate-300">·</span>
                                        <User className="h-3 w-3 text-slate-400" />
                                        <span>{profile.networkPlanner}</span>
                                    </Fragment>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-5 flex-shrink-0 text-xs">
                       <div className="flex items-center gap-1.5">
                            <CalendarCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            <span className="text-muted-foreground">Activation</span>
                            <span className={clsx("font-semibold", profile.activationDate ? "text-emerald-700" : "text-muted-foreground")}>
                                {fmtDate(profile.activationDate)}
                            </span>
                        </div>
                        <div className="w-px h-4 bg-slate-200"/>
                        <div className="flex items-center gap-1.5">
                            <CalendarX className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span className="text-muted-foreground">Inactive</span>
                            <span className={clsx("font-semibold", profile.inactiveDate ? "text-amber-700" : "text-muted-foreground")}>
                                {fmtDate(profile.inactiveDate)}
                            </span>
                        </div>  
                        <div className="w-px h-4 bg-slate-200" />
                        <div className="flex items-center gap-1.5">
                            <Archive className="h-3.5 w-3.5 text-red-400 shrink-0" />
                            <span className="text-muted-foreground">Delist</span>
                            <span className={clsx("font-semibold", profile.delistDate ? "text-red-700" : "text-muted-foreground")}>
                                {fmtDate(profile.delistDate)}
                            </span>
                        </div>
                    </div>

                </div>
            </div>
            {/* ── Tab Nav ── */}
            <div className="flex gap-0.5 border-b border-slate-200 mb-5">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        data-testid={`tab-${tab.id}`}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                            activeTab === tab.id
                            ? "border-[#1f36c7] text-[#1f36c7]"
                            : "border-transparent text-muted-foreground hover:text-slate-700 hover:border-slate-300"
                        }`}
                    >
                        {tab.icon}
                        {tab.label}
                        {tab.id === "cbus" && cbusData?.length > 0 && (
                            <span 
                                className={clsx("ml-0.5 text-xs px-1.5 py-0.5 rounded-full font-medium", {
                                    "bg-blue-100 text-[#1f36c7]": activeTab === tab.id,
                                    "bg-slate-100 text-slate-500": activeTab !== tab.id
                                })}
                            >
                                {cbusData.length}
                            </span>
                        )}
                        {tab.id === "service-requests" && (linkedSrsData?.length ?? 0) > 0 && (
                            <span className={clsx("ml-0.5 text-xs px-1.5 py-0.5 rounded-full font-medium", {
                                "bg-blue-100 text-[#1f36c7]": activeTab === tab.id,
                                "bg-slate-100 text-slate-500": activeTab !== tab.id
                            })}>
                                {linkedSrsData.length}
                            </span>
                        )}
                        {tab.id === "history" && historyData.length > 0 && (
                            <span className={clsx("ml-0.5 text-xs px-1.5 py-0.5 rounded-full font-medium", {
                                "bg-blue-100 text-[#1f36c7]": activeTab === tab.id,
                                "bg-slate-100 text-slate-500": activeTab !== tab.id
                            })}>
                                {historyData.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>
            {activeTab === "overview" && (
                <OverviewTab 
                    profile={{...profile, cbus: cbusData, linkedSrs: linkedSrsData}} 
                    pendingSrs={allSrRequests.filter(r => (CBU_SR_TYPES as readonly string[]).includes(r.srType) && r.overallStatus === "pending" && r.basepackCode === bpCode)} 
                />
            )}
            {activeTab === "cbus" && <CbusTab cbus={cbusData} />}
            {activeTab === "service-requests" && <ServiceRequestsTab linkedSrs={linkedSrsData} />}
            {activeTab === "history" && <StatusHistoryTab statusHistory={historyData} />}

        </div>
    );
};

export default BasepackDetails;



