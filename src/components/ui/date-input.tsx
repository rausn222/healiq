import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type DateInputProps = Omit<React.ComponentProps<typeof Input>, "type">;

type DateInputElement = HTMLInputElement & {
  showPicker?: () => void;
};

const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, onClick, disabled, readOnly, ...props }, ref) => {
    const internalRef = React.useRef<HTMLInputElement | null>(null);

    const setRefs = (node: HTMLInputElement | null) => {
      internalRef.current = node;

      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    const handleClick = (event: React.MouseEvent<HTMLInputElement>) => {
      onClick?.(event);

      if (event.defaultPrevented || disabled || readOnly) return;

      const input = internalRef.current as DateInputElement | null;

      if (!input) return;

      try {
        if (typeof input.showPicker === "function") {
          input.showPicker();
        } else {
          input.focus();
        }
      } catch {
        input.focus();
      }
    };

    return (
      <Input
        ref={setRefs}
        type="date"
        disabled={disabled}
        readOnly={readOnly}
        onClick={handleClick}
        className={cn("font-mono", className)}
        {...props}
      />
    );
  }
);

DateInput.displayName = "DateInput";

export { DateInput };