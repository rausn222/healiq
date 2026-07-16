import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useChannelAmendment } from "../useChannelAmendment";

const topChannels = [
    { code: "GT", name: "General Trade" },
    { code: "ECOM", name: "E-Commerce" },
];

const mtSubChannels = [
    { code: "MT1", name: "Modern Trade 1", parent: "MT" },
    { code: "MT2", name: "Modern Trade 2", parent: "MT" },
];

const channelMapping = {
    North: ["GT", "MT1"],
    South: ["MT2"],
};

type BodyChannelDom = {
    title: string | null;
    key: string;
    isSubMT: boolean;
    isChecked: boolean;
    isPreChecked: boolean;
    isRemoved: boolean;
};

type ChannelBodyRow = {
    cluster: string;
    channels: BodyChannelDom[];
};

type ChannelReviewRow = {
    cluster: string;
    existingChannels: string[];
    addedChannels: string[];
    removedChannels: string[];
};

describe("useChannelAmendment", () => {
    beforeEach(() => {
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("initializes with selected channels from channelMapping", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        expect(result.current.addedChannel).toEqual([]);
        expect(result.current.addedChannelCount).toBe(0);

        expect(result.current.removedChannel).toEqual([]);
        expect(result.current.removedChannelCount).toBe(0);

        expect(result.current.businessJustification).toBe("");
    });

    it("ignores empty, null and undefined channels from channelMapping", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: [
                        "GT",
                        "",
                        null as unknown as string,
                        undefined as unknown as string,
                    ],
                    South: [],
                },
            })
        );

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const gtChannel = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::GT"
        );

        expect(gtChannel?.isChecked).toBe(true);
        expect(result.current.addedChannel).toEqual([]);
        expect(result.current.removedChannel).toEqual([]);
    });

    it("builds channelHeaderDom with top headers and sub headers", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        expect(result.current.channelHeaderDom.topHeaders).toEqual([
            expect.objectContaining({
                title: "Cluster",
                key: "cluster",
                colSpan: 1,
            }),
            expect.objectContaining({
                title: "GT",
                key: "GT",
                colSpan: 1,
                isAllChecked: false,
                isPartialCheck: true,
            }),
            expect.objectContaining({
                title: "ECOM",
                key: "ECOM",
                colSpan: 1,
                isAllChecked: false,
                isPartialCheck: false,
            }),
            expect.objectContaining({
                title: "MT",
                key: "MT",
                colSpan: 3,
            }),
            expect.objectContaining({
                title: "All",
                key: "All",
                colSpan: 1,
                isAllChecked: false,
                isPartialCheck: false,
            }),
        ]);

        expect(result.current.channelHeaderDom.subHeaders).toEqual([
            expect.objectContaining({
                title: "",
                key: "sub-channel-1",
                colSpan: 1,
            }),
            expect.objectContaining({
                title: "",
                key: "sub-channel-GT",
                colSpan: 1,
            }),
            expect.objectContaining({
                title: "",
                key: "sub-channel-ECOM",
                colSpan: 1,
            }),
            expect.objectContaining({
                title: "All",
                key: "mtAll",
                colSpan: 1,
                parent: "MT",
                isAllChecked: false,
                isPartialCheck: false,
            }),
            expect.objectContaining({
                title: "MT1",
                key: "MT1",
                colSpan: 1,
                parent: "MT",
                isAllChecked: false,
                isPartialCheck: true,
            }),
            expect.objectContaining({
                title: "MT2",
                key: "MT2",
                colSpan: 1,
                parent: "MT",
                isAllChecked: false,
                isPartialCheck: true,
            }),
            expect.objectContaining({
                title: "",
                key: "sub-channel-2",
                colSpan: 1,
            }),
        ]);
    });

    it("builds channelBodyDom for every cluster and channel", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        expect(result.current.channelBodyDom).toHaveLength(2);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        expect(northRow).toBeDefined();

        expect(northRow?.channels).toEqual([
            expect.objectContaining({
                title: "GT",
                key: "North::GT",
                isSubMT: false,
                isChecked: true,
                isPreChecked: true,
                isRemoved: false,
            }),
            expect.objectContaining({
                title: "ECOM",
                key: "North::ECOM",
                isSubMT: false,
                isChecked: false,
                isPreChecked: false,
                isRemoved: false,
            }),
            expect.objectContaining({
                title: "mtAll",
                key: "North::mtAll",
                isSubMT: true,
                isChecked: false,
                isPreChecked: false,
                isRemoved: false,
            }),
            expect.objectContaining({
                title: "MT1",
                key: "North::MT1",
                isSubMT: true,
                isChecked: true,
                isPreChecked: true,
                isRemoved: false,
            }),
            expect.objectContaining({
                title: "MT2",
                key: "North::MT2",
                isSubMT: true,
                isChecked: false,
                isPreChecked: false,
                isRemoved: false,
            }),
            expect.objectContaining({
                title: "All",
                key: "North::All",
                isSubMT: false,
                isChecked: false,
                isPreChecked: false,
                isRemoved: false,
            }),
        ]);
    });

    it("adds a single channel when onCheckedChangeHandler is called with true", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(true, "North::MT2");
        });

        expect(result.current.addedChannel).toEqual(["North::MT2"]);
        expect(result.current.addedChannelCount).toBe(1);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const mt2 = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::MT2"
        );

        expect(mt2).toEqual(
            expect.objectContaining({
                isChecked: true,
                isPreChecked: false,
                isRemoved: false,
            })
        );
    });

    it("removes a pre-selected channel when onCheckedChangeHandler is called with false", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(false, "North::GT");
        });

        expect(result.current.removedChannel).toEqual(["North::GT"]);
        expect(result.current.removedChannelCount).toBe(1);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const gt = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::GT"
        );

        expect(gt).toEqual(
            expect.objectContaining({
                isChecked: false,
                isPreChecked: true,
                isRemoved: true,
            })
        );
    });

    it("checks all MT channels for one cluster using cluster mtAll", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(true, "North::mtAll");
        });

        expect(result.current.addedChannel).toEqual(["North::MT2"]);
        expect(result.current.addedChannelCount).toBe(1);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const mtAll = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::mtAll"
        );

        expect(mtAll?.isChecked).toBe(true);

        expect(northRow?.channels).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    key: "North::MT1",
                    isChecked: true,
                }),
                expect.objectContaining({
                    key: "North::MT2",
                    isChecked: true,
                }),
            ])
        );
    });

    it("unchecks all MT channels for one cluster using cluster mtAll", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["GT", "MT1", "MT2"],
                    South: ["MT2"],
                },
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(false, "North::mtAll");
        });

        expect(result.current.removedChannel).toEqual(["North::MT1", "North::MT2"]);
        expect(result.current.removedChannelCount).toBe(2);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const mtAll = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::mtAll"
        );

        expect(mtAll?.isChecked).toBe(false);
    });

    it("checks all channels for one cluster using cluster All", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(true, "North::All");
        });

        expect(result.current.addedChannel).toEqual(["North::ECOM", "North::MT2"]);
        expect(result.current.addedChannelCount).toBe(2);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const all = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::All"
        );

        expect(all?.isChecked).toBe(true);

        expect(northRow?.channels).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    key: "North::GT",
                    isChecked: true,
                }),
                expect.objectContaining({
                    key: "North::ECOM",
                    isChecked: true,
                }),
                expect.objectContaining({
                    key: "North::MT1",
                    isChecked: true,
                }),
                expect.objectContaining({
                    key: "North::MT2",
                    isChecked: true,
                }),
            ])
        );
    });

    it("unchecks all channels for one cluster using cluster All", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["GT", "ECOM", "MT1", "MT2"],
                    South: ["MT2"],
                },
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(false, "North::All");
        });

        expect(result.current.removedChannel).toEqual([
            "North::GT",
            "North::ECOM",
            "North::MT1",
            "North::MT2",
        ]);

        expect(result.current.removedChannelCount).toBe(4);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const all = northRow?.channels.find(
            (channel: BodyChannelDom) => channel.key === "North::All"
        );

        expect(all?.isChecked).toBe(false);
    });

    it("checks a channel across all clusters using header click", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onClickChangeHandler(true, "ECOM");
        });

        expect(result.current.addedChannel).toEqual(["North::ECOM", "South::ECOM"]);
        expect(result.current.addedChannelCount).toBe(2);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const southRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "South"
        );

        expect(
            northRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "North::ECOM"
            )?.isChecked
        ).toBe(true);

        expect(
            southRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "South::ECOM"
            )?.isChecked
        ).toBe(true);
    });

    it("unchecks a channel across all clusters using header click", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["GT"],
                    South: ["GT", "MT2"],
                },
            })
        );

        act(() => {
            result.current.onClickChangeHandler(false, "GT");
        });

        expect(result.current.removedChannel).toEqual(["North::GT", "South::GT"]);
        expect(result.current.removedChannelCount).toBe(2);
    });

    it("checks all MT channels across all clusters using header mtAll", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onClickChangeHandler(true, "mtAll");
        });

        expect(result.current.addedChannel).toEqual([
            "North::MT2",
            "South::MT1",
        ]);

        expect(result.current.addedChannelCount).toBe(2);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const southRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "South"
        );

        expect(
            northRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "North::mtAll"
            )?.isChecked
        ).toBe(true);

        expect(
            southRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "South::mtAll"
            )?.isChecked
        ).toBe(true);
    });

    it("unchecks all MT channels across all clusters using header mtAll", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["MT1", "MT2"],
                    South: ["MT1", "MT2"],
                },
            })
        );

        act(() => {
            result.current.onClickChangeHandler(false, "mtAll");
        });

        expect(result.current.removedChannel).toEqual([
            "North::MT1",
            "North::MT2",
            "South::MT1",
            "South::MT2",
        ]);

        expect(result.current.removedChannelCount).toBe(4);
    });

    it("checks all channels across all clusters using header All", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onClickChangeHandler(true, "All");
        });

        expect(result.current.addedChannel).toEqual([
            "North::ECOM",
            "North::MT2",
            "South::GT",
            "South::ECOM",
            "South::MT1",
        ]);

        expect(result.current.addedChannelCount).toBe(5);

        const northRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "North"
        );

        const southRow = result.current.channelBodyDom.find(
            (row: ChannelBodyRow) => row.cluster === "South"
        );

        expect(
            northRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "North::All"
            )?.isChecked
        ).toBe(true);

        expect(
            southRow?.channels.find(
                (channel: BodyChannelDom) => channel.key === "South::All"
            )?.isChecked
        ).toBe(true);
    });

    it("unchecks all channels across all clusters using header All", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["GT", "ECOM", "MT1", "MT2"],
                    South: ["GT", "ECOM", "MT1", "MT2"],
                },
            })
        );

        act(() => {
            result.current.onClickChangeHandler(false, "All");
        });

        expect(result.current.removedChannel).toEqual([
            "North::GT",
            "North::ECOM",
            "North::MT1",
            "North::MT2",
            "South::GT",
            "South::ECOM",
            "South::MT1",
            "South::MT2",
        ]);

        expect(result.current.removedChannelCount).toBe(8);
    });

    it("builds channelReviewDom for existing channels", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        expect(result.current.channelReviewDom).toEqual([
            {
                cluster: "North",
                existingChannels: ["GT", "MT1"],
                addedChannels: [],
                removedChannels: [],
            },
            {
                cluster: "South",
                existingChannels: ["MT2"],
                addedChannels: [],
                removedChannels: [],
            },
        ]);
    });

    it("builds channelReviewDom with added and removed channels", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        act(() => {
            result.current.onCheckedChangeHandler(false, "North::GT");
        });

        act(() => {
            result.current.onCheckedChangeHandler(true, "North::ECOM");
        });

        const northReview = result.current.channelReviewDom.find(
            (item: ChannelReviewRow) => item.cluster === "North"
        );

        expect(northReview).toEqual({
            cluster: "North",
            existingChannels: ["MT1"],
            addedChannels: ["ECOM"],
            removedChannels: ["GT"],
        });
    });

    it("updates businessJustification", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping,
            })
        );

        expect(result.current.businessJustification).toBe("");

        act(() => {
            result.current.setBusinessJustification("Need channel amendment");
        });

        expect(result.current.businessJustification).toBe("Need channel amendment");
    });

    it("handles empty channelMapping safely", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels,
                mtSubChannels,
                channelMapping: {},
            })
        );

        expect(result.current.addedChannel).toEqual([]);
        expect(result.current.removedChannel).toEqual([]);
        expect(result.current.channelBodyDom).toEqual([]);
        expect(result.current.channelReviewDom).toEqual([]);
    });

    it("handles empty topChannels and mtSubChannels safely", () => {
        const { result } = renderHook(() =>
            useChannelAmendment({
                topChannels: [],
                mtSubChannels: [],
                channelMapping: {
                    North: [],
                },
            })
        );

        expect(result.current.channelHeaderDom.topHeaders).toEqual([
            expect.objectContaining({
                title: "Cluster",
                key: "cluster",
            }),
            expect.objectContaining({
                title: "MT",
                key: "MT",
                colSpan: 1,
            }),
            expect.objectContaining({
                title: "All",
                key: "All",
            }),
        ]);

        expect(result.current.channelHeaderDom.subHeaders).toEqual([
            expect.objectContaining({
                key: "sub-channel-1",
            }),
            expect.objectContaining({
                key: "mtAll",
                parent: "MT",
            }),
            expect.objectContaining({
                key: "sub-channel-2",
            }),
        ]);

        expect(result.current.channelBodyDom).toHaveLength(1);
    });
});