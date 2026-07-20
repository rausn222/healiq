import {type MultiSelectOption} from "@/components/ui/multi-select";

export const multiSelectptionsMapper = <T>( data: T[], labelKey: keyof T, valueKey: keyof T): MultiSelectOption[] => {
    return (data || []).map((item) => {
        const labelValue = item[labelKey];
        const valueValue = item[valueKey];
        
        return {
            label: typeof labelValue === "string" || typeof labelValue === "number"
                ? String(labelValue)
                : "",
            value: typeof valueValue === "string" || typeof valueValue === "number"
                ? String(valueValue)
                : "",
        };
    });
};