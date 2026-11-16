"use client";
import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { cn } from "../../lib/utils";
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
function FieldGlow({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = React.useState(false);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const reduced = useReducedMotion();
  const background = useMotionTemplate`radial-gradient(${visible && !reduced ? "100px" : "0px"} circle at ${x}px ${y}px, #23a34d, transparent 80%)`;
  return (
    <motion.div
      className="island-field-glow group/input rounded-xl p-[2px] transition duration-300"
      style={{ background }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - rect.left);
        y.set(event.clientY - rect.top);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setVisible(true);
      }}
      onPointerLeave={() => setVisible(false)}
    >
      {children}
    </motion.div>
  );
}
const field =
  "island-form-control shadow-input flex min-h-11 min-w-0 w-full rounded-[10px] border-none bg-[#f5f7ef] px-3 py-2.5 text-sm text-[#151a16] transition duration-300 placeholder:text-[#87917e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23a34d] disabled:cursor-not-allowed disabled:opacity-50";
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    if (["checkbox", "radio", "range", "hidden"].includes(type || ""))
      return <input ref={ref} type={type} className={className} {...props} />;
    return (
      <FieldGlow>
        <input
          ref={ref}
          type={type}
          className={cn(field, className)}
          {...props}
        />
      </FieldGlow>
    );
  },
);
Input.displayName = "Input";
export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <FieldGlow>
    <textarea
      ref={ref}
      className={cn(field, "min-h-24 resize-y", className)}
      {...props}
    />
  </FieldGlow>
));
Textarea.displayName = "Textarea";
export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <FieldGlow>
    <select ref={ref} className={cn(field, className)} {...props} />
  </FieldGlow>
));
Select.displayName = "Select";
