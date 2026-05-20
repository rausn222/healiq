import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";


interface IPagination {
    page: number;
    pageSize: number;
    totalPages: number;
    totalRecords: number;
    handlePageChange: (page: number) => void;
}


const getVisiblePages = (page: number, totalPages: number) => {
    const maxVisible = 3;
    let start = Math.max(1, page - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);
    // shift start back if we're at the end
    start = Math.max(1, end - maxVisible + 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
};


const Pagination = ({ page, pageSize, totalPages, totalRecords, handlePageChange }: IPagination) => {

    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, totalRecords);
    const visiblePages = getVisiblePages(page, totalPages);

    return (
        <div className="flex items-center justify-between gap-2 mt-4 px-1">
            <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                {`Showing ${start} - ${end} of ${totalRecords}`}
            </p>
            <div className="flex items-center gap-1">
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    data-testid="button-prev-page"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                {visiblePages.map((i) => (
                    <Button
                        key={i}
                        size="sm"
                        variant={page === i ? "default" : "outline"}
                        onClick={() => handlePageChange(i)}
                    >
                        {i}
                    </Button>
                ))}
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    data-testid="button-next-page"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}

export default Pagination;