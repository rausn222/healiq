import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, IndianRupee, IndianRupeeIcon, InfoIcon } from "lucide-react";
import { PricingData } from "@/components/PricingData";
import { PREV_TAB_LINK_LABEL } from "@/lib/constants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableHeader } from "@/components/ui/table";
import { TableBody } from "@mui/material";
import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { clusterColTitle, PriceTabs, pricingSummaryDescription, pricingSummaryHeader, regionColTitle, tabList } from "@/constants/pricing";
interface PricingTabProps {
    pricingData: any;
    prevTabBasic: boolean;
    setPrevTabBasic: (prevTabBasic: boolean) => void
    setActiveTab: (tab: string) => void;
    priceTabs: PriceTabs;
    setPriceTabs: (tab: PriceTabs) => void;
    topChannels?: Array<{ code: string; name?: string }>;
    mtSubChannels?: Array<{ code: string; name?: string }>;
}

export const PricingTab: React.FC<PricingTabProps> = ({ pricingData, prevTabBasic, setPrevTabBasic, setActiveTab, priceTabs, setPriceTabs, topChannels = [], mtSubChannels = [] }) => {
    const { pricingSummary } = useNetworkEntryForm();

    const orderedChannels = useMemo(() => {
        const summaryChannels = pricingSummary?.data?.channels ?? [];
        const topChannelCodes = topChannels.map((channel) => channel.code).filter(Boolean);
        const mtChannelCodes = mtSubChannels.map((channel) => channel.code).filter(Boolean);
        const presentChannels = new Set(summaryChannels.filter(Boolean));

        return [
            ...topChannelCodes.filter((code) => presentChannels.has(code)),
            ...mtChannelCodes.filter((code) => presentChannels.has(code)),
            ...summaryChannels.filter((code: string) => !topChannelCodes.includes(code) && !mtChannelCodes.includes(code)),
        ];
    }, [pricingSummary?.data?.channels, topChannels, mtSubChannels]);

    useEffect(() => {
        return () => setPrevTabBasic(false);
    }, []);

    return (
        <Tabs value={priceTabs} onValueChange={(value: string) => setPriceTabs(value as PriceTabs)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="price-lots" className="text-xs">
                    <IndianRupeeIcon className="h-3.5 w-3.5 mr-1.5" />
                    {tabList?.pricingLot}
                </TabsTrigger>
                <TabsTrigger value="price-summary" className="text-xs">
                    <InfoIcon className="h-3.5 w-3.5 mr-1.5" />
                    {tabList?.pricingSumamry}
                </TabsTrigger>
            </TabsList>

            <TabsContent value="price-lots" className="mt-0">
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <IndianRupee className="h-4 w-4 text-[#00b0d7]" />
                                <p className="text-sm font-semibold">Price Lots</p>
                                {pricingData?.data?.price_lots?.length > 0 && <Badge variant="secondary" className="text-[10px] px-2">
                                    {pricingData.data.price_lots.length}
                                </Badge>}
                            </div>
                            <div>
                                {prevTabBasic && <button
                                    type="button"
                                    className="flex items-center gap-2 mb-1 cursor-pointer text-xs text-blue-700 bg-transparent p-0"
                                    onClick={() => { setPrevTabBasic(false); setActiveTab("basic") }}
                                > <ArrowLeft size={14} /> {PREV_TAB_LINK_LABEL}</button>}
                                {pricingData?.data?.price_lots?.length > 0 && <p className="text-[10px] text-muted-foreground">
                                    Click a row to see applicability details
                                </p>}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {pricingData.data.price_lots.length > 0 ? (
                            <PricingData data={pricingData} />
                        ) : (
                            <main className="flex items-center justify-center h-[calc(100vh-120px)]">
                                <h1 className="text-2xl font-semibold text-muted-foreground">
                                    Pricing data not available for this CBU
                                </h1>
                            </main>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="price-summary">
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-col items-start gap-1">
                                <div className="flex flex-row gap-2">
                                    <IndianRupee className="h-4 w-4 text-[#00b0d7]" />
                                    <p className="text-sm font-semibold">{pricingSummaryHeader}</p>
                                </div>
                                <p className="text-[10px] text-muted-foreground">{pricingSummaryDescription}</p>
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-4 text-[11px] text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-400 text-xl italic">-</span>
                                    <span>: Channel Not Selected</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-400 italic">NA</span>
                                    <span>: Price Not Available</span>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="w-full overflow-x-auto">
                            <Table className="w-full text-sm min-w-[700px]">
                                <TableHeader>
                                    <tr className="text-xs text-muted-foreground border-b border-gray-200">
                                        <th className="text-left py-3 font-medium">{regionColTitle}</th>
                                        <th className="text-left py-3 font-medium max-w-[180px]">{clusterColTitle}</th>
                                        {orderedChannels.map((channel: string) => {
                                            const isMtChannel = mtSubChannels.some((subChannel) => subChannel.code === channel);
                                            return (
                                                <th key={channel} className={`py-3 font-medium ml-0.5 text-center ${isMtChannel ? "bg-[#e6f7fb] text-[#00b0d7]" : ""}`}>
                                                    {isMtChannel ? (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <span className="text-[10px] uppercase font-semibold">MT</span>
                                                            <span>{channel}</span>
                                                        </div>
                                                    ) : (
                                                        channel
                                                    )}
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </TableHeader>
                                <TableBody>
                                    {pricingSummary?.data?.region_pricing?.map((region: any) => (
                                        <tr key={region.region_code} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="py-3 font-semibold uppercase tracking-wide text-gray-800">
                                                {region.region_name}
                                            </td>
                                            <td className="py-3 text-xs text-muted-foreground max-w-[180px] break-words leading-5">
                                                {region.cluster_name || "-"}
                                            </td>
                                            {orderedChannels.map((channel: string) => {
                                                const value = region.pricing?.[channel];
                                                const isDisplayValue = value !== null && value !== undefined;

                                                return (
                                                    <td key={channel} className={`py-3 ml-0.5 text-center ${mtSubChannels.some((subChannel) => subChannel.code === channel) ? "bg-[#f7fdff]" : ""}`}>
                                                        {isDisplayValue ? (
                                                            <span data-testid="price-value" className="text-blue-600 font-semibold cursor-pointer hover:underline m-1">
                                                                {value}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 italic text-xl">
                                                                -
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
};
