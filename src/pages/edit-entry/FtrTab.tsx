import React, { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiUploadRequest, API_BASE } from "@/lib/queryClient";
import { useLocation } from "wouter";

const getUploadButtonLabel = (isUploading: boolean, selectedCount: number) => {
    if (isUploading) {
        return "Uploading...";
    }
    return selectedCount === 1 ? "Upload 1 Image" : `Upload ${selectedCount} Images`;
};

interface FtrTabProps {
    form: any;
    entry: any;
    isReadOnly: boolean;
    updateField: (key: string, value: any) => void;
    ftrTabs: "links" | "images";
    setFtrTabs: (tab: "links" | "images") => void;
}

export const FtrTab: React.FC<FtrTabProps> = ({ form, entry, isReadOnly, updateField, ftrTabs, setFtrTabs }) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [, navigate] = useLocation();
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [selectedPreviews, setSelectedPreviews] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [showUploadConfirmation, setShowUploadConfirmation] = useState(false);

    const normalizeUrl = (value: any) => {
        if (!value) return null;
        const str = String(value).trim();
        const markdownMatch = /\((https?:\/\/[^)\s]+)\)/.exec(str);
        if (markdownMatch) return markdownMatch[1];
        return str.replaceAll(/(?:^['"])|(?:['"]$)/g, "");
    };

    const existingFtrLinks = Array.isArray(form?.ftrLinks)
        ? form.ftrLinks
            .map((link: any) => ({
                ftrLink: normalizeUrl(link.ftrLink || link.ftr_link),
                description: link.description,
            }))
            .filter((link: any) => link.ftrLink)
        : [];

    if (existingFtrLinks.length === 0 && form?.ftrImagesLink) {
        existingFtrLinks.push({
            ftrLink: normalizeUrl(form.ftrImagesLink),
            description: "FTR Images Link",
        });
    }

    const existingFtrImages = Array.isArray(form?.ftrImages)
        ? form.ftrImages.map(normalizeUrl).filter(Boolean)
        : [];

    const linksAvailable = existingFtrLinks.length > 0;
    const existingImageCount = existingFtrImages.length;
    const imageCount = form?.ftrImageCount ?? existingImageCount;
    const selectedCount = selectedFiles.length;
    const remainingSlots = Math.max(0, 10 - existingImageCount - selectedCount);
    const imageCountLabel = `${existingImageCount} / 10`;
    const isInitialUpload = existingImageCount === 0;
    const isInitialUploadMinimumMet = !isInitialUpload || selectedCount >= 3;
    const isImageUploadAllowed = ["Production Started", "FTR Approved"].includes(entry?.networkStatus ?? "");
    const showUploadNotice = !isImageUploadAllowed && !["FTR Approved", "Stock Movement Initiated", "Network Transition Complete"].includes(entry?.networkStatus ?? "");
    const uploadButtonLabel = getUploadButtonLabel(isUploading, selectedCount);
    const uploadNotice = showUploadNotice ? (
        <div className="mt-4 rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">
            Image upload is only available when the status is <strong>Production Started</strong> or <strong>FTR Approved</strong>. Existing FTR images are shown below.
        </div>
    ) : null;
    const initialUploadAdvice = isInitialUpload && selectedCount > 0 && selectedCount < 3 ? (
        <div
            data-testid="first-upload-advice"
            className="mt-3 rounded-xl border border-border bg-slate-50 p-4 text-sm text-muted-foreground"
        >
            Please select at least <strong>3 images</strong> for the first upload.
        </div>
    ) : null;

    useEffect(() => {
        return () => {
            selectedPreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
        };
    }, [selectedPreviews]);

    const handleFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const existingNames = new Set(selectedFiles.map((file) => file.name.toLowerCase()));
        const validFiles: File[] = [];
        const previewUrls: string[] = [];
        let duplicateFound = false;

        for (let i = 0; i < files.length && validFiles.length < remainingSlots; i += 1) {
            const file = files[i];
            const fileName = file.name.toLowerCase();
            if (existingNames.has(fileName)) {
                duplicateFound = true;
                continue;
            }
            if (file.size > 2 * 1024 * 1024) continue;
            if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)) continue;

            existingNames.add(fileName);
            validFiles.push(file);
            previewUrls.push(URL.createObjectURL(file));
        }

        if (duplicateFound) {
            toast({
                title: "Duplicate Image",
                description: "File with duplicate name cannot be uploaded.",
                variant: "destructive",
            });
        }

        setSelectedFiles((current) => [...current, ...validFiles].slice(0, 10 - existingImageCount));
        setSelectedPreviews((current) => [...current, ...previewUrls].slice(0, 10 - existingImageCount));
        event.target.value = "";
    };

    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { data: authData } = useQuery<any>({ queryKey: ["api", "v1", "auth", "me"] });

    const performUpload = async () => {
        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("cbu_code", entry?.cbuCode ?? form?.cbuCode ?? "");
            selectedFiles.forEach((file) => formData.append("images", file));
            // include current user info from auth/me so backend can record who uploaded
            formData.append("full_name", authData?.data?.full_name || "");
            formData.append("email", authData?.data?.email || "");

            const result = await apiUploadRequest<any>(
                "/api/v1/ftr-approvals/upload-images",
                formData,
                "POST"
            );
            toast({
                title: "Upload successful",
                description: result?.message || "FTR images uploaded successfully.",
                className: "bg-emerald-400 text-white border-emerald-500",
            });

            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/cbu-listings/${entry?.cbuId}`] });
            queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/cbu-listings/lifecycle/${entry?.cbuId}`] });

            updateField("ftrImages", selectedFiles);
            updateField("ftrImageCount", imageCount + selectedFiles.length);
            setSelectedFiles([]);
            selectedPreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
            setSelectedPreviews([]);
        } catch (error: any) {
            const message = error?.message || "An unexpected error occurred while uploading images.";
            const errorCode = error?.error?.code || error?.code || (error?.status === 401 ? "UNAUTHORIZED" : undefined);
            toast({
                title: "Upload failed",
                description: message,
                variant: "destructive",
            });

            if (errorCode === "UNAUTHORIZED") {
                setTimeout(() => {
                    navigate("/");
                }, 500);
            }
            console.error(error);
        } finally {
            setIsUploading(false);
            setShowUploadConfirmation(false);
        }
    };

    const handleUploadClick = () => {
        if (selectedFiles.length === 0 || isUploading) return;
        if (!isInitialUploadMinimumMet) {
            toast({
                title: "Upload requires at least 3 images",
                description: "Please select at least 3 images for the first upload.",
                variant: "destructive",
            });
            return;
        }

        setShowUploadConfirmation(true);
    };

    const handleConfirmUpload = async () => {
        await performUpload();
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const removeSelectedFile = (indexToRemove: number) => {
        setSelectedFiles((current) => current.filter((_, index) => index !== indexToRemove));
        setSelectedPreviews((current) => {
            const next = current.filter((_, index) => index !== indexToRemove);
            const removedPreview = current[indexToRemove];
            if (removedPreview) {
                URL.revokeObjectURL(removedPreview);
            }
            return next;
        });
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="pb-4">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                                    First Time Right (FTR)
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Links sourced from Excel uploads. Upload and view images for this CBU.
                                </p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                                {linksAvailable ? "Links available" : "No links"}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {entry?.cbuCode ? `CBU-${entry.cbuCode}` : "CBU"}
                        </p>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Tabs value={ftrTabs} onValueChange={(value: string) => setFtrTabs(value as "links" | "images")} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="links" className="text-xs">
                                FTR Links
                            </TabsTrigger>
                            <TabsTrigger value="images" className="text-xs">
                                FTR Images
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="links" className="mt-0">
                            <div className="rounded-xl border border-border bg-background p-4">
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-semibold">FTR Links</p>
                                            <p className="text-xs text-muted-foreground">Links are added via the Overview Excel upload on the Dashboard.</p>
                                        </div>
                                        <div className="text-xs text-muted-foreground">{linksAvailable ? "Updated" : "No links on record"}</div>
                                    </div>
                                    <div className="min-h-[120px] rounded-xl border border-dashed border-border bg-slate-50 p-6">
                                        {linksAvailable ? (
                                            <div className="space-y-4">
                                                <p className="text-sm font-semibold text-foreground">FTR links for this CBU</p>
                                                <div className="space-y-3">
                                                    {existingFtrLinks.map((link: any, index: number) => (
                                                        <div key={`${link.ftrLink}-${index}`} className="rounded-lg border border-border bg-white p-3">
                                                            <p className="text-sm font-medium text-foreground truncate">{link.description || `Link ${index + 1}`}</p>
                                                            <a
                                                                href={link.ftrLink}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="text-sm text-primary underline break-all"
                                                            >
                                                                {link.ftrLink}
                                                            </a>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2 text-muted-foreground text-center">
                                                <p>No links on record for this CBU</p>
                                                <p className="text-xs">Links are added via the Overview Excel upload on the Dashboard.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="images">
                            <div className="rounded-xl border border-border bg-background p-4">
                                <div className="flex items-center justify-between gap-4 mb-4">
                                    <div>
                                        <p className="text-sm font-semibold">Images</p>
                                        <p className="text-xs text-muted-foreground">Max 10 images total · 2 MB per image · PNG, JPG, WebP</p>
                                    </div>
                                    <span className="text-xs text-muted-foreground">{imageCountLabel}</span>
                                </div>
                                {isImageUploadAllowed ? (
                                    <div className="min-h-[160px] rounded-xl border border-dashed border-border bg-slate-50 p-6 flex flex-col items-center justify-center text-center">
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5 5 5M12 5v12" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-semibold">Select images to upload</p>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg,image/webp"
                                            multiple
                                            className="sr-only"
                                            onChange={handleFilesChange}
                                            disabled={isReadOnly || !isImageUploadAllowed || entry?.networkStatus === "Stock Movement Initiated" || remainingSlots <= 0}
                                            data-testid="input-upload-ftr-images"
                                        />
                                        {selectedCount === 0 && (
                                            <button
                                                type="button"
                                                onClick={triggerFileInput}
                                                disabled={isReadOnly || !isImageUploadAllowed || entry?.networkStatus === "Stock Movement Initiated" || remainingSlots <= 0}
                                                className="mt-4 inline-flex items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                                data-testid="button-select-ftr-images"
                                            >
                                                Select Images
                                            </button>
                                        )}
                                        <div className="mt-3 text-sm text-muted-foreground">
                                            <p>{`Slots remaining: ${remainingSlots} of 10`}</p>
                                        </div>
                                    </div>
                                ) : (
                                    uploadNotice
                                )}
                                {existingImageCount > 0 && (
                                    <div className="mt-4 space-y-3">
                                        <p className="text-sm font-semibold">Existing FTR Images</p>
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                            {existingFtrImages.map((imageUrl: string, index: number) => (
                                                <a key={`${imageUrl}-${index}`} href={imageUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-border bg-white">
                                                    <img
                                                        src={imageUrl}
                                                        alt={`FTR ${index + 1}`}
                                                        className="aspect-[4/3] w-full object-cover"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {isImageUploadAllowed && selectedCount > 0 && (
                                    <div className="space-y-3 pt-4">
                                        <p className="text-sm font-semibold">Images selected for upload</p>
                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                            {selectedPreviews.map((previewUrl, index) => (
                                                <div key={previewUrl} className="relative overflow-hidden rounded-lg border border-border bg-white p-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSelectedFile(index)}
                                                        className="absolute right-2 top-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/80 text-white transition hover:bg-slate-900"
                                                        aria-label={`Remove selected image ${index + 1}`}
                                                    >
                                                        ×
                                                    </button>
                                                    <img
                                                        src={previewUrl}
                                                        alt={`Selected preview ${index + 1}`}
                                                        className="aspect-[4/3] w-full object-cover"
                                                    />
                                                    <div className="mt-2 text-xs text-muted-foreground">
                                                        {selectedFiles[index]?.name}
                                                    </div>
                                                </div>
                                            ))}
                                            {remainingSlots > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={triggerFileInput}
                                                    disabled={isReadOnly || entry?.networkStatus === "Stock Movement Initiated"}
                                                    className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white p-4 text-sm font-medium text-foreground transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                    aria-label="Add more selected images"
                                                >
                                                    <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-600">
                                                        +
                                                    </span>
                                                    <span>Add more</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {isImageUploadAllowed && selectedCount > 0 && (
                                    <>
                                        {initialUploadAdvice}
                                        <button
                                            type="button"
                                            onClick={handleUploadClick}
                                            disabled={
                                                isReadOnly ||
                                                !isImageUploadAllowed ||
                                                entry?.networkStatus === "Stock Movement Initiated" ||
                                                selectedCount === 0 ||
                                                isUploading ||
                                                !isInitialUploadMinimumMet
                                            }
                                            className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                            data-testid="button-upload-ftr-images"
                                        >
                                            {uploadButtonLabel}
                                        </button>
                                    </>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Dialog open={showUploadConfirmation} onOpenChange={(open) => setShowUploadConfirmation(open)}>
                <DialogContent className="sm:max-w-md" data-testid="dialog-upload-ftr-confirmation">
                    <DialogHeader>
                        <DialogTitle>Upload confirmation</DialogTitle>
                        <DialogDescription>
                            Uploading image is irreversible, please ensure the image being uploaded includes Front, Back, and EAN image. Are you sure you want to upload it?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowUploadConfirmation(false)}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={handleConfirmUpload} disabled={isUploading}>
                            Upload
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

