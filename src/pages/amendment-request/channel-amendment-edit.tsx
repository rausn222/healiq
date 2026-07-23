import { FC } from "react";
import { IChannelAmendmentProps } from "@/../shared/types/amendment-request";
import { CHANNEL_AMENDMENT_INDICATOR } from "@/constants/amendment-request";
import { MapPin, Plus, X } from "lucide-react";
import clsx from "clsx";
import { Checkbox } from "@/components/ui/checkbox";
import { BusinessJustificationEdit } from "./business-justification";

const ChannelAmendmentEdit: FC<IChannelAmendmentProps> = ({
  channelHeaderDom,
  channelBodyDom,
  addedChannelCount,
  removedChannelCount,
  onCheckedChangeHandler,
  onClickChangeHandler,
  effectiveDate,
  setEffectiveDate,
  businessJustification,
  setBusinessJustification,
}) => {
  return (
    <div className="max-h-[70vh] overflow-y-auto overscroll-contain pr-1 -mr-1">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-4 border-b py-1.5 text-xs text-muted-foreground">
          {(CHANNEL_AMENDMENT_INDICATOR ?? []).map(
            ({ label, style, icon: Icon }) => (
              <span className="flex items-center gap-1.5" key={label}>
                <span
                  className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border-2 ${style}`}
                >
                  {Icon && <Icon className="h-2 w-2 text-white" />}
                </span>
                {label}
              </span>
            )
          )}
        </div>

        <div className="max-h-[calc(70vh-350px)] min-h-[150px] overflow-auto overscroll-contain rounded-md border">
          <table className="w-full min-w-max border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-30">
              <tr key="topHeaders">
                {(channelHeaderDom?.topHeaders ?? []).map(
                  (topheader: any, headerIndex: number) => {
                    const isFirstCol = topheader?.key === "cluster";
                    const isLastCol =
                      headerIndex ===
                      (channelHeaderDom?.topHeaders ?? []).length - 1;

                    return (
                      <th
                        key={topheader?.key}
                        colSpan={topheader?.colSpan}
                        rowSpan={topheader?.rowSpan}
                        className={clsx(
                          "whitespace-nowrap",
                          isFirstCol &&
                            "sticky left-0 z-40 bg-white shadow-[2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                          isLastCol &&
                            "sticky right-0 z-40 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                          topheader?.key === "MT" &&
                            "border-b-2 border-[#00b0d7]/40 bg-[#e6f7fb] px-3 py-2.5 text-center font-semibold text-[#00b0d7]",
                          topheader?.key === "cluster" &&
                            "w-36 min-w-36 border-b border-border/60 bg-white py-2.5 pl-4 pr-3 text-left font-medium text-muted-foreground",
                          topheader?.key !== "cluster" &&
                            topheader?.key !== "MT" &&
                            "cursor-pointer select-none border-b border-border/60 bg-white px-3 py-2.5 text-center"
                        )}
                      >
                        {topheader?.key === "MT" && "MT"}
                        {topheader?.key === "cluster" && "Cluster"}

                        {topheader?.key !== "cluster" &&
                          topheader?.key !== "MT" && (
                            <button
                              type="button"
                              className={clsx(
                                "inline-flex select-none items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all",
                                !topheader.isAllChecked &&
                                  !topheader.isPartialCheck &&
                                  "border-border bg-white text-muted-foreground hover:border-[#00b0d7]/40",
                                !topheader.isAllChecked &&
                                  topheader.isPartialCheck &&
                                  "border-[#00b0d7]/30 bg-[#00b0d7]/10 text-[#00b0d7]",
                                topheader.isAllChecked &&
                                  topheader.isPartialCheck &&
                                  "border-[#00b0d7] bg-[#00b0d7] text-white"
                              )}
                              onClick={() =>
                                onClickChangeHandler(
                                  !topheader.isAllChecked,
                                  topheader?.key ?? ""
                                )
                              }
                            >
                              {topheader?.title ?? null}
                            </button>
                          )}
                      </th>
                    );
                  }
                )}
              </tr>

              <tr key="subHeaders">
                {(channelHeaderDom?.subHeaders ?? []).map(
                  (subHeader: any, subIndex: number) => {
                    const isLastCol =
                      subIndex ===
                      (channelHeaderDom?.subHeaders ?? []).length - 1;

                    return (
                      <th
                        key={subHeader?.key}
                        className={clsx(
                          "whitespace-nowrap border-b border-border/50 px-3 py-1.5",
                          subHeader?.parent === "MT"
                            ? "bg-[#e6f7fb]"
                            : "bg-white",
                          isLastCol &&
                            "sticky right-0 z-40 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]"
                        )}
                      >
                        {subHeader?.title && (
                          <button
                            type="button"
                            className={clsx(
                              "inline-flex select-none items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all",
                              !subHeader.isAllChecked &&
                                !subHeader.isPartialCheck &&
                                "border-border bg-white text-muted-foreground hover:border-[#00b0d7]/40",
                              !subHeader.isAllChecked &&
                                subHeader.isPartialCheck &&
                                "border-[#00b0d7]/30 bg-[#00b0d7]/10 text-[#00b0d7]",
                              subHeader.isAllChecked &&
                                subHeader.isPartialCheck &&
                                "border-[#00b0d7] bg-[#00b0d7] text-white"
                            )}
                            onClick={() =>
                              onClickChangeHandler(
                                !subHeader.isAllChecked,
                                subHeader?.key ?? ""
                              )
                            }
                          >
                            {subHeader?.title ?? null}
                          </button>
                        )}
                      </th>
                    );
                  }
                )}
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
                        "sticky left-0 z-20 w-36 min-w-36 bg-white py-2.5 pl-4 pr-3 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.25)]",
                        index % 2 !== 0 && "bg-muted/10"
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 shrink-0 text-[#0d8ecf]" />
                        <span className="text-[12px] font-medium capitalize leading-tight text-[#00b0d7]">
                          {bodyDom?.cluster ?? ""}
                        </span>
                      </div>
                    </td>

                    {(bodyDom?.channels ?? []).map(
                      (channel: any, channelIndex: number) => {
                        const isLastCol =
                          channelIndex ===
                          (bodyDom?.channels ?? []).length - 1;

                        const channelType = channel?.key?.split("::")[1] ?? "";
                        const isMTAll = channelType === "mtAll";
                        const isAll = channelType === "All";

                        return (
                          <td
                            key={channel.key}
                            className={clsx(
                              "whitespace-nowrap px-4 py-2.5 text-center",
                              channel?.isSubMT ? "bg-[#f0fafd]" : "bg-white",
                              isLastCol &&
                                "sticky right-0 z-20 bg-white shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.25)]"
                            )}
                          >
                            <div className="relative mx-auto h-[18px] w-[18px]">
                              <Checkbox
                                checked={channel?.isChecked}
                                className={clsx(
                                  "peer h-[18px] w-[18px] cursor-pointer select-none rounded !border transition-all",
                                  !channel?.isPreChecked &&
                                    !isMTAll &&
                                    !isAll &&
                                    "[&_svg]:hidden",
                                  !channel?.isPreChecked &&
                                    !isMTAll &&
                                    !isAll &&
                                    "data-[state=checked]:border-emerald-500 data-[state=checked]:bg-emerald-500",
                                  channel?.isPreChecked &&
                                    channel?.isRemoved &&
                                    "data-[state=unchecked]:border-red-500 data-[state=unchecked]:bg-red-500"
                                )}
                                onCheckedChange={(checked) => {
                                  onCheckedChangeHandler(
                                    checked === true,
                                    channel?.key
                                  );
                                }}
                              />

                              {!channel?.isPreChecked &&
                                !isMTAll &&
                                !isAll &&
                                channel?.isChecked && (
                                  <Plus
                                    className={clsx(
                                      "pointer-events-none absolute inset-0 m-auto h-2.5 w-2.5 text-white stroke-[3]",
                                      "hidden peer-data-[state=checked]:block"
                                    )}
                                  />
                                )}

                              {channel?.isPreChecked &&
                                !channel?.isChecked && (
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
                      }
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {(addedChannelCount > 0 || removedChannelCount > 0) && (
          <div className="flex gap-2">
            {addedChannelCount > 0 && (
              <div className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700">
                <span className="font-semibold">+{addedChannelCount}</span>{" "}
                channel slot to add across clusters
              </div>
            )}

            {removedChannelCount > 0 && (
              <div className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700">
                <span className="font-semibold">-{removedChannelCount}</span>{" "}
                channel slot to remove across clusters
              </div>
            )}
          </div>
        )}

        <BusinessJustificationEdit
          effectiveDate={effectiveDate}
          businessJustification={businessJustification}
          setEffectiveDate={setEffectiveDate}
          setBusinessJustification={setBusinessJustification}
        />
      </div>
    </div>
  );
};

export default ChannelAmendmentEdit;