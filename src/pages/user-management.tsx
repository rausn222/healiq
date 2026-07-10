import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { Users, Search, Plus, ShieldCheck, LoaderCircle, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { BusinessGroup, PortalUser } from "@/lib/users-data";
import { NetworkEntry } from "@shared/schema";
import { ReassignmentDialog } from "@/components/reassignment-dialog";
import { FILTER_ROLES, PendingChange, Role, ROLE_CONFIG, ROLES, SubTab, UserFormState } from "@shared/types/user";
import { AvatarInitials, renderActions, renderBusinessGroup, renderRoles, renderStatus, StatCard, userHasRole } from "@/helpers/user-management/user-management-helper";
import RolesPermissionsTab from "@/components/subcomponents/RolesPermissionTab";
import UserDialog from "@/components/subcomponents/UserDialog";
import { applicationRole } from "@/lib/constants";
import { REASSIGN_TRIGGER, ReassignTrigger } from "@shared/types/reassignment-dialog";


function resolveReassignTrigger(roleChanged: boolean, suRoleChanged: boolean): ReassignTrigger {
  return roleChanged || suRoleChanged ? REASSIGN_TRIGGER.roleChange : REASSIGN_TRIGGER.bgChange;
}

export function UserManagementContent() {
  const { toast } = useToast();
  const [subTab, setSubTab] = useState<SubTab>("users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "All">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [showDialog, setShowDialog] = useState<"add" | "edit" | "activate" | "deactivate" | null>(null);
  const [editTarget, setEditTarget] = useState<PortalUser | null>(null);
  const { userDataFinal, addUserMutation, loading, reassignMutation, allEntries, updateUserMutation, deleteUserMutation, setSelectedUser, } = useUserManagementEntries();
  const { bgData, userData } = useNetworkEntries();
  const currentUserEmail: string | undefined = userData?.data?.email;
  const bgDatas = bgData?.data?.filter((s: any) => s.parent_group === null).map((s: any) => s.short_description);

  const finalUsers: PortalUser[] = useMemo(() => {
    return userDataFinal.map((u: any) => ({
      id: String(u.user_id),
      name: u.full_name || u.azure_oid || "Unknown User",
      email: u.email ?? "—",
      role: u.effective_role || u.roles?.[0]?.role_name || applicationRole.viewer,
      roles: u.roles,
      department: (u.business_groups?.map((bg: any) => bg.bg).sort().join(", ")) || (u.bg ?? "—"),
      departments: (u.business_groups?.map((bg: any) => bg.bg) || []).sort(),
      isActive: Boolean(u.is_active),
      createdAt: u.created_at,
      bg_lead: (u.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg).sort().join(", ")) || u.bg_lead || "—",
      business_groups: u.business_groups || [],
    }));
  }, [userDataFinal]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return finalUsers.filter((u: PortalUser) => {
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q);
      const matchRole = roleFilter === "All" || (roleFilter !== "All" && userHasRole(u, roleFilter));
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" ? u.isActive : !u.isActive);
      return matchSearch && matchRole && matchStatus;
    });
  }, [search, roleFilter, statusFilter, finalUsers]);

  const stats = useMemo(() => {
    const active = finalUsers.filter((u) => u.isActive).length;
    const byRole = ROLES.reduce(
      (acc, r) => ({ ...acc, [r]: finalUsers.filter((u) => userHasRole(u, r)).length }),
      {} as Record<Role, number>
    );
    return { total: finalUsers.length, active, inactive: finalUsers.length - active, byRole };
  }, [finalUsers]);

  /* ── Reassignment dialog state ─────────────────────────────── */
  const [reassignState, setReassignState] = useState<{
    open: boolean;
    pending: PendingChange | null;
    affectedEntries: NetworkEntry[];
    availablePlanners: PortalUser[];
    trigger: ReassignTrigger;
    userName: string;
    onComplete?: () => void;   // called after successful reassignment + action
    onCancel?: () => void;     // called when reassign dialog is dismissed (resets UserDialog)
    keepBgs?: string[];        // NP's new BGs — entries in these stay with the user, not reassigned
  }>({ open: false, pending: null, affectedEntries: [], availablePlanners: [], trigger: REASSIGN_TRIGGER.deactivation, userName: "" });

  const openEdit = (user: PortalUser) => {
    setEditTarget(user);
    setSelectedUser(user);
    setShowDialog("edit");
  };

  /** Entries assigned to a user that are NOT yet "Network Transition Complete" */
  const openActivate = (user: PortalUser) => {
    setEditTarget(user);
    setSelectedUser(user);
    setShowDialog("activate");
  };

  const openDeactivate = (user: PortalUser) => {
    setEditTarget(user);
    setSelectedUser(user);
    setShowDialog("deactivate");
  };

  /** Available planners for reassignment — same BG (or parent BG), active NPs, not the user themselves */
  const getAvailablePlanners = (bg: string, excludeName: string): PortalUser[] => {
    console.log(bg, excludeName);
    // Parse the bg string (could be "B&W, FOODS, OTHERS" or just "B&W")
    const bgArray = bg.split(",").map((b) => b.trim()).filter(Boolean);

    // Expand with parent BGs so planners assigned to a parent BG are included
    // when the CBU's BG is a child BG.
    const masterBgList: any[] = bgData?.data || [];
    const expandedBgArray = [...bgArray];
    bgArray.forEach((b) => {
      const bgItem = masterBgList.find((item: any) => item.short_description === b || item.name === b);
      if (bgItem?.parent_group) {
        const parentItem = masterBgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group));
        if (parentItem?.short_description && !expandedBgArray.includes(parentItem.short_description)) {
          expandedBgArray.push(parentItem.short_description);
        }
      }
    });

    return finalUsers.filter((p) => {
      // Must be active
      if (!p.isActive) return false;

      // Exclude the user being edited
      if (p.name === excludeName) return false;

      // Super Users are always available regardless of BG
      const isSuperUser = p.roles && Array.isArray(p.roles) && p.roles.some((r: any) => r.role_name === applicationRole.superUser);
      if (isSuperUser) return true;

      // Must have at least one matching BG (child or parent)
      if (!p.departments || p.departments.length === 0) return false;
      if (!expandedBgArray.some((userBg) => p.departments?.includes(userBg))) return false;

      // Must have Network Planner role (check roles array, which is more reliable for multi-role users)
      const hasNP = p.roles && Array.isArray(p.roles) && p.roles.some((r: any) => r.role_name === applicationRole.networkPlanner);
      if (hasNP) return true;

      // Fallback: also check if main role is Network Planner
      return p.role === applicationRole.networkPlanner;
    });
  };

  /* Helper: Create a promise for updating a replacement BG lead user */
  const createReplacementPromise = (bg: string, replacementBgLeads: Record<string, string>) => {
    const replacementUserName = replacementBgLeads[bg];
    if (!replacementUserName) return Promise.resolve();

    const replacementUser = finalUsers.find((u) => u.name === replacementUserName);
    if (!replacementUser) return Promise.resolve();

    const replacementRoles = replacementUser.roles?.map((r: any) => r.role_name) || [replacementUser.role] || [];
    const replacementBusinessGroups = (replacementUser.business_groups || []).map((bg_item: any) => ({
      bg: bg_item.bg,
      bg_lead: bg_item.bg === bg,
    }));

    if (!replacementBusinessGroups.some((bg_item) => bg_item.bg === bg)) {
      replacementBusinessGroups.push({ bg, bg_lead: true });
    }

    return new Promise<void>((resolve, reject) => {
      updateUserMutation.mutate(
        {
          id: replacementUser.id,
          full_name: replacementUser.name,
          role: replacementRoles,
          business_groups: replacementBusinessGroups,
        },
        {
          onSuccess: () => resolve(),
          onError: (error: any) => reject(new Error(error?.message || "Failed to update replacement user")),
        }
      );
    });
  };

  /* Helper: Handle successful completion of replacement updates */
  const handleReplacementSuccess = (form: UserFormState, onComplete: () => void) => {
    const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
    toast({
      title: "User updated",
      description: `${form.name}'s details have been updated${bgText}.`,
      className: "bg-emerald-400 text-white border-emerald-500"
    });
    setEditTarget(null);
    setShowDialog(null);
    onComplete();
  };

  /* Helper: Handle failure in replacement updates */
  const handleReplacementError = (onComplete: () => void) => {
    toast({
      title: "Warning",
      description: "User updated but there was an issue updating BG lead assignments.",
      variant: "destructive",
    });
    setEditTarget(null);
    setShowDialog(null);
    onComplete();
  };

  /* Low-level apply for edit (no trigger checks) */
  const handleEditApply = (form: UserFormState, onComplete: () => void,
    options?: {
      allRemovedBgLeads?: string[];
      replacementBgLeads?: Record<string, string>;
      isDeactivate?: boolean;
      isActivate?: boolean;
    }) => {
    if (!editTarget) return;

    const {
      allRemovedBgLeads = [],
      replacementBgLeads = {},
      isDeactivate = false,
      isActivate = false,
    } = options || {};

    const id = editTarget.id;

    const roles = [form.role];
    if (form.admin) roles.push(applicationRole.admin);

    const businessGroups = form.departments.map((bg) => ({
      bg,
      bg_lead: form.bg_lead_for.includes(bg),
    }));

    /* Final mutation: delete (deactivate) or update (edit) */
    const applyFinalMutation = () => {
      if (isDeactivate) {
        deleteUserMutation.mutate(
          { id },
          {
            onSuccess: () => {
              toast({
                title: "User deactivated",
                description: `${form.name} has been deactivated.`,
                className: "bg-emerald-400 text-white border-emerald-500",
              });
              setEditTarget(null);
              setShowDialog(null);
              onComplete();
            },
            onError: (error: any) => {
              toast({
                title: "Error deactivating user",
                description: error.response?.data?.detail || error.message || "Failed to deactivate user",
                variant: "destructive",
              });
              onComplete();
            },
          }
        );
      } else {
        updateUserMutation.mutate(
          { id, full_name: form.name, role: roles, business_groups: businessGroups, ...(isActivate ? { is_active: true } : {}) },
          {
            onSuccess: () => {
              const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
              toast({
                title: "User updated",
                description: `${form.name}'s details have been updated${bgText}.`,
                className: "bg-emerald-400 text-white border-emerald-500",
              });
              setEditTarget(null);
              setShowDialog(null);
              onComplete();
            },
            onError: (error: any) => {
              toast({
                title: "Error updating user",
                description: error.response?.data?.detail || error.message || "Failed to update user",
                variant: "destructive",
              });
              onComplete();
            },
          }
        );
      }
    };

    if (allRemovedBgLeads.length > 0) {
      /* First update BG lead replacements, then apply the final mutation */
      if (isDeactivate) {
        /* Deactivate with BG lead replacements: update replacements first, then delete */
        const replacementPromises = allRemovedBgLeads.map((bg) => createReplacementPromise(bg, replacementBgLeads));
        Promise.all(replacementPromises)
          .then(() => applyFinalMutation())
          .catch(() => handleReplacementError(onComplete));
      } else {
        updateUserMutation.mutate(
          { id, full_name: form.name, role: roles, business_groups: businessGroups, ...(isActivate ? { is_active: true } : {}) },
          {
            onSuccess: () => {
              const replacementPromises = allRemovedBgLeads.map((bg) => createReplacementPromise(bg, replacementBgLeads));
              Promise.all(replacementPromises)
                .then(() => handleReplacementSuccess(form, onComplete))
                .catch(() => handleReplacementError(onComplete));
            },
            onError: (error: any) => {
              toast({
                title: "Error updating user",
                description: error.response?.data?.detail || error.message || "Failed to update user",
                variant: "destructive",
              });
              onComplete();
            },
          }
        );
      }
    } else {
      applyFinalMutation();
    }
  };


  /* Reassignment dialog handlers */
  const handleReassignCancel = () => {
    /* Cancel — close the reassign dialog WITHOUT applying the pending action.
       Call onCancel (= UserDialog's handleMutationComplete) to reset isSaving
       so the UserDialog becomes interactive again. */
    const { onCancel } = reassignState;
    setReassignState((s) => ({ ...s, open: false, pending: null, onComplete: undefined, onCancel: undefined }));
    if (onCancel) onCancel();
  };

  const handleReassignConfirm = async (assignments: Record<string, string>) => {
    try {
      // Build payload: [{ new_assinged_person_name, new_assinged_person_email, cbu_id }]
      const payload = reassignState.affectedEntries
        .map((entry: any) => {
          const cbuId = entry.cbu_id;
          const plannerName = assignments[cbuId];
          if (!plannerName) return null;

          // Find the planner in availablePlanners to get their email
          const planner = reassignState.availablePlanners.find((p) => p.name === plannerName);
          if (!planner) {
            return null;
          }

          return {
            new_assinged_person_name: planner.name,
            new_assinged_person_email: planner.email,
            cbu_id: cbuId,
          };
        })
        .filter(Boolean);

      if (payload.length === 0) {
        // If all entries were in keepBgs (NP's own BGs), no API call needed — just proceed
        if (reassignState.keepBgs?.length) {
          toast({
            title: "Role updated",
            description: "All assigned CBUs are in your new Network Planner BG — no reassignment needed.",
            className: "bg-emerald-400 text-white border-emerald-500",
          });
          const { onComplete } = reassignState;
          setReassignState((s) => ({ ...s, open: false, pending: null }));
          if (onComplete) onComplete();
          return;
        }
        toast({
          title: "No valid assignments",
          description: "Please check that all planners are correctly assigned.",
          variant: "destructive",
        });
        return;
      }

      await reassignMutation.mutateAsync(payload);
      toast({
        title: "CBUs reassigned",
        description: "All entries have been successfully reassigned.",
        className: "bg-emerald-400 text-white border-emerald-500",
      });
      const { onComplete } = reassignState;
      setReassignState((s) => ({ ...s, open: false, pending: null }));
      if (onComplete) onComplete();
    } catch (error: any) {
      toast({
        title: "Error reassigning entries",
        description: error.response?.data?.detail || error.message || "Failed to reassign entries",
        variant: "destructive",
      });
    }
  };


  /* Find all existing BG leads for a given BG (excluding the user being edited) */
  const getExistingBgLead = (bg: BusinessGroup): PortalUser[] =>
    finalUsers.filter((u) => {
      if (u.id === editTarget?.id) return false;
      if (typeof u.bg_lead === "string") {
        return u.bg_lead !== "—" && u.bg_lead.includes(bg);
      }
      return u.bg_lead;
    });

  const handleAdd = (form: UserFormState, onComplete: () => void) => {
    // Build roles array
    const roles = [form.role];
    if (form.admin) {
      roles.push(applicationRole.admin);
    }

    // Build business_groups array
    const businessGroups = form.departments.map((bg) => ({
      bg,
      bg_lead: form.bg_lead_for.includes(bg),
    }));

    addUserMutation.mutate(
      {
        data: {
          azure_oid: "",
          email: form.email.trim(),
          full_name: form.name.trim(),
          role: roles,
          business_groups: businessGroups,
        }
      },
      {
        onSuccess: () => {
          const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
          toast({
            title: "User added",
            description: `${form.name.trim()} added as ${form.role}${bgText}.`,
          });
          setShowDialog(null);
          onComplete();
        },
        onError: (error) => {
          toast({
            title: "Error adding user",
            description: error instanceof Error ? error.code : "An error occurred",
            variant: "destructive",
          });
          onComplete();
        }
      }
    );
  };

  const handleEdit = (
    form: UserFormState,
    onComplete: () => void,
    allRemovedBgLeads: string[] = [],
    replacementBgLeads: Record<string, string> = {},
    isDeactivate = false,
    isActivate = false
  ) => {
    if (!editTarget) {
      onComplete();
      return;
    }

    const getUniqueBgs = (entries: any[]) =>
      Array.from(new Set(entries.map(e => e.business_group).filter(Boolean))).join(",");

    const triggerReassignment = ({
      type,
      affectedEntries,
      trigger,
      pending,
      completeHandler,
      keepBgs,
    }: {
      type: "edit" | "deactivate";
      affectedEntries: any[];
      trigger: ReassignTrigger;
      pending: any;
      completeHandler: () => void;
      keepBgs?: string[];
    }) => {
      // For planner availability, only look at BGs that need reassignment (not keepBgs)
      const requiredEntries = keepBgs?.length
        ? affectedEntries.filter((e: any) => !keepBgs.includes(e.business_group))
        : affectedEntries;
      const bgs = getUniqueBgs(requiredEntries.length > 0 ? requiredEntries : affectedEntries);
      const planners = getAvailablePlanners(bgs, editTarget.name);

      setReassignState({
        open: true,
        pending,
        affectedEntries,
        availablePlanners: planners,
        trigger,
        userName: editTarget.name,
        onComplete: completeHandler,
        onCancel: onComplete,
        keepBgs,
      });
    };

    /* -------------------- DEACTIVATE FLOW -------------------- */
    if (isDeactivate) {
      if (allEntries.length > 0) {
        triggerReassignment({
          type: "deactivate",
          affectedEntries: allEntries,
          trigger: REASSIGN_TRIGGER.deactivation,
          pending: { type: "deactivate", userId: editTarget.id },
          completeHandler: () =>
            handleEditApply(form, onComplete, { allRemovedBgLeads, replacementBgLeads, isDeactivate: true, isActivate }),
        });
        return;
      }

      handleEditApply(form, onComplete, { allRemovedBgLeads, replacementBgLeads, isDeactivate: true, isActivate });
      return;
    }

    /* -------------------- EDIT FLOW -------------------- */
    const primaryRole = editTarget.roles
      ?.find((r: any) => r.role_name !== applicationRole.admin)
      ?.role_name as Role;
    const wasNP = primaryRole === applicationRole.networkPlanner;
    const wasSU = primaryRole === applicationRole.superUser;
    const roleChanged = wasNP && form.role !== applicationRole.networkPlanner;
    const suRoleChanged = wasSU && form.role !== applicationRole.superUser;
    const oldDepts: string[] = [editTarget.department].filter((d): d is string => Boolean(d));
    const bgRemoved = wasNP && oldDepts.some(dept => !form.departments.includes(dept));
    // NP → SU: no reassignment — Super User can manage all CBUs
    const needsReassignment =
      (wasNP && form.role !== applicationRole.superUser && (roleChanged || bgRemoved)) || (wasSU && suRoleChanged);

    if (!needsReassignment) {
      handleEditApply(form, onComplete, { allRemovedBgLeads, replacementBgLeads, isActivate });
      return;
    }

    // For SU → NP: show ALL entries but mark NP's own BGs as "keepBgs" (no reassignment needed for those).
    // For SU → other roles: all entries need reassignment.
    // For NP → role/BG change: only entries outside new departments need reassignment.
    const affectedEntries = suRoleChanged
      ? [...(allEntries as any[])]
      : (allEntries as any[]).filter(
        (entry: { business_group: string }) =>
          !form.departments.includes(entry.business_group)
      );
    const bgList: any[] = bgData?.data || [];

    // For each CBU entry, check if it stays with the NP:
    // — direct match: entry's BG is one of the NP's selected BGs
    // — child match: find the entry's BG in bgList, then look up its parent by ID,
    //                and check if that parent is one of the NP's selected BGs
    const isEntryCovered = (entryBg: string): boolean => {
      if (form.departments.includes(entryBg)) return true;
      const bgItem = bgList.find((b: any) => b.short_description === entryBg || b.name === entryBg);
      
      if (!bgItem?.parent_group) return false;
      const parentBg = bgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group));
      return !!(parentBg && (form.departments.includes(parentBg.short_description) || form.departments.includes(parentBg.name)));
    };

    // keepBgs = business_group values of entries that stay with the NP
    const keepBgs = (suRoleChanged && form.role === applicationRole.networkPlanner && form.departments.length > 0)
      ? [...new Set(affectedEntries.filter((e: any) => isEntryCovered(e.business_group)).map((e: any) => e.business_group))]
      : undefined;

    const allCovered = keepBgs != null && affectedEntries.every((e: any) => isEntryCovered(e.business_group));

    if (affectedEntries.length === 0 || allCovered) {
      handleEditApply(form, onComplete, { allRemovedBgLeads, replacementBgLeads, isActivate });
      return;
    }

    const trigger = resolveReassignTrigger(roleChanged, suRoleChanged);

    triggerReassignment({
      type: "edit",
      affectedEntries,
      trigger,
      pending: {
        type: "edit",
        form,
        removedBgLeads: allRemovedBgLeads,
        replacementBgLeads,
      },
      completeHandler: () => handleEditApply(form, onComplete, { allRemovedBgLeads, replacementBgLeads, isActivate }),
      keepBgs,
    });
  };

  return (<>
    {loading ? (<div className="min-h-screen bg-background">
      <main className="max-w-[1200px] mx-auto px-6 py-8">
        <div className="flex items-center justify-center h-screen">
          <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
        </div>
      </main>
    </div>) : (<div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">User Management</h2>
            <p className="text-sm text-muted-foreground">Manage users and assign roles</p>
          </div>
        </div>
        {subTab === "users" && (
          <Button
            onClick={() => setShowDialog("add")}
            data-testid="button-add-user"
            className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add User
          </Button>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Users" value={stats.total} color="from-[#1f36c7] to-[#0d8ecf]" testId="stat-total-users" />
        <StatCard label="Active" value={stats.active} color="from-emerald-500 to-emerald-600" testId="stat-active-users" />
        <StatCard label="Inactive" value={stats.inactive} color="from-slate-400 to-slate-500" testId="stat-inactive-users" />
        <StatCard label="Roles" value={new Set(finalUsers.map(u => u.role)).size} color="from-purple-500 to-purple-600" testId="stat-roles-count" />
      </div>

      {/* Sub-tab strip */}
      <div className="flex items-center gap-1 border-b">
        {([
          { id: "users" as SubTab, label: "Users", icon: Users },

          { id: "roles" as SubTab, label: "Roles & Permissions", icon: ShieldCheck },
        ]).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            data-testid={`tab-${id}`}
            onClick={() => setSubTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              subTab === id
                ? "border-[#1f36c7] text-[#1f36c7]"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {subTab === "users" && (
        <div className="space-y-4">
          {/* Role filter chips */}
          <div className="flex flex-wrap gap-2">
            {FILTER_ROLES.map((role) => (
              <button
                key={role}
                data-testid={`chip-role-${role}`}
                onClick={() => setRoleFilter(roleFilter === role ? "All" : role)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                  roleFilter === role
                    ? cn(ROLE_CONFIG[role].bg, ROLE_CONFIG[role].color, "border-current")
                    : "bg-background text-muted-foreground border-border hover:bg-muted"
                )}
              >
                <span>{role}</span>
                <span className={cn(
                  "rounded-full px-1.5 py-0 text-[10px] font-bold",
                  roleFilter === role ? ROLE_CONFIG[role].bg : "bg-muted"
                )}>
                  {stats.byRole[role]}
                </span>
              </button>
            ))}
            {roleFilter !== "All" && (
              <button
                onClick={() => setRoleFilter("All")}
                className="text-xs text-muted-foreground hover:text-foreground underline"
                data-testid="link-clear-role-filter"
              >
                Clear filter
              </button>
            )}
          </div>

          {/* Search + status filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search name, email, business group…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9"
                data-testid="input-user-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-36 h-9" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground ml-auto" data-testid="text-user-count">
              {filtered.length} of {finalUsers.length} users
            </span>
          </div>

          {/* User Table */}
          <div className="rounded-lg border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-[260px]">User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Business Group</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                      No users match your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((user: PortalUser) => (
                    <TableRow
                      key={user.id}
                      className={cn("transition-colors", !user.isActive && "opacity-60")}
                      data-testid={`row-user-${user.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <AvatarInitials name={user.name} isActive={user.isActive} />
                          <div>
                            <p className="font-medium text-sm leading-tight" data-testid={`text-user-name-${user.id}`}>
                              {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid={`text-user-email-${user.id}`}>
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>{renderRoles(user)}</TableCell>

                      <TableCell>{renderBusinessGroup(user)}</TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>

                      <TableCell className="text-center">
                        {renderStatus(user)}
                      </TableCell>

                      <TableCell className="text-right">
                        {renderActions(user, currentUserEmail, openEdit, openDeactivate, openActivate)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Roles & Permissions tab */}
      {subTab === "roles" && <RolesPermissionsTab />}

      {/* Dialogs */}
      {showDialog === "add" && (
        <UserDialog
          open
          mode="add"
          onClose={() => setShowDialog(null)}
          onSave={handleAdd}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
        />
      )}
      {showDialog === "edit" && editTarget && (
        <UserDialog
          open
          mode="edit"
          editingUserId={editTarget.id}
          onClose={() => { setShowDialog(null); setEditTarget(null); }}
          onSave={handleEdit}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
          initial={{
            name: editTarget.name,
            email: editTarget.email,
            role:
              ((editTarget.roles
                ?.find((r: any) => r.role_name !== applicationRole.admin)
                ?.role_name as Role)
                || applicationRole.viewer),
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: editTarget.roles?.some((r: any) => r.role_name === applicationRole.admin) || false,
          }}
        />
      )}
      {showDialog === "activate" && editTarget && (
        <UserDialog
          open
          mode="activate"
          editingUserId={editTarget.id}
          onClose={() => { setShowDialog(null); setEditTarget(null); }}
          onSave={handleEdit}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
          initial={{
            name: editTarget.name,
            email: editTarget.email,
            role: applicationRole.viewer,
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: false,
          }}
        />
      )}
      {showDialog === "deactivate" && editTarget && (
        <UserDialog
          open
          mode="deactivate"
          editingUserId={editTarget.id}
          onClose={() => { setShowDialog(null); setEditTarget(null); }}
          onSave={handleEdit}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
          initial={{
            name: editTarget.name,
            email: editTarget.email,
            role: ((editTarget.roles?.find((r: any) => r.role_name !== applicationRole.admin)?.role_name as Role) || applicationRole.viewer),
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: editTarget.roles?.some((r: any) => r.role_name === applicationRole.admin) || false,
          }}
        />
      )}

      {/* Reassignment dialog — shown when a NP's role/BG changes or they are deactivated */}
      <ReassignmentDialog
        open={reassignState.open}
        onCancel={handleReassignCancel}
        onConfirm={handleReassignConfirm}
        affectedEntries={reassignState.affectedEntries}
        availablePlanners={reassignState.availablePlanners}
        trigger={reassignState.trigger}
        userName={reassignState.userName}
        isPending={reassignMutation.isPending}
        keepBgs={reassignState.keepBgs}
      />
    </div >)
    }</>
  );
}
