import { useQuery } from "@tanstack/react-query";

export const useIntegrationMonitoring = () => {
    
    const { data: allEntries = [] } = useQuery<any>({
        queryKey: [`api/v1/monitoring`],
    });

    return {
        allEntries: allEntries.data,
    }
};
