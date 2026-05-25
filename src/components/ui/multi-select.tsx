"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = {
    label: string;
    value: string;
};

interface MultiSelectProps {
    label?: string;
    options: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    width?: string;
}

export function MultiSelect({label, options, value, onChange, placeholder="Select", width="w-[220px]"}: MultiSelectProps) {
    const toggleValue = (val: string) => {
        if (value.includes(val)) {
            onChange(value.filter((v) => v !== val));
        } else {
            onChange([...value, val]);
        }
    };

    const clearAll = () => onChange([]);

    return (
        <div className="flex flex-col gap-1">
            
            {label && (
                <label className="text-xs text-muted-foreground font-medium">
                    {label}
                </label>
            )}
            <Popover.Root>
                <Popover.Trigger asChild>
                    <button
                        className={cn(
                            "flex h-9 items-center justify-between rounded-md border px-3 text-sm",
                            width
                        )}
                    >
                        <span>
                            {value.length > 0 ? value.length > 1 ? `${value.length} selected` : options.filter((o) => value.includes(o.value)).map((o) => o.label).join(", ") : placeholder}
                        </span>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                    </button>
                </Popover.Trigger>

                <Popover.Content
                    className="z-50 w-[220px] rounded-md border bg-white p-2 shadow-md"
                    align="start"
                >
                    <div className="max-h-60 overflow-y-auto">
                        {options.map((option) => {
                            const checked = value.includes(option.value);

                            return (
                                <div
                                    key={option.value}
                                    onClick={() => toggleValue(option.value)}
                                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-gray-100"
                                >
                                    <div
                                        className={cn(
                                            "flex h-4 w-4 items-center justify-center rounded border",
                                            checked && "bg-blue-500 text-white"
                                        )}
                                    >
                                        {checked && <Check className="h-3 w-3" />}
                                    </div>
                                    <span className="text-sm">{option.label}</span>
                                </div>
                            );
                        })}
                    </div>
                    {value && value.length > 0 && (
                        <React.Fragment>
                            <div className="my-2 h-px bg-gray-200" />
                            <button
                                onClick={clearAll}
                                className="w-full text-center text-sm text-gray-600 hover:text-black"
                            >
                                Clear
                            </button>
                        </React.Fragment>
                    )}
                    
                </Popover.Content>
            </Popover.Root>
        </div>
    );
}