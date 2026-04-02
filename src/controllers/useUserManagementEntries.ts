import { API_BASE } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export const useUserManagementEntries = () => {
    const { data: userData, isLoading: isUserDataLoading } = useQuery<any>({
        queryKey: ["api", "v1", "users"],
    });

    const { data: roleData, isLoading: isRoleDataLoading } = useQuery<any>({
        queryKey: ["api", "v1", "users", "roles"],
    });

    const editUserMutation = useMutation({
        mutationFn: ({ userId, data }: { userId: string; data: any }) =>
            apiRequest("PATCH", `/api/v1/users/${userId}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["api", "v1", "users"],
            });
        },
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

    const userDataFinal = userData?.data || [];
    const roleDataFinal = roleData?.data || [];

    const loading = isUserDataLoading || isRoleDataLoading;

    return {
        userDataFinal,
        roleDataFinal,
        editUserMutation,
        addUserMutation,
        loading
    }
};
