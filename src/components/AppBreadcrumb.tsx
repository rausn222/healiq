import { Link, useLocation } from "wouter";

export const BREADCRUMB_LABELS: Record<string, string> = {
  home: "Home",
  edit: "Edit",
  users: "Users",
  settings: "Settings",
  admin: "Admin",
  reports: "Reports",
  dashboard: "Network Planning",
  "my-queue": "My Queue",
  "network-visibility": "Network Visibility",
};

export function AppBreadcrumb() {
  const [location] = useLocation();

  const segments = location
    .split("/")
    .filter(Boolean)
    .filter(segment => !/^\d+$/.test(segment));

  const crumbs = [
    { label: "Home", href: "/home" },
    ...segments.flatMap((segment, index) => {
      const breadcrumbsForSegment = [];

      // If this segment is "edit", prepend "Network Planning"
      if (segment === "edit") {
        breadcrumbsForSegment.push({ label: "Network Planning", href: "/dashboard" });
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
          const isHome = crumb.label === "Home";

          return (
            <div key={crumb.label} className="flex items-center gap-2">
              {isLast || crumb.label === "Edit" ? (
                <span
                  className="text-xs font-medium"
                  data-testid="text-breadcrumb-current"
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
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
