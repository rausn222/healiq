import React, { useState } from "react";
import { useReferenceData } from "@/controllers/useReferenceData";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Database,
    Radio,
    MapPin,
    Warehouse,
    GitBranch,
    Cog,
} from "lucide-react";
import { ChannelsTab } from "./ChannelsTab";
import { ClustersTab } from "./ClustersTab";
import { DepotsTab } from "./DepotsTab";
import { ChangeTypesTab } from "./ChangeTypesTab";
import { MOCTab } from "./MOCTab";
import { RegionsTab } from "./RegionsTab";
import { AuditLogTab } from "./AuditLogTab";
import { SummaryCard } from "./SummaryCard";
import { regionData } from "@/constants/region-tab";


export default function ReferenceDataPage() {
    return <ReferenceDataContent />;
}

function TableSkeleton() {
    return (
        <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
            ))}
        </div>
    );
}

export function ReferenceDataContent() {
    const {
        channels,
        clusters,
        depots,
        networkChangeTypes,
        auditLogs,
        isLoading,
    } = useReferenceData();

    const [activeTab, setActiveTab] = useState("channels");

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
                        <Database className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Reference Data</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            Master data for Channels, Clusters &amp; Depots — fetched via Saga orchestration
                        </p>
                    </div>
                </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <SummaryCard
                    icon={<Radio className="h-5 w-5 text-[#1f36c7]" />}
                    title="Channels"
                    count={channels.length}
                    loading={isLoading}
                />
                <SummaryCard
                    icon={<img src="/location.png" alt="location" className="h-7 w-7 text-[#6366f1]" />}
                    title="Clusters"
                    count={clusters.length}
                    loading={isLoading}
                />
                <SummaryCard
                    icon={<Warehouse className="h-5 w-5 text-[#00b0d7]" />}
                    title="Depots"
                    count={depots.length}
                    loading={isLoading}
                />
                <SummaryCard
                    icon={<GitBranch className="h-5 w-5 text-[#6366f1]" />}
                    title="Change Types"
                    count={networkChangeTypes.length}
                    loading={isLoading}
                />
                <SummaryCard
                    icon={<MapPin className="h-5 w-5 text-[#0d8ecf]" />}
                    title="Regions"
                    count={regionData.length}
                    loading={isLoading}
                />
            </div>

            {/* Tabs */}
            <Card>
                <CardContent className="p-0">
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <div className="border-b px-5 pt-4 pb-4">
                            <div className="overflow-x-auto">
                                <TabsList className="inline-flex whitespace-nowrap">
                                    <TabsTrigger value="channels" className="text-xs sm:text-sm">
                                        <Radio className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Channels</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="clusters" className="text-xs sm:text-sm">
                                        <img src="/location.png" alt="location" className="h-6 w-6 mr-1" /> <span className="hidden sm:inline">Clusters</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="depots" className="text-xs sm:text-sm">
                                        <Warehouse className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Depots</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="networkChangeTypes" className="text-xs sm:text-sm">
                                        <GitBranch className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Change Types</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="regions" className="text-xs sm:text-sm">
                                        <MapPin className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Regions</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="mocData" className="text-xs sm:text-sm">
                                        <Cog className="h-4 w-4 mr-1" /> <span className="hidden lg:inline">Monthly Operating Cycle</span><span className="lg:hidden">MOC</span>
                                    </TabsTrigger>
                                    <TabsTrigger value="auditLog" className="text-xs sm:text-sm">
                                        <Radio className="h-4 w-4 mr-1" /> <span className="hidden sm:inline">Audit Log</span><span className="sm:hidden">Audit</span>
                                    </TabsTrigger>
                                </TabsList>
                            </div>
                        </div>

                        <TabsContent value="channels" className="p-5 mt-0">
                            {isLoading ? <TableSkeleton /> : <ChannelsTab channels={channels} />}
                        </TabsContent>
                        <TabsContent value="clusters" className="p-5 mt-0">
                            {isLoading ? <TableSkeleton /> : <ClustersTab clusters={clusters} depots={depots} />}
                        </TabsContent>
                        <TabsContent value="depots" className="p-5 mt-0">
                            {isLoading ? <TableSkeleton /> : <DepotsTab depots={depots} />}
                        </TabsContent>
                        <TabsContent value="networkChangeTypes" className="p-5 mt-0">
                            {isLoading ? <TableSkeleton /> : <ChangeTypesTab changeTypes={networkChangeTypes} />}
                        </TabsContent>
                        <TabsContent value="mocData" className="p-5 mt-0">
                            <MOCTab />
                        </TabsContent>
                        <TabsContent value="regions" className="p-5 mt-0">
                            <RegionsTab />
                        </TabsContent>
                        <TabsContent value="auditLog" className="p-5 mt-0">
                            {isLoading ? <TableSkeleton /> : <AuditLogTab auditLogs={auditLogs} />}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
