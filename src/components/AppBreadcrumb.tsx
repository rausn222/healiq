import { Link, useLocation } from "wouter";

interface IBreadcrumb {
  module?: "Network Planning" | "Paid Bible" | "Admin";
}

interface Crumb {
  label: string;
  href?: string | null;
};


export const BREADCRUMB_LABELS: Record<string, string> = {
  home: "Home",
  edit: "Edit",
  users: "Users",
  settings: "Settings",
  admin: "Admin",
  reports: "Reports",
  dashboard: "Dashboard",
  "my-queue": "My Queue",
  overview: "Overview",
  "network-updates": "Network Updates",
  "service-requests": "Service Requests",
  "notifications": "Notifications",
};

export function AppBreadcrumb({module}:IBreadcrumb) {
  const [location] = useLocation();

  const segments = location
    .split("/")
    .filter(Boolean)
    .filter(segment => !/^\d+$/.test(segment));

  const crumbs: Crumb[] = [
    { label: "Home", href: "/home" },
    ...(module ? [{ label: module }] : []),
    ...segments.flatMap((segment, index) => {
      const breadcrumbsForSegment = [];

      // If this segment is "edit", prepend "Network Planning"
      if (segment === "edit") {
        // breadcrumbsForSegment.push({ label: "Network Planning", href: "/dashboard" });
        breadcrumbsForSegment.push({ label: segment });
        return breadcrumbsForSegment;
      }

      const href = "/" + segments.slice(0, index + 1).join("/");
      const label =
        BREADCRUMB_LABELS[segment] ??
        segment.replaceAll('-', " ");

      breadcrumbsForSegment.push({ label, href });
      return breadcrumbsForSegment;
    }),
  ];

  return (
    <div className="bg-white border-b border-border">
      <div className="px-6 py-2 flex items-center gap-2">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <div key={crumb.label} className="flex items-center gap-2">
              {isLast || crumb.label === "Edit" || !crumb.href ? (
                <span
                  className="text-xs font-medium"
                  data-testid="text-breadcrumb-current"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href ?? null}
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
