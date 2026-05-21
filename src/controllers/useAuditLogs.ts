import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { API_BASE } from "@/lib/queryClient";

export interface AuditLog {
    changes: any;
    audit_id: number;
    action: string;
    cbu_id: number;
    cbu_code: string;
    owner_name: string;
    type: string;
    old_value: string | null;
    new_value: string | null;
    detail: any;
    timestamp: string;
}

interface AuditLogsResponse {
    success: boolean;
    data: AuditLog[];
    meta: any;
    error: any;
}

const fetchAuditLogs = async (cbuId: string, navigate: any): Promise<AuditLog[]> => {
    const res = await fetch(`${API_BASE}/api/v1/cbu-listings/${cbuId}/audit-logs`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("id_token")}`,
        },
    });

    if (res.status === 401) {
        localStorage.removeItem("id_token");
        navigate("/", { replace: true });
        throw new Error("Unauthorized");
    }

    if (!res.ok) {
        throw new Error("Failed to fetch audit logs");
    }

    const data: AuditLogsResponse = await res.json();

    if (!data.success) {
        throw new Error(data.error || "Failed to fetch audit logs");
    }

    return data.data || [];
};

export const useAuditLogs = (cbuId?: string) => {
    const [, navigate] = useLocation();

    const { data: auditLogs = [], isLoading, error, isError } = useQuery({
        queryKey: ["auditLogs", cbuId],
        queryFn: () => fetchAuditLogs(cbuId!, navigate),
        enabled: !!cbuId,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    return {
        auditLogs,
        isLoading,
        error,
        isError,
    };
};
