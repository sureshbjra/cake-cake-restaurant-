import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex min-h-12 w-full rounded-xl border border-[#bda28e] bg-card px-4 py-2.5 text-base text-foreground placeholder:text-[#866d60] transition-colors aria-[invalid=true]:border-[#b91c1c] aria-[invalid=true]:bg-[#fef2f2]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
