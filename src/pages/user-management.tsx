import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger, } from "@/components/ui/tooltip";
import { Users, Search, Plus, CheckCircle2, XCircle, Pencil, ShieldCheck, LoaderCircle, ShieldMinus, LucideShieldCheck, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { BusinessGroup, PortalUser } from "@/lib/users-data";
import { NetworkEntry } from "@shared/schema";
import { ReassignmentDialog, ReassignTrigger } from "@/components/reassignment-dialog";
import { FILTER_ROLES, PendingChange, Role, ROLE_CONFIG, ROLES, SubTab, UserFormState } from "@shared/types/user";
import { AvatarInitials, BgLeadBadge, RoleBadge, StatCard, userHasRole } from "@/helpers/user-management/user-management-helper";
import RolesPermissionsTab from "@/components/subcomponents/RolesPermissionTab";
import UserDialog from "@/components/subcomponents/UserDialog";
import { applicationRole } from "@/lib/constants";

export function UserManagementContent() {
  const { toast } = useToast();
  const [subTab, setSubTab] = useState<SubTab>("users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "All">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [showDialog, setShowDialog] = useState<"add" | "edit" | "activate" | "deactivate" | null>(null);
  const [editTarget, setEditTarget] = useState<PortalUser | null>(null);
  const { userDataFinal, addUserMutation, loading, reassignMutation, allEntries, updateUserMutation, deleteUserMutation, setSelectedUser, } = useUserManagementEntries();
  const { bgData } = useNetworkEntries();
  const bgDatas = bgData?.data?.map((s: any) => s.short_description);

  const finalUsers: PortalUser[] = useMemo(() => {
    return userDataFinal.map((u: any) => ({
      id: String(u.user_id),
      name: u.full_name || u.azure_oid || "Unknown User",
      email: u.email ?? "—",
      role: u.effective_role || u.roles?.[0]?.role_name || "Viewer",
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

  /* ── Pending deactivation state ─────────────────────────────── */
  const [pendingDeactivationData, setPendingDeactivationData] = useState<{
    form: UserFormState;
    allRemovedBgLeads: string[];
    replacementBgLeads: Record<string, string>;
  } | null>(null);

  /* ── Reassignment dialog state ─────────────────────────────── */
  const [reassignState, setReassignState] = useState<{
    open: boolean;
    pending: PendingChange | null;
    affectedEntries: NetworkEntry[];
    availablePlanners: PortalUser[];
    trigger: ReassignTrigger;
    userName: string;
    onComplete?: () => void;
  }>({ open: false, pending: null, affectedEntries: [], availablePlanners: [], trigger: "deactivation", userName: "" });

  /* ── Handle pending deactivation when allEntries becomes available ─────────────────────────── */
  useEffect(() => {
    if (!pendingDeactivationData || !editTarget) return;

    // Check for entries assigned to the user
    const affected = allEntries.filter((entry: any) =>
      entry.assigned_person_name === editTarget.name
    );

    if (affected.length > 0) {
      // Show reassignment dialog if there are affected entries
      const planners = getAvailablePlanners(editTarget.department || "", editTarget.name);

      const onReassignmentComplete = () => {
        // After reassignment is done, deactivate the user
        handleDeactivateWithReplacements(
          pendingDeactivationData.form,
          () => {
            setShowDialog(null);
            setEditTarget(null);
            setPendingDeactivationData(null);
          },
          pendingDeactivationData.allRemovedBgLeads,
          pendingDeactivationData.replacementBgLeads
        );
      };

      setReassignState({
        open: true,
        pending: { type: "deactivate", userId: editTarget.id },
        affectedEntries: affected,
        availablePlanners: planners,
        trigger: "deactivation",
        userName: editTarget.name,
        onComplete: onReassignmentComplete,
      });

      setPendingDeactivationData(null);
    } else {
      // No affected entries, directly proceed with deactivation
      handleDeactivateWithReplacements(
        pendingDeactivationData.form,
        () => {
          setShowDialog(null);
          setEditTarget(null);
          setPendingDeactivationData(null);
        },
        pendingDeactivationData.allRemovedBgLeads,
        pendingDeactivationData.replacementBgLeads
      );
    }
  }, [pendingDeactivationData, allEntries, editTarget]);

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

  /** Available planners for reassignment — same BG, active NPs, not the user themselves */
  const getAvailablePlanners = (bg: string, excludeName: string): PortalUser[] => {
    // Parse the bg string (could be "B&W, FOODS, OTHERS" or just "B&W")
    const bgArray = bg.split(",").map((b) => b.trim()).filter(Boolean);

    return finalUsers.filter((p) => {
      // Must be active
      if (!p.isActive) return false;

      // Exclude the user being edited
      if (p.name === excludeName) return false;

      // Must have at least one matching BG
      if (!p.departments || p.departments.length === 0) return false;
      if (!bgArray.some((userBg) => p.departments?.includes(userBg))) return false;

      // Must have Network Planner role (check roles array, which is more reliable for multi-role users)
      const hasNP = p.roles && Array.isArray(p.roles) && p.roles.some((r: any) => r.role_name === "Network Planner");
      if (hasNP) return true;

      // Fallback: also check if main role is Network Planner
      return p.role === "Network Planner";
    });
  };

  /* Apply a pending change (deactivation, edit, or deletion) to users via API */
  const applyPendingChange = (pending: PendingChange) => {
    if (pending.type === "deactivate") {
      const user = finalUsers.find((u) => u.id === pending.userId);
      updateUserMutation.mutate(
        { id: pending.userId, isActive: false },
        {
          onSuccess: () =>
            toast({ title: "User deactivated", description: `${user?.name ?? "User"} is now inactive.` }),
          onError: (error: any) => {
            toast({
              title: "Error deactivating user",
              description: error.response?.data?.detail || error.message || "Failed to deactivate user",
              variant: "destructive",
            });
          },
        }
      );
    } else if (pending.type === "delete") {
      const user = finalUsers.find((u) => u.id === pending.userId);
      deleteUserMutation.mutate(
        { id: pending.userId },
        {
          onSuccess: () =>
            toast({
              title: "User deleted",
              description: `${user?.name ?? "User"} has been deleted.`,
              className: "bg-emerald-400 text-white border-emerald-500"
            }),
          onError: (error: any) => {
            toast({
              title: "Error deleting user",
              description: error.response?.data?.detail || error.message || "Failed to delete user",
              variant: "destructive",
            });
          },
        }
      );
    } else {
      handleEditApply(pending.form, () => { }, pending.removedBgLeads || [], pending.replacementBgLeads || {});
    }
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
  const handleEditApply = (form: UserFormState, onComplete: () => void, allRemovedBgLeads: string[] = [], replacementBgLeads: Record<string, string> = {}) => {
    if (!editTarget) return;
    const id = editTarget.id;

    const roles = [form.role];
    if (form.admin) {
      roles.push("Admin");
    }

    const businessGroups = form.departments.map((bg) => ({
      bg,
      bg_lead: form.bg_lead_for.includes(bg),
    }));

    if (allRemovedBgLeads && allRemovedBgLeads.length > 0) {
      updateUserMutation.mutate(
        {
          id,
          full_name: form.name,
          role: roles,
          business_groups: businessGroups,
        },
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
          }
        }
      );
    } else {
      updateUserMutation.mutate(
        {
          id,
          full_name: form.name,
          role: roles,
          business_groups: businessGroups,
          is_active: true,

        },
        {
          onSuccess: () => {
            const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
            toast({
              title: "User updated",
              description: `${form.name}'s details have been updated${bgText}.`,
              className: "bg-emerald-400 text-white border-emerald-500"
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

  /* Deactivate user with BG lead replacements */
  const handleDeactivateWithReplacements = (form: UserFormState, onComplete: () => void, allRemovedBgLeads: string[] = [], replacementBgLeads: Record<string, string> = {}) => {
    if (!editTarget) return;
    const id = editTarget.id;

    if (allRemovedBgLeads && allRemovedBgLeads.length > 0) {
      // First deactivate the user
      deleteUserMutation.mutate(
        { id },
        {
          onSuccess: () => {
            // Then handle BG lead replacements
            const replacementPromises = allRemovedBgLeads.map((bg) => createReplacementPromise(bg, replacementBgLeads));
            Promise.all(replacementPromises)
              .then(() => {
                toast({
                  title: "User deactivated",
                  description: `${form.name} has been deactivated and BG leads have been reassigned.`,
                  className: "bg-emerald-400 text-white border-emerald-500"
                });
                setEditTarget(null);
                setShowDialog(null);
                onComplete();
              })
              .catch(() => {
                toast({
                  title: "Warning",
                  description: "User deactivated but there was an issue updating BG lead assignments.",
                  variant: "destructive",
                });
                setEditTarget(null);
                setShowDialog(null);
                onComplete();
              });
          },
          onError: (error: any) => {
            toast({
              title: "Error deactivating user",
              description: error.response?.data?.detail || error.message || "Failed to deactivate user",
              variant: "destructive",
            });
            onComplete();
          }
        }
      );
    } else {
      // No BG lead replacements, directly deactivate
      deleteUserMutation.mutate(
        { id },
        {
          onSuccess: () => {
            toast({
              title: "User deactivated",
              description: `${form.name} has been deactivated.`,
              className: "bg-emerald-400 text-white border-emerald-500"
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
          }
        }
      );
    }
  };

  /* Reassignment dialog handlers */
  const handleReassignCancel = () => {
    /* Cancel — close the dialog; the pending user change is NOT applied */
    const { onComplete } = reassignState;
    setReassignState((s) => ({ ...s, open: false, pending: null, onComplete: undefined }));
    /* Call onComplete to reset isSaving in UserDialog */
    if (onComplete) onComplete();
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
        toast({
          title: "No valid assignments",
          description: "Please check that all planners are correctly assigned.",
          variant: "destructive",
        });
        return;
      }

      await reassignMutation.mutateAsync(payload);
      const pending = reassignState.pending;
      const { onComplete } = reassignState;
      setReassignState((s) => ({ ...s, open: false, pending: null, onComplete: undefined }));

      if (pending) {
        if (pending.type === "deactivate") {
          // For deactivation, the onComplete callback will handle calling handleDelete
          if (onComplete) onComplete();
        } else {
          applyPendingChange(pending);
        }
      }
    } catch (error: any) {
      toast({
        title: "Error reassigning entries",
        description: error.response?.data?.detail || error.message || "Failed to reassign entries",
        variant: "destructive",
      });
    }
  };

  /* ── Delete user ──────────────────────────────────── */

  const handleDelete = (id: string) => {
    const user = finalUsers.find((u) => u.id === id);
    if (!user) return;

    deleteUserMutation.mutate(
      { id },
      {
        onSuccess: () =>
          toast({
            title: "User deleted",
            description: `${user.name} has been deleted.`,
            className: "bg-emerald-400 text-white border-emerald-500"
          }),
        onError: (error: any) => {
          toast({
            title: "Error deleting user",
            description: error.response?.data?.detail || error.message || "Failed to delete user",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDeactivate = (form: UserFormState, onComplete: () => void, allRemovedBgLeads?: string[], replacementBgLeads?: Record<string, string>) => {
    if (!editTarget) {
      onComplete();
      return;
    }

    // Store pending deactivation data and start fetching entries
    setPendingDeactivationData({
      form,
      allRemovedBgLeads: allRemovedBgLeads || [],
      replacementBgLeads: replacementBgLeads || {},
    });

    // Trigger entry fetching by setting selected user
    setSelectedUser(editTarget);

    // Set isSaving state
    // Note: onComplete will be called by the useEffect after deactivation completes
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
      roles.push("Admin");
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

  const handleEdit = (form: UserFormState, onComplete: () => void, allRemovedBgLeads?: string[], replacementBgLeads?: Record<string, string>) => {
    if (!editTarget) {
      onComplete();
      return;
    }

    const wasNP = (editTarget.roles
      ?.find((r: any) => r.role_name !== "Admin")
      ?.role_name as Role) === "Network Planner";
    const roleChanged = wasNP && form.role !== "Network Planner";
    const oldDepts = editTarget.department ? [editTarget.department] : [];
    const bgRemoved = oldDepts.some((dept) => !form.departments.includes(dept));

    if (wasNP && (roleChanged || bgRemoved) && form.role !== "Super User") {
      /* Check for incomplete entries in the OLD departments under the user's current name */
      const affected = allEntries.filter((entry: { business_group: string; }) => !form.departments.includes(entry.business_group));
      if (affected.length > 0) {
        const trigger: ReassignTrigger = roleChanged ? "role-change" : "bg-change";
        /* Offer planners from the OLD departments (entries belong there) */
        const planners = getAvailablePlanners(editTarget.department || "", editTarget.name);
        setReassignState({
          open: true,
          pending: { type: "edit", form, removedBgLeads: allRemovedBgLeads || [], replacementBgLeads: replacementBgLeads || {} },
          affectedEntries: affected,
          availablePlanners: planners,
          trigger,
          userName: editTarget.name,
          onComplete,
        });
        return;
      }
    }
    // For direct edit (no reassignment needed), pass onComplete callback and BG lead data
    handleEditApply(form, onComplete, allRemovedBgLeads || [], replacementBgLeads || {});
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
                      <TableCell>
                        {user.isActive ? (
                          <div className="flex flex-wrap gap-1">
                            {user.roles && user.roles.length > 0
                              ? user.roles
                                .slice()
                                .sort((a: any, b: any) => {
                                  // Admin always comes last
                                  if (a.role_name === applicationRole.admin) return 1;
                                  if (b.role_name === applicationRole.admin) return -1;
                                  return 0;
                                })
                                .map((r: any) => (
                                  <RoleBadge key={r.role_name} role={r.role_name as Role} />
                                ))
                              : <RoleBadge role={user.role} />
                            }
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">_</span>
                        )}

                      </TableCell>
                      <TableCell data-testid={`text-bg-${user.id}`}>
                        {user.isActive ? (
                          <div className="flex flex-col gap-1">
                            <span className="text-sm text-muted-foreground">{user.department || "—"}</span>
                            {typeof user.bg_lead === "string" ? (user.bg_lead !== "—" && <BgLeadBadge bgList={user.bg_lead} />) : user.bg_lead && <BgLeadBadge />}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">_</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground tabular-nums">
                        {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center gap-1 text-xs font-medium">
                          {user.isActive ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-slate-400" />
                          )}
                          <span className={user.isActive ? "text-emerald-700" : "text-slate-500"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {user.isActive ? (
                          <div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(user)}
                              data-testid={`button-edit-user-${user.id}`}
                              className="h-8 w-8 p-0"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openDeactivate(user)}
                                  data-testid={`button-delete-user-${user.id}`}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <ShieldMinus className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Click to Deactivate User</TooltipContent>
                            </Tooltip>
                          </div>) : (

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-delete-user-${user.id}`}
                                className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700"
                                onClick={() => openActivate(user)}
                              >
                                <LucideShieldCheck className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Click to Activate User</TooltipContent>
                          </Tooltip>

                        )}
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
                ?.find((r: any) => r.role_name !== "Admin")
                ?.role_name as Role)
                || "Viewer"),
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: editTarget.roles?.some((r: any) => r.role_name === "Admin") || false,
          }}
        />
      )}
      {showDialog === "activate" && editTarget && (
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
            role: "Viewer",
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: false,
          }}
          frmType="activate"
        />
      )}
      {showDialog === "deactivate" && editTarget && (
        <UserDialog
          open
          mode="edit"
          editingUserId={editTarget.id}
          onClose={() => { setShowDialog(null); setEditTarget(null); }}
          onSave={handleDeactivate}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
          initial={{
            name: editTarget.name,
            email: editTarget.email,
            role: ((editTarget.roles?.find((r: any) => r.role_name !== "Admin")?.role_name as Role) || "Viewer"),
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: editTarget.roles?.some((r: any) => r.role_name === "Admin") || false,
          }}
          frmType="deactivate"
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
      />
    </div >)
    }</>
  );
}
