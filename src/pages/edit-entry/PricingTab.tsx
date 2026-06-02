import React, { useEffect } from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, IndianRupee } from "lucide-react";
import { PricingData } from "@/components/PricingData";
import { PREV_TAB_LINK_LABEL } from "@/lib/constants";

interface PricingTabProps {
    pricingData: any;
    prevTabBasic: boolean;
    setPrevTabBasic: (prevTabBasic: boolean) => void
    setActiveTab: (tab: string) => void;
}

export const PricingTab: React.FC<PricingTabProps> = ({ pricingData, prevTabBasic, setPrevTabBasic, setActiveTab }) => {
    useEffect(() => {
        return () => setPrevTabBasic(false);
    }, [])
    return (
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
    );
};
