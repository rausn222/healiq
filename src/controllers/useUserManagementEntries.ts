import { API_BASE } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export const useUserManagementEntries = () => {
    const { data: userData, isLoading: isUserDataLoading } = useQuery<any>({
        queryKey: [`${API_BASE}/api/v1/users`],
        queryFn: async () => {
            const res = await fetch(`${API_BASE}/api/v1/users`);
            return await res.json();
        },
    });

    const userDataFinal = userData?.data || [];

    return {
        userDataFinal,
        isUserDataLoading,
    }
};
