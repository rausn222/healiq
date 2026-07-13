import { useMutation } from "@tanstack/react-query";
import { apiUploadRequest } from "@/lib/queryClient";

interface UploadFtrExcelVariables {
    file: File;
    fullName: string;
    email: string;
}

export function useUploadFtrExcel() {
    return useMutation({
        mutationKey: ["upload-ftr-excel"],
        mutationFn: async ({ file, fullName, email }: UploadFtrExcelVariables) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("full_name", fullName);
            formData.append("email", email);

            return apiUploadRequest<any>(
                "/api/v1/ftr-approvals/import",
                formData,
                "POST"
            );
        },
    });
}
