import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { PortalUser } from "@/lib/users-data";

export const useUserManagementEntries = () => {
    const [selectedUser, setSelectedUser] = useState<PortalUser>();
    const { isLoading: isAuthDataLoading } = useQuery<any>({
        queryKey: ["api", "v1", "auth", "me"],
    });

    const { data: userData, isLoading: isUserDataLoading } = useQuery<any>({
        queryKey: ["api", "v1", "users"],
    });

    const { data: roleData, isLoading: isRoleDataLoading } = useQuery<any>({
        queryKey: ["api", "v1", "users", "roles"],
    });

    const addUserMutation = useMutation({
        mutationFn: ({ data }: { data: any }) =>
            apiRequest("POST", `/api/v1/users`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "users"],
            });
        },
    });


    /* Reassign mutation — POSTs to /api/v1/cbu-listings/assign */
    const reassignMutation = useMutation({
        mutationFn: async (payload: any[]) => {
            return apiRequest("POST", `/api/v1/cbu-listings/assign`, payload);
        },
        onSuccess: (_, payload) => {
            queryClient.invalidateQueries({ queryKey: ["/api/network-entries"] });
            const count = payload.length;
            toast({
                title: "Entries reassigned",
                description: `${count} network ${count === 1 ? "entry has" : "entries have"} been reassigned successfully.`,
            });
        },
    });

    /* Fetch all network entries (background — used for affected-entry detection) */
    const { data: allEntries = [] } = useQuery<any>({
        queryKey: [`api/v1/cbu-listings/by-user?email=${selectedUser?.email}`],
    });

    const updateUserMutation = useMutation({
        mutationFn: ({ id, ...data }: Partial<any> & { id: string }) =>
            apiRequest("PATCH", `/api/v1/users/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "users"],
            });
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "auth", "me"],
            });
        }
    });

    const deleteUserMutation = useMutation({
        mutationFn: ({ id, ...data }: Partial<any> & { id: string }) =>
            apiRequest("DELETE", `/api/v1/users/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "users"],
            });
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "auth", "me"],
            });
        }
    });

    const userDataFinal = userData?.data || [];
    const roleDataFinal = roleData?.data || [];

    const loading = isAuthDataLoading || isUserDataLoading || isRoleDataLoading;

    return {
        userDataFinal,
        roleDataFinal,
        addUserMutation,
        loading,
        reassignMutation,
        allEntries: allEntries.data,
        updateUserMutation,
        deleteUserMutation,
        selectedUser,
        setSelectedUser,
    }
};
