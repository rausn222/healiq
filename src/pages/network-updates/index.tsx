import { useState } from "react";
import useNetworkUpdates from "@/controllers/useNetworkUpdates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PaidBibleContextHeader from "@/components/PaidBibleContextHeader";
import {subTab, INewLaunches} from "@/../shared/types/network-updates";
import {
    newLaunches as NEW_LAUNCHES_TAB,
    relaunches as RELAUNCHES_TAB,
    subTabs
} from "@/constants/network-updates";
import {Clock, Download} from "lucide-react";

import RelaunchTable  from "./relaunch-table";
import NewLaunchTable from "./new-launch-table";

import clsx from "clsx";

const NetworkUpdates = () => {
    const [subTab, setSubTab] = useState<subTab>(RELAUNCHES_TAB);
    const [relaunchPage, setRelaunchPage] = useState<number>(1);
    const [newLaunchPage, setNewLaunchPage] = useState<number>(1);
    const pageSize = 10;

    const {
        relaunches, relaunchesTotal, relaunchLoading,
        newLaunches, newLaunchesTotal, newLaunchLoading
    } = useNetworkUpdates({
        relaunchPage: relaunchPage,
        newLaunchPage: newLaunchPage,
        pageSize: pageSize
    });

    const viewFTRHandler = (row: INewLaunches) => {
        console.log(row);
    }

    return (
        <div className="w-full">
            <main className="flex-1 overflow-y-auto">
                <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                    <PaidBibleContextHeader />
                    <div className="space-y-5"> 
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">Network Updates</h2>
                                <p className="text-xs text-muted-foreground">Auto-fetched from Listing Master · Restricted post 11th of every month</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="gap-1.5 text-xs">
                                    <Clock className="h-3 w-3" /> Last sync: 14-Oct, 09:30 AM
                                </Badge>
                                <Button size="sm" variant="outline" className="gap-1.5">
                                    <Download className="h-3.5 w-3.5" /> Export
                                </Button>
                            </div>
                        </div>
                        <div className="flex gap-1 border-b">
                            {subTabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    data-testid={tab.key}
                                    onClick={() => setSubTab(tab.key as subTab)}
                                    className={clsx(
                                        "px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px",
                                        subTab === tab.key ? "border-[#1f36c7] text-[#1f36c7]" : "border-transparent text-muted-foreground hover:text-foreground"
                                    )}

                                >
                                    {tab.title}
                                    <Badge className={tab.badge}>{tab.key === "relaunch" ? relaunchesTotal: newLaunchesTotal}</Badge>
                                </button>
                            ))}
                        </div>
                        <div className="space-y-3">
                            {subTab === RELAUNCHES_TAB && (
                                <RelaunchTable 
                                    tableData={relaunches}
                                    isLoading={relaunchLoading}
                                    page={relaunchPage}
                                    setPage={setRelaunchPage}
                                    pageSize={pageSize}
                                    total={relaunchesTotal}
                                />
                            )}
                            {subTab === NEW_LAUNCHES_TAB && (
                                <NewLaunchTable 
                                    tableData={newLaunches}
                                    isLoading={newLaunchLoading}
                                    viewFTRHandler={(row:INewLaunches)=>viewFTRHandler(row)}
                                    page={newLaunchPage}
                                    setPage={setNewLaunchPage}
                                    pageSize={pageSize}
                                    total={newLaunchesTotal}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default NetworkUpdates;