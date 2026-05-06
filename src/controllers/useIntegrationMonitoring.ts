import { useQuery } from "@tanstack/react-query";

export const useIntegrationMonitoring = () => {
    
    const { data: allEntries = [] } = useQuery<any>({
        queryKey: [`api/v1/failures`],
    });

    return {
        allEntries: allEntries.data,
    }
};
