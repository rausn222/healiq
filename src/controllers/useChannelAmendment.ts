import {useCallback, useMemo, useState} from "react";
import { IChannelRequestedDistribution, type TDataField } from "shared/types/amendment-request";

interface IUseChannelAmendmentProps {
    topChannels: any[];
    mtSubChannels: any[]; 
    channelMapping: Record<string, string[]>;
}

export const useChannelAmendment = ({topChannels, mtSubChannels, channelMapping}: IUseChannelAmendmentProps) => {
    const [effectiveDate, setEffectiveDate] = useState<TDataField>(null);
    const [businessJustification, setBusinessJustification] = useState<string>("");
    const [mappedChannels, setMappedChannels] = useState<string[]>(()=>Object.entries(channelMapping || {}).flatMap(([state, channels]) => {
        if (!Array.isArray(channels) || channels.length === 0) return [];
        return channels.filter(channel => channel !== null && channel !== undefined && channel !== "").map(channel => `${state}::${channel}`);
    }));

    const selectedChannels = useMemo(()=>{
        return Object.entries(channelMapping || {}).flatMap(([state, channels]) => {
            if (!Array.isArray(channels) || channels.length === 0) return [];
            return channels.filter(channel => channel !== null && channel !== undefined && channel !== "").map(channel => `${state}::${channel}`);
        })
    },[channelMapping])


    const {
        addedChannel, removedChannel, addedChannelCount, removedChannelCount
    } : {
        addedChannel: string[]|null; removedChannel: string[]|null; addedChannelCount: number; removedChannelCount: number;
    } = useMemo(()=>{
        const selectedChannelsSet = new Set(selectedChannels);
        const mappedChannelsSet = new Set(mappedChannels);

        const addedChannel = (mappedChannels ?? []).filter((channel)=>!selectedChannelsSet?.has(channel));
        const removedChannel = (selectedChannels ?? []).filter((channel)=>!mappedChannelsSet?.has(channel));
        const addedChannelCount = (addedChannel ?? []).length ?? 0;
        const removedChannelCount = (removedChannel ?? []).length ?? 0;;
        return {
            addedChannel, removedChannel,
            addedChannelCount, removedChannelCount
        }

    },[selectedChannels, mappedChannels]);

    const allDomChannels = useMemo(() => {
        return [
            ...(topChannels ?? []).map((channel) => channel?.code ?? null),
            "mtAll",
            ...(mtSubChannels ?? []).map((channel) => channel?.code ?? null),
            "All",
        ];
    }, [topChannels, mtSubChannels]);

    const allClusters = useMemo(()=> Object.keys(channelMapping), [channelMapping]);

    const allChannels = useMemo(() => {
        return [
            ...(topChannels ?? []).map((channel) => channel?.code ?? null),
            ...(mtSubChannels ?? []).map((channel) => channel?.code ?? null),
        ];
    }, [topChannels, mtSubChannels]);

    const allMtChannels = useMemo(()=>{
        return (mtSubChannels ?? []).map((channel) => channel?.code ?? null);
    }, [mtSubChannels]);

    const allMtChannelClusterMap = useMemo(()=>{
        return allClusters.flatMap((cluster) => {
            return allMtChannels.map((mtChannel) => `${cluster}::${mtChannel}`)
        })
    },[allClusters, allMtChannels])

    const allChannelClusterMap = useMemo(()=>{
        return allClusters.flatMap((cluster) => {
            return allChannels.map((mtChannel) => `${cluster}::${mtChannel}`)
        })
    },[allClusters, allChannels])  

    const channelHeaderDom = useMemo(() => {
        const mtParent = mtSubChannels?.[0]?.parent || "MT";
        const clusterCount = (allClusters ?? []).length ?? 0;
        const mappedChannelsSet = new Set(mappedChannels);
        const channelsByCount = (channel: string) => mappedChannels.filter((mappedChannel) => mappedChannel?.split("::").pop() === channel).length;
        
        const isAllMtChecked = allClusters.every((cluster) => allMtChannels.every((channel) => mappedChannelsSet.has(`${cluster}::${channel}`)));
        const isAllMtPartialChecked = allClusters.some((cluster) => allMtChannels.every((channel) => mappedChannelsSet.has(`${cluster}::${channel}`)));

        const isAllChecked = allClusters.every((cluster) => allChannels.every((channel) => mappedChannelsSet.has(`${cluster}::${channel}`)));
        const isAllPartialChecked = allClusters.some((cluster) => allChannels.every((channel) => mappedChannelsSet.has(`${cluster}::${channel}`)));


        return {
            topHeaders: [
                { title: "Cluster", key: "cluster", colSpan: 1,},
                ...(topChannels ?? []).map((channel) => ({
                    title: channel.code,
                    key: channel.code,
                    colSpan: 1,
                    isAllChecked: channelsByCount(channel.code) === clusterCount,
                    isPartialCheck: channelsByCount(channel.code) > 0
                })),
                { title: mtParent, key: mtParent, colSpan: mtSubChannels.length + 1 },
                { 
                    title: "All", key: "All", colSpan: 1,
                    isAllChecked: isAllChecked,
                    isPartialCheck: isAllPartialChecked
                },
            ],

            subHeaders: [
                { title: "", key: "sub-channel-1", colSpan: 1,},
                ...(topChannels ?? []).map((channel) => ({
                    title: "",
                    key: `sub-channel-${channel.code}`,
                    colSpan: 1,
                })),
                { 
                    title: "All", key: "mtAll", 
                    colSpan: 1, parent: mtParent,
                    isAllChecked: isAllMtChecked,
                    isPartialCheck: isAllMtPartialChecked
                },
                ...(mtSubChannels ?? []).map((channel) => ({
                    title: channel.code,
                    key: channel.code,
                    colSpan: 1,
                    parent: channel.parent,
                    isAllChecked: channelsByCount(channel.code) === clusterCount,
                    isPartialCheck: channelsByCount(channel.code) > 0
                })),
                {
                    title: "",
                    key: `sub-channel-2`,
                    colSpan: 1,
                },
            ],
        };

    }, [topChannels, mtSubChannels, allClusters, mappedChannels, allMtChannels, allChannels]);



    const channelBodyDom = useMemo(()=>{
        const allMtChannelsSet = new Set(allMtChannels);
        const selectedChannelsSet = new Set(selectedChannels);
        const mappedChannelsSet = new Set(mappedChannels);
        const removedChannelSet = new Set(removedChannel);

        const isCheck = (arg: string) => {
            const [key, channel] = arg.split("::");
            if(channel === "mtAll") return allMtChannels.every((channel) => mappedChannelsSet.has(`${key}::${channel}`));
            if(channel === "All") return allChannels.every((channel) => mappedChannelsSet.has(`${key}::${channel}`));
            return mappedChannelsSet.has(arg);
        }

        return (allClusters ?? []).map((key)=>{
            return {
                cluster: key,
                channels: allDomChannels.map((channel) => {
                    return {
                        title: channel,
                        key: `${key}::${channel}`,
                        isSubMT: allMtChannelsSet.has(channel) || channel === "mtAll",
                        isChecked: isCheck(`${key}::${channel}`),
                        isPreChecked: selectedChannelsSet.has(`${key}::${channel}`),
                        isRemoved: removedChannelSet.has(`${key}::${channel}`)
                    }
                })
            }

        })
    },[allClusters, allDomChannels, allChannels, allMtChannels, mappedChannels, selectedChannels, removedChannel]);



    const channelReviewDom = useMemo(() => {
        const selectedChannelsSet = new Set(selectedChannels ?? []);
        const addedChannelSet = new Set(addedChannel ?? []);
        const removedChannelSet = new Set(removedChannel ?? []);

        const clusters = allClusters.filter((cluster) => {
            return (
            [...selectedChannelsSet, ...addedChannelSet, ...removedChannelSet]
                .some((val) => val.startsWith(`${cluster}::`))
            );
        });

        return clusters.map((cluster) => {
            const existingChannels = [];
            const addedChannels = [];
            const removedChannels = [];

            for (const channel of allChannels) {
                const key = `${cluster}::${channel}`;

                if (removedChannelSet.has(key)) {
                    removedChannels.push(channel);
                } else if (addedChannelSet.has(key)) {
                    addedChannels.push(channel);
                } else if (selectedChannelsSet.has(key)) {
                    existingChannels.push(channel);
                }
            }

            return {
                cluster,
                existingChannels,
                addedChannels,
                removedChannels,
            };
        });
    }, [allClusters, allChannels, selectedChannels, addedChannel, removedChannel]);



    const onCheckedChangeHandler = useCallback((checked: boolean, value: string) => {
        const [cluster, key] = value.split("::");

        if(key === "mtAll"){
            const clusterChannelMap = allMtChannelClusterMap.filter((item)=> item.startsWith(cluster));
            if(checked) setMappedChannels((prev) => [...new Set([...prev, ...clusterChannelMap])]);
            if(!checked) setMappedChannels((prev) => prev.filter((item) => !clusterChannelMap.includes(item)))
            return;
        }

        if(key === "All"){
            const clusterChannelMap = allChannelClusterMap.filter((item)=> item.startsWith(cluster));
            if(checked) setMappedChannels((prev) => [...new Set([...prev, ...clusterChannelMap])]);
            if(!checked) setMappedChannels((prev) => prev.filter((item) => !clusterChannelMap.includes(item)))
            return;
        }

        if(checked) setMappedChannels((prev) => [...(prev ?? []), value]);
        if(!checked) setMappedChannels((prev) => (prev??[]).filter((v) => v !== value));
    }, [allMtChannelClusterMap, allChannelClusterMap])



    const onClickChangeHandler = useCallback((checked: boolean, value: string)=>{
        if(value === "mtAll"){
            if(checked) setMappedChannels((prev) => [...new Set([...prev, ...allMtChannelClusterMap])]);
            if(!checked) setMappedChannels((prev) => prev.filter((item) => !allMtChannelClusterMap.includes(item)));
            return;
        }
        if(value === "All"){
            if(checked) setMappedChannels((prev) => [...new Set([...prev, ...allChannelClusterMap])]);
            if(!checked) setMappedChannels((prev) => prev.filter((item) => !allChannelClusterMap.includes(item)));
            return;
        }

        const channleKey = (allClusters ?? []).map((cluster) => `${cluster}::${value}`);
        if(checked) setMappedChannels((prev) => [...new Set([...prev, ...channleKey])]);
        if(!checked) setMappedChannels((prev) => prev.filter((item) => !channleKey.includes(item)))
        
    },[allClusters, allMtChannels, allMtChannelClusterMap, allChannelClusterMap])



    const requestedDistribution = useMemo<IChannelRequestedDistribution[]>(() => {

        return allClusters.map((cluster) => ({
            cluster: cluster,
            channels: mappedChannels.filter((channel) => channel.startsWith(`${cluster}::`)).map((channel) => {
                const channelCode = channel.split("::")[1];
                return channelCode
            })
        }))

    }, [mappedChannels, allClusters]);

    return {
        addedChannel, addedChannelCount, 
        removedChannel, removedChannelCount,
        channelHeaderDom, channelBodyDom,
        onCheckedChangeHandler, onClickChangeHandler,
        businessJustification, setBusinessJustification,
        channelReviewDom, requestedDistribution,
        effectiveDate, setEffectiveDate
    };
}
