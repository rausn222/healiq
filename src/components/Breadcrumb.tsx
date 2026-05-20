import { Link, useLocation } from "wouter";


interface IBreadcrumb {
    module?: "Network Planning" | "Paid Bible" | "Admin Center";
}


interface Crumb {
    label: string;
    href?: string | null;
};


export const BREADCRUMB_LABELS: Record<string, string> = {
    dashboard: "Dashboard",
    edit: "Edit",
    "my-queue": "My Queue",
    overview: "Overview",
    "network-updates": "Network Updates",
    "service-requests": "Service Requests",
    "notifications": "Notifications",
    admin: "Admin",
};





const Breadcrumb = ({ module }: IBreadcrumb) => {
    const [location] = useLocation();
    const segments: string[] = location.split("/").filter(Boolean).filter(segment => !/^\d+$/.test(segment));

    const crumbs: Crumb[] = [
        { label: "Home", href: "/home" },
        ...(module ? [{ label: module }] : []),
        ...segments.flatMap((segment, index) => {
            const breadcrumbsForSegment = [];
            const href = "/" + segments.slice(0, index + 1).join("/");
            const label = BREADCRUMB_LABELS[segment] ?? null;

            if (segment === "edit") {
                breadcrumbsForSegment.push({ label: label });
                return breadcrumbsForSegment;
            }

            breadcrumbsForSegment.push({ label, href });
            return breadcrumbsForSegment;
        })
    ];




    return (
        <div className="bg-white border-b border-border">
            <div className="px-6 py-2 flex items-center gap-2">
                {crumbs.filter((crumb) => crumb !== null).map((crumb, index) => {
                    const isLast = index === crumbs.length - 1;
                    return (
                        <div key={crumb.label} className="flex items-center gap-2">
                            {crumb?.href && crumb.href ? (
                                <Link
                                    href={crumb.href ?? null}
                                    className="text-xs text-muted-foreground hover:text-foreground"
                                    data-testid="text-breadcrumb"
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span
                                    className="text-xs font-medium"
                                    data-testid="text-breadcrumb-current"
                                >
                                    {crumb.label}
                                </span>
                            )}

                            {!isLast && (
                                <span className="text-xs text-muted-foreground">/</span>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default Breadcrumb;