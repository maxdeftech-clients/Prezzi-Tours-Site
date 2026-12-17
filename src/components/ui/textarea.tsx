// MaxDef UI auto-growing Textarea d553.

import * as React from "react";
import { cn } from "../../lib/utils";

function Textarea({
  className,
  ref: forwardedRef,
  rows = 1,
  ...props
}: React.ComponentProps<"textarea">) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(forwardedRef, () => ref.current!, []);
  React.useLayoutEffect(() => {
    if (CSS.supports("field-sizing", "content")) return;
    const input = ref.current;
    if (!input) return;
    input.style.setProperty("field-sizing", "fixed");
    const resize = () => {
      const style = getComputedStyle(input);
      const border =
        parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      input.style.height = "0px";
      const maximum = parseFloat(style.maxHeight) || Infinity;
      const minimum = parseFloat(style.minHeight) || 0;
      input.style.height = `${Math.max(minimum, Math.min(maximum, input.scrollHeight + border))}px`;
    };
    let frame = 0;
    const reset = () => {
      frame = requestAnimationFrame(resize);
    };
    let width = input.clientWidth;
    const observer = new ResizeObserver(() => {
      if (input.clientWidth !== width) {
        width = input.clientWidth;
        resize();
      }
    });
    const form = input.form;
    observer.observe(input);
    input.addEventListener("input", resize);
    form?.addEventListener("reset", reset);
    resize();
    return () => {
      observer.disconnect();
      input.removeEventListener("input", resize);
      form?.removeEventListener("reset", reset);
      cancelAnimationFrame(frame);
    };
  }, [props.value, props.defaultValue, className, rows, props.disabled]);
  return (
    <textarea
      ref={ref}
      rows={rows}
      spellCheck={true}
      data-slot="textarea"
      data-auto-grow="true"
      className={cn(
        "flex field-sizing-content max-h-30 min-h-0 w-full resize-none overflow-y-auto rounded-lg border border-input bg-transparent px-2.5 py-1.75 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
