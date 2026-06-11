import { checkBgLeadConflicts, getBgLeadsRemovedByBgChange, getBgLeadsRemovedByRoleChange, isFormValid, shouldRemoveBgLeadsByRole } from "@/helpers/user-management/user-management-helper";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, } from "@/components/ui/dialog";
import {
    AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { BusinessGroup, PortalUser } from "@/lib/users-data";
import { EMPTY_FORM, Role, ROLE_CONFIG, ROLES, UserFormState } from "@shared/types/user";
import { useEffect, useState } from "react";
import { Crown, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export default function UserDialog({
    open, onClose, onSave, initial, mode, existingBgLead, editingUserId, bgDatas, allUsers, frmType }: Readonly<{
        open: boolean;
        onClose: () => void;
        onSave: (data: UserFormState, onComplete: () => void) => void;
        initial?: Partial<UserFormState>;
        mode: "add" | "edit" | "activate" | "deactivate";
        existingBgLead: (bg: BusinessGroup) => PortalUser[];
        editingUserId?: string;
        bgDatas: any;
        allUsers: PortalUser[];
        frmType?: string;
    }>) {
    const [form, setForm] = useState<UserFormState>({ ...EMPTY_FORM, ...initial });
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingConflicts, setPendingConflicts] = useState<Array<{ bg: string; users: PortalUser[] }>>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [replacementBgLeads, setReplacementBgLeads] = useState<Record<string, string>>({});

    // Store initial BG leads to detect if user is already a BG lead
    const initialBgLeadFor = initial?.bg_lead_for || [];
    // Detect if BG lead is being removed by unchecking the checkbox
    const removedBgLeads = initialBgLeadFor.filter((bg) => !form.bg_lead_for.includes(bg));
    // Detect BG leads being removed due to role change
    const bgLeadsRemovedByRoleChange = getBgLeadsRemovedByRoleChange(mode, initialBgLeadFor, form.role);
    // Detect BG leads being removed due to BG change
    const bgLeadsRemovedByBgChange = getBgLeadsRemovedByBgChange(mode, initialBgLeadFor, initial, form.departments);
    // When deactivating, all current BG leads are being removed
    const bgLeadsRemovedByDeactivation = frmType === "deactivate" ? initialBgLeadFor : [];
    // All BG leads being removed
    const allRemovedBgLeads = Array.from(new Set([...removedBgLeads, ...bgLeadsRemovedByRoleChange, ...bgLeadsRemovedByBgChange, ...bgLeadsRemovedByDeactivation]));
    // Check if all removed BG leads have replacements
    const allReplacementsSelected = allRemovedBgLeads.every(bg => replacementBgLeads[bg]);
    const isValid = isFormValid(form, allReplacementsSelected);

    const handleSaveClick = () => {
        if (!isValid || isSaving) return;
        const conflicts = checkBgLeadConflicts(form.bg_lead_for, mode, initialBgLeadFor, existingBgLead);
        if (conflicts.length > 0) {
            setPendingConflicts(conflicts);
            setConfirmOpen(true);
            return;
        }
        performSave();
    };

    const handleConfirmReplace = () => {
        setConfirmOpen(false);
        setPendingConflicts([]);
        performSave();
    };

    const handleMutationComplete = () => {
        setIsSaving(false);
    };

    const performSave = () => {
        setIsSaving(true);
        // Pass allRemovedBgLeads and replacementBgLeads to onSave callback
        (onSave as any)(form, handleMutationComplete, allRemovedBgLeads, replacementBgLeads);
    };

    // Set role to "Viewer" when entering deactivate mode
    useEffect(() => {
        if (frmType === "deactivate" && form.role !== "Viewer") {
            setForm((p) => ({ ...p, role: "Viewer" }));
        }
    }, [frmType]);

    // Reset state and cleanup when dialog closes
    // Cleanup when main dialog closes
    useEffect(() => {
        if (!open) {
            setIsSaving(false);
            setConfirmOpen(false);
            setPendingConflicts([]);

            // Restore interaction on page
            requestAnimationFrame(() => {
                // Force restore pointer events on all elements
                document.body.style.pointerEvents = 'auto';
                document.body.style.overflow = '';
                document.documentElement.style.pointerEvents = 'auto';
                document.documentElement.style.overflow = '';
                document.body.removeAttribute('aria-hidden');

                // Disable all radix overlays to prevent blocking
                document.querySelectorAll('[data-radix-dialog-overlay], [data-radix-alert-dialog-overlay]').forEach((el) => {
                    (el as HTMLElement).style.pointerEvents = 'none';
                    (el as HTMLElement).style.display = 'none';
                });
            });
        }
    }, [open]);

    // Cleanup when alert dialog closes (BG Lead conflict dialog)
    useEffect(() => {
        if (!confirmOpen) {
            // Restore interaction when closing the conflict confirmation
            requestAnimationFrame(() => {
                document.body.style.pointerEvents = 'auto';
                document.body.style.overflow = '';
                document.documentElement.style.pointerEvents = 'auto';
                document.documentElement.style.overflow = '';

                // Disable all radix overlays to prevent blocking
                document.querySelectorAll('[data-radix-dialog-overlay], [data-radix-alert-dialog-overlay]').forEach((el) => {
                    (el as HTMLElement).style.pointerEvents = 'none';
                    (el as HTMLElement).style.display = 'none';
                });
            });
        }
    }, [confirmOpen]);

    const updateDepartments = (prevForm: any, bg: string) => {
        const departments = bg ? [bg] : [];

        const bgLeadFor = bg && prevForm.bg_lead_for.includes(bg)
            ? prevForm.bg_lead_for
            : prevForm.bg_lead_for.filter((b: any) => b !== bg);

        return {
            ...prevForm,
            departments,
            bg_lead_for: bgLeadFor,
        };
    };

    const updateBgLeadFor = (prevForm: any, bg: string, checked: any) => {
        const bgLeadFor = checked
            ? [...prevForm.bg_lead_for, bg]
            : prevForm.bg_lead_for.filter((b: any) => b !== bg);

        return {
            ...prevForm,
            bg_lead_for: bgLeadFor,
        };
    };

    const handleBgChange = (bg: string) => {
        setForm(prev => updateDepartments(prev, bg));
    };

    const handleBgLeadChange = (bg: string) => (checked: any) => {
        setForm(prev => updateBgLeadFor(prev, bg, checked));
    };

    let headerText;

    if (mode === "add") {
        headerText = "Add New User";
    } else if (frmType === "activate") {
        headerText = "Activate User";
    } else if (frmType === "deactivate") {
        headerText = "Deactivate User";
    } else {
        headerText = "Edit User";
    }

    const deactivateOrSaveChange = frmType === "deactivate" ? "Deactivate" : "Save Changes";

    return (
        <>
            <Dialog open={open} onOpenChange={(v) => { if (!v && !confirmOpen) onClose(); }}>
                <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>{headerText}</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-4 pl-2">
                        {/* Full Name */}
                        <div className="space-y-1.5">
                            <Label htmlFor="um-name">Full Name <span className="text-destructive">*</span></Label>
                            <Input
                                id="um-name"
                                data-testid="input-user-name"
                                placeholder="e.g. Priya Patel"
                                value={form.name}
                                readOnly={frmType === "deactivate"}
                                disabled={frmType === "deactivate"}
                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                            />
                        </div>

                        {/* Email */}
                        <div className="space-y-1.5">
                            <Label htmlFor="um-email">Email <span className="text-destructive">*</span></Label>
                            <Input
                                id="um-email"
                                data-testid="input-user-email"
                                type="email"
                                placeholder="name@unilever.com"
                                value={form.email}
                                readOnly={frmType ? frmType === "activate" || frmType === "deactivate" : false}
                                disabled={frmType === "deactivate"}
                                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                            />
                        </div>

                        {/* BG Lead Removal Notice for Deactivation */}
                        {frmType === "deactivate" && initialBgLeadFor.length > 0 && (
                            <div className="mt-2 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                                <p className="text-xs font-semibold text-red-800">
                                    ⚠️ BG Lead Removal Notice
                                </p>
                                <p className="text-xs text-red-700">
                                    By deactivating this user, they will be removed as BG Lead for: <span className="font-semibold">{initialBgLeadFor.join(", ")}</span>.
                                </p>
                                {initialBgLeadFor.map((bg) => (
                                    <div key={bg} className="space-y-1">
                                        <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                                        <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                                            <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-deactivate-${bg}`}>
                                                <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                                                    <SelectItem key={user.id} value={user.name}>
                                                        {user.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Role - Hidden in deactivate mode */}
                        {frmType !== "deactivate" && (
                            <div className="space-y-1.5">
                                <Label htmlFor="um-role">Role <span className="text-destructive">*</span></Label>
                                <Select
                                    value={form.role}
                                    disabled={frmType === "deactivate"}
                                    onValueChange={(v) => {
                                        const newRole = v as Role;
                                        if (["Viewer", "Super User"].includes(newRole)) {
                                            setForm((p) => ({
                                                ...p,
                                                departments: [],
                                                bg_lead_for: [],
                                            }));
                                        }
                                        setForm((p) => ({
                                            ...p,
                                            role: newRole,
                                        }));
                                    }}
                                >
                                    <SelectTrigger id="um-role" data-testid="select-user-role" disabled={frmType === "deactivate"}>
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ROLES.filter((r) => ["Network Planner", "Viewer", "Super User"].includes(r)).map((r) => (
                                            <SelectItem key={r} value={r} data-testid={`option-role-${r}`}>{r}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {form.role && (
                                    <p className="text-xs text-muted-foreground">{ROLE_CONFIG[form.role]?.description}</p>
                                )}
                                {shouldRemoveBgLeadsByRole(mode, initialBgLeadFor, form.role) && (
                                    <div className="mt-2 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                                        <p className="text-xs font-semibold text-red-800">
                                            ⚠️ BG Lead Removal Notice
                                        </p>
                                        <p className="text-xs text-red-700">
                                            By changing the role to {form.role}, this user will be removed as BG Lead for: <span className="font-semibold">{initialBgLeadFor.join(", ")}</span>.
                                        </p>
                                        {initialBgLeadFor.map((bg) => (
                                            <div key={bg} className="space-y-1">
                                                <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                                                <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                                                    <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-role-${bg}`}>
                                                        <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                                                            <SelectItem key={user.id} value={user.name}>
                                                                {user.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Business Group - Single Select Dropdown */}
                        {!frmType && !!["Viewer", "Super User"].includes(form.role) || (frmType !== "deactivate" && !["Viewer", "Super User"].includes(form.role)) && (
                            <div className="space-y-1.5">
                                <Label htmlFor="um-bg">Business Group <span className="text-destructive">*</span></Label>
                                <Select
                                    value={form.departments[0] || ""}
                                    disabled={frmType === "deactivate"}
                                    onValueChange={(value) => handleBgChange(value)}
                                >
                                    <SelectTrigger id="um-bg" data-testid="select-user-bg" disabled={frmType === "deactivate"}>
                                        <SelectValue placeholder="Select a business group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {bgDatas.length === 0 ? (
                                            <div className="p-2 text-xs text-muted-foreground">
                                                No business groups available
                                            </div>
                                        ) : (
                                            bgDatas.map((bg: string) => (
                                                <SelectItem key={bg} value={bg} data-testid={`option-bg-${bg}`}>
                                                    {bg}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                                {mode === "edit" && initialBgLeadFor.length > 0 && initial?.departments && form.departments[0] !== initial.departments[0] && (
                                    <div className="mt-2 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                                        <p className="text-xs font-semibold text-red-800">
                                            ⚠️ BG Lead Removal Notice
                                        </p>
                                        <p className="text-xs text-red-700">
                                            By changing the Business Group, this user will be removed as BG Lead for: <span className="font-semibold">{initialBgLeadFor.join(", ")}</span>.
                                        </p>
                                        {initialBgLeadFor.map((bg) => (
                                            <div key={bg} className="space-y-1">
                                                <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                                                <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                                                    <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-change-${bg}`}>
                                                        <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                                                            <SelectItem key={user.id} value={user.name}>
                                                                {user.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Admin checkbox - Hidden in deactivate mode */}
                        {frmType !== "deactivate" && (
                            <div className="flex items-start gap-3 rounded-lg border bg-blue-50/50 border-blue-100 px-3 py-3">
                                <Checkbox
                                    id="um-admin"
                                    data-testid="checkbox-admin"
                                    checked={form.admin}
                                    disabled={frmType === "deactivate"}
                                    onCheckedChange={(checked) =>
                                        setForm((p) => ({ ...p, admin: checked === true }))
                                    }
                                    className="mt-0.5 border-blue-400 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                                />
                                <div className="flex-1">
                                    <Label htmlFor="um-admin" className="cursor-pointer font-medium flex items-center gap-1.5">
                                        <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                                        Admin
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Full system access — users, config, all entries
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* BG Lead checkboxes — shown for each selected BG */}
                        {form.role !== "Viewer" && form.departments.length > 0 && (
                            <div className="space-y-1.5">
                                <Label>BG Lead For</Label>
                                <div className="border rounded-lg p-3 space-y-2 bg-amber-50/50 border-amber-100">
                                    {form.departments.map((bg) => (
                                        <div key={bg} className="flex items-center gap-2">
                                            <Checkbox
                                                id={`bg-lead-${bg}`}
                                                data-testid={`checkbox-bg-lead-${bg}`}
                                                checked={form.bg_lead_for.includes(bg)}
                                                disabled={frmType === "deactivate"}
                                                onCheckedChange={handleBgLeadChange(bg)}
                                            />
                                            <Label htmlFor={`bg-lead-${bg}`} className="cursor-pointer font-normal flex items-center gap-1.5">
                                                <Crown className="h-3.5 w-3.5 text-amber-600" />
                                                BG Lead for {bg}
                                            </Label>
                                        </div>
                                    ))}
                                    <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-amber-200">
                                        Designate this user as the BG Lead for the selected Business Group.
                                    </p>
                                    {removedBgLeads.length > 0 && (
                                        <div className="mt-3 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                                            <p className="text-xs font-semibold text-red-800">
                                                ⚠️ BG Lead Removal Notice
                                            </p>
                                            <p className="text-xs text-red-700">
                                                You are removing this user as BG Lead for: <span className="font-semibold">{removedBgLeads.join(", ")}</span>.
                                            </p>
                                            {removedBgLeads.map((bg) => (
                                                <div key={bg} className="space-y-1">
                                                    <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                                                    <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                                                        <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-uncheck-${bg}`}>
                                                            <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                                                                <SelectItem key={user.id} value={user.name}>
                                                                    {user.name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={onClose} disabled={isSaving} data-testid="button-user-dialog-cancel">
                            Cancel
                        </Button>
                        <Button
                            disabled={!isValid || isSaving}
                            onClick={handleSaveClick}
                            data-testid="button-user-dialog-save"
                            className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
                        >
                            {mode === "add" ? "Add User" : deactivateOrSaveChange}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* BG Lead conflict confirmation */}
            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent data-testid="dialog-bg-lead-conflict" onClick={(e) => e.stopPropagation()}>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <Crown className="h-5 w-5 text-amber-500" />
                            BG Lead Already Exists
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                {pendingConflicts.length === 1 ? (
                                    <>
                                        <p>
                                            <span className="font-semibold text-foreground">{pendingConflicts[0].users.map((u) => `"${u.name}"`).join(", ")}</span> {pendingConflicts[0].users.length === 1 ? "is " : "are"}
                                            already BG Lead{pendingConflicts[0].users.length === 1 ? "" : "s"} for{" "}
                                            <span className="font-semibold text-foreground">{pendingConflicts[0].bg}</span>.
                                        </p>
                                        <p>
                                            If you proceed, {pendingConflicts[0].users.length === 1 ? "this user will be demoted" : "these users will be demoted"} and{" "}
                                            <span className="font-semibold text-foreground">{form.name}</span> will
                                            be the new BG Lead for{" "}
                                            <span className="font-semibold text-foreground">{pendingConflicts[0].bg}</span>.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p>The following Business Groups already have BG Leads:</p>
                                        <ul className="list-disc list-inside space-y-1 ml-2">
                                            {pendingConflicts.map(({ bg, users }) => (
                                                <li key={bg}>
                                                    <span className="font-semibold text-foreground">{bg}</span> - Currently led by{" "}
                                                    <span className="font-semibold text-foreground">{users.map((u) => `"${u.name}"`).join(", ")}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <p>
                                            If you proceed, existing BG Leads will be demoted and{" "}
                                            <span className="font-semibold text-foreground">{form.name}</span> will
                                            be the new BG Lead for these Business Groups.
                                        </p>
                                    </>
                                )}
                                <p>Do you want to continue?</p>
                            </div>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel data-testid="button-conflict-cancel">
                            No, keep existing lead
                        </AlertDialogCancel>
                        <AlertDialogAction
                            data-testid="button-conflict-confirm"
                            onClick={handleConfirmReplace}
                            className="bg-amber-500 hover:bg-amber-600 text-white"
                        >
                            Yes, Replace BG Lead
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}