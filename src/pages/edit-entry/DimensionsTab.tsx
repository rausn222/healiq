import React from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { ReadOnlyField } from "@/helpers/edit-entry/edit-entry-helper";

interface DimensionsTabProps {
    form: any;
    entry: any;
}

export const DimensionsTab: React.FC<DimensionsTabProps> = ({ form, entry }) => {
    const toNullableString = (value?: number | null) =>
        value == null ? null : String(value);

    return (
        <Card>
            <CardHeader className="pb-4">
                <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">
                    Dimensions & Packaging
                </h3>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <ReadOnlyField label="Case Config" value={form.caseConfig} testId="input-case-config" />
                    <ReadOnlyField label="EAN" value={form.ean} testId="input-ean" />
                    <ReadOnlyField label="ITF" value={form.itf} testId="input-itf" />
                    <ReadOnlyField
                        label="Net Weight (g)"
                        value={toNullableString(form.netWeight)}
                        testId="input-net-weight"
                    />
                    <ReadOnlyField
                        label="Gross Weight (g)"
                        value={toNullableString(form.grossWeight)}
                        testId="input-gross-weight"
                    />
                    <ReadOnlyField
                        label="Length (mm)"
                        value={toNullableString(form.length)}
                        testId="input-length"
                    />
                    <ReadOnlyField
                        label="Width (mm)"
                        value={toNullableString(form.width)}
                        testId="input-width"
                    />
                    <ReadOnlyField
                        label="Height (mm)"
                        value={toNullableString(form.height)}
                        testId="input-height"
                    />
                    <ReadOnlyField
                        label="Shelf Life (Days)"
                        value={toNullableString(form.shelfLife)}
                        testId="input-shelf-life"
                    />
                </div>
            </CardContent>
        </Card>
    );
};
