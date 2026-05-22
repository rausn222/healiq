import { useLocation } from "wouter";
import { useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";

export interface INetworkUpdatesParams {
    relaunchPage?: number;
    newLaunchPage?: number;
    pageSize?: number;
    enableRelaunch?: boolean;
    enableNewLaunch?: boolean;
}

const buildQS = (page: number, pageSize: number) => {
    const qs = new URLSearchParams();
    // Always set them (instead of conditionally appending) to keep keys stable
    qs.set("page", String(page));
    qs.set("page_size", String(pageSize));
    return qs.toString();
};

async function authedFetch(url: string, navigate: (to: string, opts?: any) => void) {
    const token = localStorage.getItem("id_token");
    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (res.status === 401) {
        localStorage.removeItem("id_token");
        navigate("/", { replace: true });
        throw new Error("Unauthorized");
    }

    if (!res.ok) {
        throw new Error(`Error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

/**
 * Network Updates Hook
 * Fixes: page change not refetching because queryKey/queryString wasn't changing
 */
const useNetworkUpdates = (params: INetworkUpdatesParams) => {
    const [, navigate] = useLocation();
    const pageSize = params.pageSize ?? 10;
    const relaunchPage = params.relaunchPage ?? 1;
    const newLaunchPage = params.newLaunchPage ?? 1;

    const enableRelaunch = params.enableRelaunch ?? true;
    const enableNewLaunch = params.enableNewLaunch ?? true;

    const relaunchQS = useMemo(
        () => buildQS(relaunchPage, pageSize),
        [relaunchPage, pageSize]
    );

    const newLaunchQS = useMemo(
        () => buildQS(newLaunchPage, pageSize),
        [newLaunchPage, pageSize]
    );

    // ✅ Relaunch query
    const {
        data: relaunchData,
        isLoading: relaunchLoading,
        isFetching: relaunchFetching,
        error: relaunchError,
    } = useQuery({
        enabled: enableRelaunch,
        // ✅ primitive key ensures it changes whenever page/pageSize changes
        queryKey: ["relaunches", relaunchPage, pageSize],
        queryFn: () =>
        authedFetch(
            `${API_BASE}/api/v1/paid-bible/relaunches?sort_by=updated_at&sort_order=desc&${relaunchQS}`,
            navigate
        ),
        staleTime: 5 * 60 * 1000,
        placeholderData: keepPreviousData,
    });

    // ✅ New Launch query
    const {
        data: newLaunchData,
        isLoading: newLaunchLoading,
        isFetching: newLaunchFetching,
        error: newLaunchError,
    } = useQuery({
        enabled: enableNewLaunch,
        queryKey: ["new-launches", newLaunchPage, pageSize],
        queryFn: () =>
        authedFetch(
            `${API_BASE}/api/v1/paid-bible/new-launches?sort_by=updated_at&sort_order=desc&${newLaunchQS}`,
            navigate
        ),
        staleTime: 5 * 60 * 1000,
        placeholderData: keepPreviousData,
    });

    return {
        // Relaunch
        relaunches: relaunchData?.data?.relaunches ?? [],
        relaunchesTotal: relaunchData?.data?.total ?? 0,
        relaunchLoading,

        // New Launch
        newLaunches: newLaunchData?.data?.new_launches ?? [],
        newLaunchesTotal: newLaunchData?.data?.total ?? 0,
        newLaunchLoading,
    };
};

export default useNetworkUpdates;