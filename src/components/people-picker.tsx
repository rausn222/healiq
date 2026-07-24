import { useState, useRef, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { ChevronDown, Search, X, UserCircle } from "lucide-react";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useQuery } from "@tanstack/react-query";

/* ───────────────────────────────────────── helpers */

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = [
    "from-[#1f36c7] to-[#0d8ecf]",
    "from-[#0d8ecf] to-[#00b0d7]",
    "from-[#1f36c7] to-[#00b0d7]",
    "from-[#2a4dd6] to-[#0d8ecf]",
    "from-[#0d6eb0] to-[#00b0d7]",
  ];

  let hash = 0;

  for (const char of name) {
    const codePoint = char.codePointAt(0);
    if (codePoint === undefined) continue;

    hash = codePoint + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}

/* ───────────────────────────────────────── types */

interface PeoplePickerProps {
  value: string | null | undefined;
  onChange: (value: string) => void;
  testId?: string;
  disabled?: boolean;
  businessGroup?: string | null;
}

/* ───────────────────────────────────────── component */

export function PeoplePicker({
  value,
  onChange,
  testId,
  disabled = false,
  businessGroup,
}: Readonly<PeoplePickerProps>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { userDataFinal } = useUserManagementEntries();
  const { data: bgData } = useQuery<any>({ queryKey: ["api", "v1", "master-data", "business-groups", "all"] });

  /* ───────────────────── Normalize users from backend */

  const finalUsers = useMemo(() => {
    return userDataFinal.map((u: any) => ({
      id: String(u.user_id),
      name: u.full_name || u.azure_oid || "Unknown User",
      email: u.email ?? "—",
      roles: u.roles ?? [],
      businessGroups: u.business_groups ?? [],
      isActive: Boolean(u.is_active),
    }));
  }, [userDataFinal]);

  /* ───────────────────── outside click close */

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ───────────────────── search filter */

  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    return finalUsers.filter((u: any) => {
      return (
        u.name.toLowerCase().includes(q) ||
        u.businessGroups.some((bg: any) =>
          bg.bg.toLowerCase().includes(q)
        )
      );
    });
  }, [finalUsers, search]);

  /* ───────────────────── Network Planner + BG filter (with parent BG support) */

  const networkPlannerFiltered = useMemo(() => {
    // Resolve parent BG short_description if businessGroup is a child BG
    const bgList: any[] = bgData?.data || [];
    const bgItem = businessGroup
      ? bgList.find((b: any) => b.short_description === businessGroup || b.name === businessGroup)
      : null;
    const parentBgItem = bgItem?.parent_group
      ? bgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group))
      : null;
    const parentBG: string | null = parentBgItem?.short_description || null;

    return filtered.filter((u: any) => {
      // Exclude inactive users
      if (!u.isActive) return false;

      const isNetworkPlanner = u.roles.some(
        (r: any) => r.role_name === "Network Planner"
      );
      const isSuperUser = u.roles.some(
        (r: any) => r.role_name === "Super User"
      );

      // Match if user belongs to the selected BG or its parent BG
      const matchesBG =
        !businessGroup ||
        u.businessGroups.some(
          (bg: any) => bg.bg === businessGroup || (parentBG && bg.bg === parentBG)
        );

      return (isNetworkPlanner || isSuperUser) && (isSuperUser || matchesBG);
    });
  }, [filtered, businessGroup, bgData]);

  const selectedMember = finalUsers.find((u: any) => u.name === value);

  /* ───────────────────────────────────────── UI */

  return (
    <div className="relative" ref={containerRef} data-testid={testId}>
      {/* ── Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setOpen(!open);
            setSearch("");
          }
        }}
        data-testid="button-people-picker-toggle"
        className="w-full flex items-center gap-2 border rounded-md px-3 py-2 text-sm bg-background hover:bg-muted/30 transition-colors text-left disabled:opacity-60"
      >
        {value && selectedMember ? (
          <>
            <div
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${getAvatarColor(
                value
              )} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
            >
              {getInitials(value)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{value}</p>
              <p className="text-[10px] text-muted-foreground truncate">
                {selectedMember.roles
                  .map((r: any) => r.role_name)
                  .join(", ")}
              </p>
            </div>
          </>
        ) : (
          <>
            <UserCircle className="h-5 w-5 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground flex-1">
              Select a person...
            </span>
          </>
        )}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      {/* ── Dropdown */}
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-background border rounded-lg shadow-lg overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                ref={inputRef}
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or business group..."
                className="pl-8 h-8 text-xs"
                data-testid="input-people-search"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="max-h-52 overflow-y-auto py-1">
            {networkPlannerFiltered.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">
                No matching team members
              </p>
            ) : (
              networkPlannerFiltered.map((member: any) => {
                const isSelected = member.name === value;

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      onChange(member.name);
                      setOpen(false);
                      setSearch("");
                    }}
                    data-testid={`option-person-${member.name
                      .toLowerCase()
                      .replaceAll(/\s/g, "-")}`}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-muted/50 transition-colors ${isSelected ? "bg-primary/5" : ""
                      }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarColor(
                        member.name
                      )} flex items-center justify-center text-white text-[11px] font-bold shrink-0`}
                    >
                      {getInitials(member.name)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {member.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {member.roles
                          .map((r: any) => r.role_name)
                          .join(", ")}{" "}
                        ·{" "}
                        {member.businessGroups
                          .map((bg: any) => bg.bg)
                          .join(", ")}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <svg
                          className="h-3 w-3 text-primary"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}