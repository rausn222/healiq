import React from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ReadOnlyField, FormField } from "@/helpers/edit-entry/edit-entry-helper";
import { PeoplePicker } from "@/components/people-picker";

interface BasicInfoTabProps {
    form: any;
    entry: any;
    isReadOnly: boolean;
    updateField: (key: string, value: any) => void;
    computedYear: number | null;
    isAssignedPersonChanged: boolean;
    onAssignPerson: () => void;
    setActiveTab: (tab: string) => void;
    formatDateDisplay: (date: string) => string;
    addDays: (date: string, days: number) => string;
    setPrevTabBasic: (prevTabActive: boolean) => void;
}

export const BasicInfoTab: React.FC<BasicInfoTabProps> = ({
    form,
    entry,
    isReadOnly,
    updateField,
    computedYear,
    isAssignedPersonChanged,
    onAssignPerson,
    setActiveTab,
    formatDateDisplay,
    addDays,
    setPrevTabBasic
}) => {
    const networkChangeHint = form.cbuCreatedDate
        ? `Auto-calculated: CBU date + 15 days. Min: ${formatDateDisplay(addDays(form.cbuCreatedDate, 1))}`
        : undefined;

    const startDateHint = form.networkChangeDate
        ? `Must be on or before (${formatDateDisplay(form.networkChangeDate)})`
        : undefined;

    const endDateHint = form.startDate
        ? `Must be on or after (${formatDateDisplay(form.startDate)})`
        : undefined;

    const toNullableString = (value?: number | null) =>
        value == null ? null : String(value);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                        Identification
                    </h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ReadOnlyField
                        label="CBU Code / Material ID"
                        value={form.cbuCode}
                        testId="input-cbu-code"
                    />
                    <ReadOnlyField
                        label="Material Description"
                        value={form.materialDescription}
                        testId="input-material-description"
                    />
                    <ReadOnlyField
                        label="Annexure Number"
                        value={form.annexureNumber}
                        testId="input-annexure-number"
                    />
                    <ReadOnlyField
                        label="Type of Network / Annexure"
                        value={form.typeOfNetwork}
                        testId="input-type-of-network"
                    />
                    <ReadOnlyField
                        label="Copy from Existing CBU"
                        value={form.copyCbu}
                        testId="input-copy-cbu"
                    />
                    <button
                        type="button"
                        className="flex items-center gap-2 mb-5 px-1 cursor-pointer text-xs text-blue-700 underline bg-transparent p-0"
                        onClick={() => { setPrevTabBasic(true); setActiveTab("price") }}
                    >
                        See Pricing Matrix
                    </button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                        Dates & Timeline
                    </h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ReadOnlyField
                        label="CBU Created Date"
                        value={formatDateDisplay(form.cbuCreatedDate)}
                        testId="input-cbu-created-date"
                    />
                    <ReadOnlyField
                        label="Year (auto-calculated)"
                        value={toNullableString(computedYear)}
                        testId="input-year"
                    />
                    <ReadOnlyField
                        label="Network Status (calculated)"
                        value={form.networkStatus}
                        testId="input-network-status"
                    />
                    <FormField label="Assigned Person">
                        <PeoplePicker
                            value={form.assignedPerson}
                            onChange={(val) => {
                                updateField("assignedPerson", val);
                            }}
                            testId="input-assigned-person"
                            disabled={isReadOnly || entry.networkStatus !== "Draft"}
                            businessGroup={form.bg}
                        />
                        {isAssignedPersonChanged && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onAssignPerson}
                                className="mt-2 w-full"
                                data-testid="button-assign-person"
                                disabled={isReadOnly}
                            >
                                Assign Person
                            </Button>
                        )}
                    </FormField>
                    <FormField label="Network Change Date" hint={networkChangeHint}>
                        <Input
                            type="date"
                            value={form.networkChangeDate || ""}
                            min={
                                form.cbuCreatedDate
                                    ? addDays(form.cbuCreatedDate, 1)
                                    : undefined
                            }
                            onChange={(e) => updateField("networkChangeDate", e.target.value)}
                            data-testid="input-network-change-date"
                            disabled={
                                isReadOnly || entry.networkStatus === "Stock Movement Initiated"
                            }
                        />
                    </FormField>
                    <FormField label="Start Date" hint={startDateHint}>
                        <Input
                            type="date"
                            value={form.startDate || ""}
                            min={form.cbuCreatedDate || undefined}
                            max={form.networkChangeDate || undefined}
                            onChange={(e) => updateField("startDate", e.target.value)}
                            data-testid="input-start-date"
                            disabled={
                                isReadOnly || entry.networkStatus === "Stock Movement Initiated"
                            }
                        />
                    </FormField>
                    <FormField label="End Date" hint={endDateHint}>
                        <Input
                            type="date"
                            value={form.endDate || ""}
                            min={form.startDate || undefined}
                            onChange={(e) => updateField("endDate", e.target.value)}
                            data-testid="input-end-date"
                            disabled={
                                isReadOnly || entry.networkStatus === "Stock Movement Initiated"
                            }
                        />
                    </FormField>
                </CardContent>
            </Card>
        </div>
    );
};
