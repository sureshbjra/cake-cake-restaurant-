import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-28 w-full rounded-xl border border-[#bda28e] bg-card px-4 py-3 text-base text-foreground placeholder:text-[#866d60] transition-colors resize-y aria-[invalid=true]:border-[#b91c1c] aria-[invalid=true]:bg-[#fef2f2]",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
