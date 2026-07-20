import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import useServiceRequestDetail from "@/controllers/useServiceRequestDetail";
import { typeBadgeClasses } from "@/constants/service-requests";
import { TServiceRequestTypeName } from "@/../shared/types/service-requests";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, FileEdit, LayoutDashboard, GitBranch, ListChecks } from "lucide-react";
import { SrStatusBadge } from "@/components/Badges";
import OverviewTab from "./overview-tab";
import ApprovalChainTab from "./approval-chain-tab";
import clsx from "clsx";


const DetailSkeleton = () => {
    return (
        <div className="max-w-[1100px] mx-auto px-6 py-6 space-y-6">
            <div className="flex items-start gap-4">
                <Skeleton className="w-9 h-9 rounded-md flex-shrink-0" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-6 w-80" />
                </div>
            </div>
            <Skeleton className="h-10 rounded-xl" />
            <div className="grid grid-cols-2 gap-5">
                <Skeleton className="h-52 rounded-xl" />
                <Skeleton className="h-52 rounded-xl" />
            </div>
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
        </div>
    );
}



const ServiceRequestDetailPage = () => {
    const { srNumber } = useParams<{ srNumber: string }>();
    const [, navigate] = useLocation();
    const [activeTab, setActiveTab] = useState("overview");

    const { 
        srDetail, isLoading, isError,
        srApproval, confirmApproveCancleHandler
    } = useServiceRequestDetail(srNumber ?? "");

    const pendingApprovals = (srApproval ?? []).filter((sra) => sra.approval_status === "Pending").length; 
    const approvedApprovals = (srApproval ?? []).filter((sra) => sra.approval_status === "Approved").length;


    if(isLoading){
        return <DetailSkeleton />
    }

    if (isError || !srDetail) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <ListChecks className="h-12 w-12 text-muted-foreground/30" />
                <p className="text-muted-foreground">Service request not found.</p>
                <Button variant="outline" onClick={() => navigate("/service-requests")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Service Requests
                </Button>
            </div>
        );
    }

    return(
        <div className="max-w-[1100px] mx-auto px-6 py-6">
            <div className="flex items-start gap-4 mb-6">
                <Button
                    variant="ghost" size="icon"
                    className="mt-0.5 flex-shrink-0"
                    onClick={() => navigate(`/service-requests`)}
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-mono font-semibold text-slate-400">{srDetail?.sr_number ?? ""}</span>
                        {srDetail?.request_type && (
                            <span
                                className={clsx(
                                    "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border",
                                    typeBadgeClasses[srDetail?.request_type as TServiceRequestTypeName]
                                )}
                            >
                                <FileEdit className="h-3 w-3" />
                                {srDetail.request_type}
                            </span>
                        )}
                    </div>
                    <h1 className="text-xl font-bold">
                        {srDetail?.basepack_name || srDetail?.basepack_code || "—"}
                        {srDetail?.cbu_code && (
                            <span className="ml-2 text-sm font-mono text-muted-foreground font-normal">{srDetail.cbu_code}</span>
                        )}
                    </h1>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="flex items-center justify-between mb-6">
                    <TabsList className="justify-start bg-muted/50 p-1">
                        <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
                            <LayoutDashboard className="h-4 w-4" /> Overview
                        </TabsTrigger>
                        <TabsTrigger value="approval" className="gap-2" data-testid="tab-approval">
                            <GitBranch className="h-4 w-4" /> Approval Chain
                            {pendingApprovals > 0 && (
                                <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                                    {pendingApprovals}
                                </span>
                            )}
                        </TabsTrigger>
                    </TabsList>
                    {srDetail?.sr_status && (
                        <SrStatusBadge status={srDetail.sr_status}/>
                    )}
                </div>
                {/*-------------- overview tab ------------*/}
                <TabsContent value="overview">
                    <OverviewTab 
                        srDetail={srDetail ?? null}
                        approvedApprovals={approvedApprovals}
                    />
                </TabsContent>
                {/*-------------- approval tab ------------*/}
                <TabsContent value="approval">
                    <ApprovalChainTab 
                        srApproval={srApproval ?? []}
                        isPending={confirmApproveCancleHandler.isPending}
                        onApprovalAction={confirmApproveCancleHandler.mutate}
                    />
                </TabsContent>
            </Tabs>

        </div>
    )
}

export default ServiceRequestDetailPage;