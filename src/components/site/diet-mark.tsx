import type { Diet } from "@/lib/types";
import { cn } from "@/lib/utils";

const LABEL: Record<Diet, string> = { veg: "Veg", egg: "Egg", nonveg: "Non-veg", mixed: "Veg / Non-veg options" };

/** The familiar Indian food mark: green dot for veg, red triangle for non-veg, amber for egg. */
export function DietMark({ diet, className }: { diet: Diet; className?: string }) {
  if (diet === "mixed") {
    return (
      <span className={cn("inline-flex gap-0.5", className)} title={LABEL.mixed} aria-label={LABEL.mixed}>
        <Mark color="#1f8a3b" shape="dot" />
        <Mark color="#b3261e" shape="tri" />
      </span>
    );
  }
  const color = diet === "veg" ? "#1f8a3b" : diet === "egg" ? "#d98a00" : "#b3261e";
  return (
    <span className={cn("inline-flex", className)} title={LABEL[diet]} aria-label={LABEL[diet]}>
      <Mark color={color} shape={diet === "veg" ? "dot" : "tri"} />
    </span>
  );
}

function Mark({ color, shape }: { color: string; shape: "dot" | "tri" }) {
  return (
    <span className="grid h-4 w-4 place-items-center rounded-[3px] border-[1.5px] bg-white" style={{ borderColor: color }}>
      {shape === "dot" ? (
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      ) : (
        <span
          className="h-0 w-0 border-x-[4.5px] border-b-[8px] border-x-transparent"
          style={{ borderBottomColor: color }}
        />
      )}
    </span>
  );
}

export const DIET_LABEL = LABEL;
