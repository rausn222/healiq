import {FC} from "react";
import {IChannelAmendmentProps} from "@/../shared/types/amendment-request";
import {CHANNEL_AMENDMENT_INDICATOR} from "@/constants/amendment-request";
import {MapPin, Plus, X} from "lucide-react";
import clsx from "clsx";
import { Checkbox } from "@/components/ui/checkbox";


const ChannelAmendmentEdit: FC<IChannelAmendmentProps> = ({
    channelHeaderDom, channelBodyDom, 
    addedChannelCount, removedChannelCount,
    onCheckedChangeHandler, onClickChangeHandler
}) => {

    return (
        <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
            <div className="space-y-3">

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground py-2 border-b">
                    {(CHANNEL_AMENDMENT_INDICATOR ?? []).map(({label, style, icon:Icon})=>(
                        <span className="flex items-center gap-1.5" key={label}>
                            <span className={`w-3.5 h-3.5 rounded border-2 ${style} inline-flex items-center justify-center shrink-0`}>
                                {Icon && <Icon className="h-2 w-2 text-white"/>}
                            </span>
                            {label}
                        </span>
                    ))}
                </div>

                <div className="overflow-auto max-h-80 rounded-md border">
                    <table className="min-w-max w-full text-xs border-separate border-spacing-0">
                        <thead className="sticky top-0 z-30">
                            <tr key="topHeaders">
                                {(channelHeaderDom?.topHeaders ?? []).map((topheader: any, headerIndex: number) => {
                                    const isFirstCol = topheader?.key === "cluster";
                                    const isLastCol = headerIndex === (channelHeaderDom?.topHeaders ?? []).length - 1;

                                    return (
                                        <th
                                            key={topheader?.key}
                                            colSpan={topheader?.colSpan}
                                            rowSpan={topheader?.rowSpan}
                                            className={clsx(
                                                "whitespace-nowrap",
                                                isFirstCol && "sticky left-0 z-40 bg-white shadow-[2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                                                isLastCol && "sticky right-0 z-40 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                                                topheader?.key === "MT" && "text-center py-3 px-3 font-semibold text-[#00b0d7] bg-[#e6f7fb] border-b-2 border-[#00b0d7]/40",
                                                topheader?.key === "cluster" && "text-left py-3 pl-4 pr-3 text-muted-foreground font-medium w-36 min-w-36 bg-white border-b border-border/60",
                                                topheader?.key !== "cluster" && topheader?.key !== "MT" && "text-center py-3 px-3 bg-white border-b border-border/60 cursor-pointer select-none"
                                            )}
                                        >
                                            {topheader?.key === "MT" && "MT"}
                                            {topheader?.key === "cluster" && "Cluster"}
                                            {topheader?.key !== "cluster" && topheader?.key !== "MT" && (
                                                <button 
                                                    className={clsx(
                                                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-all select-none",
                                                        !topheader.isAllChecked && !topheader.isPartialCheck && "bg-white border-border text-muted-foreground hover:border-[#00b0d7]/40",
                                                        !topheader.isAllChecked && topheader.isPartialCheck && "bg-[#00b0d7]/10 border-[#00b0d7]/30 text-[#00b0d7]",
                                                        topheader.isAllChecked && topheader.isPartialCheck && "bg-[#00b0d7] border-[#00b0d7] text-white"
                                                    )}
                                                    onClick= {()=>onClickChangeHandler(!topheader.isAllChecked, topheader?.key ?? "")}
                                                >
                                                    {topheader?.title ?? null}
                                                </button>
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>

                            <tr key="subHeaders">
                                {(channelHeaderDom?.subHeaders ?? []).map((subHeader: any, subIndex: number) => {
                                    const isLastCol = subIndex === (channelHeaderDom?.subHeaders ?? []).length - 1;

                                    return (
                                        <th
                                            key={subHeader?.key}
                                            className={clsx(
                                                "whitespace-nowrap py-2 px-3 border-b border-border/50",
                                                subHeader?.parent === "MT" ? "bg-[#e6f7fb]" : "bg-white",
                                                isLastCol && "sticky right-0 z-40 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]"
                                            )}
                                        >
                                            {subHeader?.title && (
                                                <button 
                                                    className={clsx(
                                                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-all select-none",
                                                        !subHeader.isAllChecked && !subHeader.isPartialCheck && "bg-white border-border text-muted-foreground hover:border-[#00b0d7]/40",
                                                        !subHeader.isAllChecked && subHeader.isPartialCheck && "bg-[#00b0d7]/10 border-[#00b0d7]/30 text-[#00b0d7]",
                                                        subHeader.isAllChecked && subHeader.isPartialCheck && "bg-[#00b0d7] border-[#00b0d7] text-white"
                                                    )}
                                                    onClick= {()=>onClickChangeHandler(!subHeader.isAllChecked, subHeader?.key ?? "")}
                                                >
                                                    {subHeader?.title ?? null}
                                                </button>
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>

                        <tbody>
                            {(channelBodyDom ?? []).map((bodyDom: any, index: number) => {
                                return (
                                    <tr
                                        key={bodyDom.cluster}
                                        className={clsx(
                                            "border-b border-border/30 transition-colors hover:bg-muted/20",
                                            index % 2 !== 0 && "bg-muted/10"
                                        )}
                                    >
                                        <td
                                            className={clsx(
                                                "sticky left-0 z-20 py-3 pl-4 pr-3 bg-white w-36 min-w-36 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                                                index % 2 !== 0 && "bg-muted/10"
                                            )}
                                        >
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="h-3 w-3 text-[#0d8ecf] shrink-0" />
                                                <span className="text-[12px] font-medium text-[#00b0d7] leading-tight capitalize">
                                                    {bodyDom?.cluster ?? ""}
                                                </span>
                                            </div>
                                        </td>
                                        {(bodyDom?.channels ?? []).map((channel: any, channelIndex: number) => {
                                            const isLastCol = channelIndex === (bodyDom?.channels ?? []).length - 1;
                                            return (
                                                <td
                                                    key={channel.key}
                                                    className={clsx(
                                                        "text-center py-3 px-4 whitespace-nowrap",
                                                        channel?.isSubMT ? "bg-[#f0fafd]" : "bg-white",
                                                        isLastCol && "sticky right-0 z-20 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                                                    )}
                                                >
                                                    <div className="relative w-[18px] h-[18px] mx-auto">
                                                        <Checkbox
                                                            checked={channel?.isChecked}
                                                            className={clsx(
                                                                "peer w-[18px] h-[18px] rounded !border cursor-pointer transition-all select-none",
                                                                !channel?.isPreChecked && "[&_svg]:hidden",
                                                                !channel?.isPreChecked && "data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500",
                                                                (channel?.isPreChecked && channel?.isRemoved) && "data-[state=unchecked]:bg-red-500 data-[state=unchecked]:border-red-500"
                                                            )}
                                                            onCheckedChange={(checked)=> {
                                                                onCheckedChangeHandler(checked === true, channel?.key)
                                                            }}
                                                        />
                                                        {(!channel?.isPreChecked && channel?.isChecked) && (
                                                            <Plus 
                                                                className={clsx(
                                                                    "pointer-events-none absolute inset-0 m-auto h-2.5 w-2.5 text-white stroke-[3]",
                                                                    "hidden peer-data-[state=checked]:block"
                                                                )}
                                                            />
                                                        )}
                                                        {(channel?.isPreChecked && !channel?.isChecked) && (
                                                            <X 
                                                                className={clsx(
                                                                    "pointer-events-none absolute inset-0 m-auto h-2.5 w-2.5 text-white stroke-[3]",
                                                                    "block peer-data-[state=checked]:hidden"
                                                                )}
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {(addedChannelCount > 0 || removedChannelCount > 0) && (
                    <div className="flex gap-2">
                        {(addedChannelCount > 0) && (
                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700 flex-1">
                                <span className="font-semibold">+{addedChannelCount}</span> channel slot to add across clusters
                            </div>
                        )}
                        {(removedChannelCount > 0) && (
                            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 flex-1">
                                <span className="font-semibold">-{removedChannelCount}</span> channel slot to remove across clusters
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ChannelAmendmentEdit;