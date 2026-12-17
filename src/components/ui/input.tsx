"use client";
import * as React from "react";
import { cn } from "../../lib/utils";
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { unstyled?: boolean }
const field =
  "island-form-control shadow-input flex min-h-11 min-w-0 w-full rounded-[10px] border-none bg-[#f5f7ef] px-3 py-2.5 text-sm text-[#151a16] transition duration-300 placeholder:text-[#87917e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23a34d] disabled:cursor-not-allowed disabled:opacity-50";
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, unstyled, ...props }, ref) => {
    if (unstyled || ["checkbox", "radio", "range", "hidden"].includes(type || ""))
      return <input ref={ref} type={type} className={className} {...props} />;
    return (
      <span className="prezzi-field">
        <input
          ref={ref}
          type={type}
          className={cn(field, className)}
          {...props}
        />
      </span>
    );
  },
);
Input.displayName = "Input";
export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <span className="prezzi-field">
    <textarea
      ref={ref}
      className={cn(field, "min-h-24 resize-y", className)}
      {...props}
    />
  </span>
));
Textarea.displayName = "Textarea";
export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <span className="prezzi-field">
    <select ref={ref} className={cn(field, className)} {...props} />
  </span>
));
Select.displayName = "Select";
