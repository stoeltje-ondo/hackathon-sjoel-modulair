import { cn } from "@pinio/ui";
import type { SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const fieldClassName =
  "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export function FlowSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldClassName, "h-9", className)} {...props}>
      {children}
    </select>
  );
}

export function FlowTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClassName, "min-h-24 resize-y", className)} {...props} />;
}
