"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import * as Checkbox from "@radix-ui/react-checkbox";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type MultiSelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type MultiSelectChangeEvent = {
  target: {
    name: string;
    value: string[];
  };
};

interface MultiSelectProps {
  name: string;
  label?: string;
  options: MultiSelectOption[];
  value: string[];
  onChange?: (event: MultiSelectChangeEvent) => void;
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  maxDisplayCount?: number;
  isSearchable?: boolean;

  /**
   * When true, the component will automatically add an "All" checkbox
   * if the options list does not already contain value: "all".
   *
   * Default is false to avoid changing existing behavior.
   */
  isAllCheck?: boolean;
}

export function MultiSelect({
  name,
  label,
  options,
  value,
  onChange,
  onValueChange,
  placeholder = "Select",
  width = "w-[220px]",
  disabled = false,
  clearable = true,
  className,
  triggerClassName,
  contentClassName,
  maxDisplayCount = 1,
  isSearchable = false,
  isAllCheck = false,
}: Readonly<MultiSelectProps>) {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [allDeselected, setAllDeselected] = React.useState(false);

  const emitChange = React.useCallback(
    (nextValue: string[]) => {
      onValueChange?.(nextValue);

      onChange?.({
        target: {
          name,
          value: nextValue,
        },
      });
    },
    [name, onChange, onValueChange]
  );

  React.useEffect(() => {
    if ((value ?? []).length > 0) {
      setAllDeselected(false);
    }
  }, [value]);

  const alreadyHasAllOption = React.useMemo(
    () => options.some((option) => option.value === "all"),
    [options]
  );

  /**
   * true means:
   * - isAllCheck is true
   * - developer did NOT manually pass { label: "All", value: "all" }
   *
   * Only in this case we apply the new behavior:
   * - default All unchecked
   * - checking All emits all option values
   */
  const isAutoAllOption = isAllCheck && !alreadyHasAllOption;

  const optionsWithAll = React.useMemo<MultiSelectOption[]>(() => {
    if (!isAutoAllOption) {
      return options;
    }

    return [{ label: "All", value: "all" }, ...options];
  }, [options, isAutoAllOption]);

  const hasAllOption = optionsWithAll.some((option) => option.value === "all");

  const nonAllValues = React.useMemo(
    () =>
      optionsWithAll
        .filter((option) => option.value !== "all")
        .map((option) => option.value),
    [optionsWithAll]
  );

  const explicitlyAllSelected =
    hasAllOption &&
    (value ?? []).length > 0 &&
    (value ?? []).length === nonAllValues.length &&
    nonAllValues.every((item) => (value ?? []).includes(item));

  const hasAllSelected = isAutoAllOption
    ? explicitlyAllSelected
    : (value ?? []).includes("all") ||
      (hasAllOption && (value ?? []).length === 0 && !allDeselected) ||
      explicitlyAllSelected;

  const filteredOptions = React.useMemo(() => {
    if (!isSearchable) return optionsWithAll;

    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) return optionsWithAll;

    return optionsWithAll.filter(
      (option) =>
        option.label.toLowerCase().includes(normalizedSearch) ||
        option.value.toLowerCase().includes(normalizedSearch)
    );
  }, [optionsWithAll, searchTerm, isSearchable]);

  const toggleValue = (selectedValue: string) => {
    const isAll = selectedValue === "all";
    const exists = (value ?? []).includes(selectedValue);
    const hasAll = hasAllSelected;

    let nextValue: string[];

    if (isAll) {
      // For both auto and manual All handling, toggling All results in empty or all-nonAll values
      if (isAutoAllOption) {
        nextValue = hasAll ? [] : nonAllValues;
      } else {
        nextValue = [];
      }
      // when toggling All, preserve whether it was previously selected
      setAllDeselected(hasAll);
    } else if (hasAll) {
      nextValue = nonAllValues.filter((item) => item !== selectedValue);
      setAllDeselected(false);
    } else {
      const nextValueBase = exists
        ? (value ?? []).filter((item) => item !== selectedValue)
        : [...(value ?? []), selectedValue];

      const becomesAllish =
        !isAutoAllOption &&
        !exists &&
        hasAllOption &&
        nextValueBase.length === nonAllValues.length &&
        nonAllValues.every((item) => nextValueBase.includes(item));

      if (becomesAllish) {
        nextValue = [];
        setAllDeselected(false);
      } else {
        nextValue = nextValueBase;
      }
    }

    emitChange(nextValue);
  };

  const clearAll = () => {
    setAllDeselected(true);
    emitChange([]);
  };

  const selectedOptions =
    hasAllSelected && ((value ?? []).length === 0 || explicitlyAllSelected)
      ? optionsWithAll.filter((option) => option.value === "all")
      : optionsWithAll.filter((option) => (value ?? []).includes(option.value));

  const displayText = React.useMemo(() => {
    if (selectedOptions.length === 0) return placeholder;

    if (selectedOptions.length <= maxDisplayCount) {
      return selectedOptions.map((item) => item.label).join(", ");
    }

    return `${selectedOptions.length} selected`;
  }, [selectedOptions, placeholder, maxDisplayCount]);

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label
          htmlFor={`multi-select-${name}`}
          className="text-xs font-medium text-muted-foreground"
        >
          {label}
        </label>
      )}

      {(value ?? []).map((item) => (
        <input key={item} type="hidden" name={name} value={item} />
      ))}

      <Popover.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setSearchTerm("");
          setOpen(nextOpen);
        }}
      >
        <Popover.Trigger asChild>
          <button
            id={`multi-select-${name}`}
            type="button"
            disabled={disabled}
            className={cn(
              "flex h-9 items-center justify-between rounded-md border border-gray-300 bg-white px-3 text-sm",
              "disabled:cursor-not-allowed disabled:opacity-50",
              width,
              triggerClassName
            )}
          >
            <span className="truncate text-left">{displayText}</span>
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            onWheel={(e) => {
              e.stopPropagation();
            }}
            className={cn(
              "z-50 max-h-60 overflow-y-auto rounded-md border border-gray-200 bg-white p-2 shadow-md",
              width,
              contentClassName
            )}
          >
            {isSearchable && (
              <div className="mb-2 sticky top-0 bg-white px-2 pb-2">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search..."
                  aria-label={`Search ${label ?? name} options`}
                  className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            )}

            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const checked =
                  option.value === "all"
                    ? hasAllSelected
                    : hasAllSelected || (value ?? []).includes(option.value);

                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-gray-100",
                      option.disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <Checkbox.Root
                      checked={checked}
                      disabled={option.disabled}
                      onCheckedChange={() => {
                        if (!option.disabled) {
                          toggleValue(option.value);
                        }
                      }}
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded border border-gray-300 bg-white",
                        checked && "border-blue-500 bg-blue-500 text-white"
                      )}
                    >
                      <Checkbox.Indicator>
                        <Check className="h-3 w-3" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>

                    <span className="text-sm">{option.label}</span>
                  </label>
                );
              })
            ) : (
              <div className="px-2 py-2 text-sm text-gray-500">
                No options available
              </div>
            )}

            {clearable && (value ?? []).length > 0 && (
              <>
                <div className="my-2 h-px bg-gray-200" />
                <button
                  type="button"
                  onClick={clearAll}
                  className="w-full rounded px-2 py-1 text-center text-sm text-gray-600 hover:bg-gray-50 hover:text-black"
                >
                  Clear
                </button>
              </>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}