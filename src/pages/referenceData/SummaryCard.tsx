import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function SummaryCard({
    icon,
    title,
    count,
    loading,
}: Readonly<{
    icon: React.ReactNode;
    title: string;
    count: number;
    loading: boolean;
}>) {
    return (
        <Card>
            <CardContent className="flex items-center gap-2 sm:gap-4 p-3 sm:p-5">
                <div className="bg-muted rounded-md p-2 sm:p-3 flex-shrink-0">{icon}</div>
                <div className="min-w-0">
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{title}</p>
                    {loading ? (
                        <Skeleton className="h-6 sm:h-7 w-8 sm:w-10 mt-1" />
                    ) : (
                        <p className="text-lg sm:text-2xl font-bold truncate">{count}</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

export { SummaryCard };
