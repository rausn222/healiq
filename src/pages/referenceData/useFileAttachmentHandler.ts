import { useState } from "react";

export function useFileAttachmentHandler() {
    const [attachment, setAttachment] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [fileSizeError, setFileSizeError] = useState<string | null>(null);
    const MAX_FILE_SIZE = 300 * 1024; // 300KB in bytes

    const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setFileSizeError(null);

        if (file) {
            // Check file size
            if (file.size > MAX_FILE_SIZE) {
                setFileSizeError(`File size exceeds 300KB limit. File size: ${(file.size / 1024).toFixed(2)}KB`);
                setAttachment(null);
                setFileName(null);
                return;
            }

            setFileName(file.name);
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const base64File = reader.result as string;
                setAttachment(base64File.split(",")[1]);
            };
        }
    };

    const resetAttachment = () => {
        setAttachment(null);
        setFileName(null);
        setFileSizeError(null);
    };

    return { attachment, fileName, fileSizeError, handleAttachmentChange, setAttachment, resetAttachment };
}
