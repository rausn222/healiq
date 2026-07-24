import { Link, useLocation } from "wouter";
import { type TModule, INavItem } from "@shared/types/header";
import { BREADCRUMB_LABELS } from "@/constants/header";


export function AppBreadcrumb({ module }: { readonly module?: TModule }) {
  const [location] = useLocation();

  const segments = location
    .split("/")
    .filter(Boolean)
    .filter(segment => !/^\d+$/.test(segment));

  const crumbs: INavItem[] = [
    { label: "Home", path: "/home" },
    ...(module ? [{ label: module, path: module === "Network Planning" ? "/dashboard" : undefined }] : []),
    ...segments.flatMap((segment, index) => {
      const breadcrumbsForSegment = [];

      // If this segment is "edit", prepend "Network Planning"
      if (segment === "edit") {
        breadcrumbsForSegment.push({ label: segment });
        return breadcrumbsForSegment;
      }

      const path = "/" + segments.slice(0, index + 1).join("/");
      const label =
        BREADCRUMB_LABELS[segment] ??
        segment.replaceAll('-', " ");

      breadcrumbsForSegment.push({ label, path });
      return breadcrumbsForSegment;
    }),
  ];

  return (
    <div data-testid="breadcrumb" className="bg-white border-b border-border">
      <div className="px-6 py-2 flex items-center gap-2">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <div key={crumb.label} className="flex items-center gap-2">
              {isLast || crumb.label === "Edit" || !crumb.path ? (
                <span
                  className="text-xs font-medium"
                  data-testid="text-breadcrumb-current"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.path ?? null}
                  className="text-xs text-muted-foreground hover:text-foreground"
                  data-testid="text-breadcrumb"
                >
                  {crumb.label}
                </Link>
              )}

              {!isLast && (
                <span className="text-xs text-muted-foreground">/</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
