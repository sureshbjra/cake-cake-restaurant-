"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

/** A menu photo that falls back to a branded tile if the file is missing. */
export function MenuImage({
  src,
  alt,
  className,
  imgClassName,
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={cn("relative overflow-hidden bg-[#2d1610]", className)}>
      {failed ? (
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,#6b121b,#26130e_70%)]">
          <div className="flex flex-col items-center gap-2 text-[#f2a922]/80">
            <UtensilsCrossed className="h-7 w-7" aria-hidden />
            <span className="px-3 text-center font-serif text-sm text-[#faf1e6]/80">{alt}</span>
          </div>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
