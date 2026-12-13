import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn("control", className)} {...props} />
);

export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn("control control-area", className)} {...props} />
);

type Option = { value: string | number; label: string };

export const NativeSelect = ({ className, options, ...props }: ComponentProps<"select"> & { options: Option[] }) => (
  <select className={cn("control", className)} {...props}>
    {options.map(({ value, label }) => (
      <option key={value} value={value}>
        {label}
      </option>
    ))}
  </select>
);

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="field">
    {label}
    {children}
  </label>
);
