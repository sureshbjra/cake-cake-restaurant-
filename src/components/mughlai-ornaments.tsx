export function MughalLogo({ light = true }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 40 34"
        aria-hidden="true"
        className={`h-8 w-9 shrink-0 ${
          light ? "text-[#f2a922]" : "text-[#4a0e14]"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 4c-2 4-7 7-7 13h14c0-6-5-9-7-13Z" />
        <path d="M8 17c0-3 2-5 4-6M32 17c0-3-2-5-4-6" />
        <path d="M5 29V18a3 3 0 0 1 6 0v11M29 29V18a3 3 0 0 1 6 0v11" />
        <path d="M3 29h34M16 29v-5a4 4 0 0 1 8 0v5" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-lg font-bold tracking-tight sm:text-xl ${
            light ? "text-[#faf1e6]" : "text-[#241410]"
          }`}
        >
          Cake &amp; Cake
        </span>
        <span
          className={`mt-1 text-[9px] font-semibold tracking-[0.28em] uppercase ${
            light ? "text-[#f2a922]" : "text-[#6b121b]"
          }`}
        >
          Restaurant
        </span>
      </span>
    </span>
  );
}

export function OrnamentalHeading({
  prefix,
  highlight,
  id,
}: {
  prefix: string;
  highlight: string;
  id?: string;
}) {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5">
      <span
        aria-hidden="true"
        className="hidden h-px w-12 bg-gradient-to-r from-transparent to-[#e88d2a] sm:block sm:w-20"
      />
      <span aria-hidden="true" className="text-xs text-[#e88d2a]">
        ◆
      </span>
      <h2
        id={id}
        className="font-serif text-3xl font-bold tracking-tight text-[#241410] sm:text-4xl lg:text-[2.75rem]"
      >
        {prefix} <span className="text-[#e88d2a]">{highlight}</span>
      </h2>
      <span aria-hidden="true" className="text-xs text-[#e88d2a]">
        ◆
      </span>
      <span
        aria-hidden="true"
        className="hidden h-px w-12 bg-gradient-to-l from-transparent to-[#e88d2a] sm:block sm:w-20"
      />
    </div>
  );
}

export function MughalArchDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative -mt-px w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14 lg:h-16"
      >
        <path
          d="M0,72 L0,36 L656,36 C688,36 704,18 720,4 C736,18 752,36 784,36 L1440,36 L1440,72 Z"
          fill="#faf1e6"
        />
        <path
          d="M0,36 L656,36 C688,36 704,18 720,4 C736,18 752,36 784,36 L1440,36"
          fill="none"
          stroke="#d49b54"
          strokeWidth="1.5"
          opacity="0.7"
        />
      </svg>
      <span className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 text-[10px] text-[#e88d2a] sm:top-6">
        ◆
      </span>
    </div>
  );
}

export function PalaceSilhouette() {
  return (
    <svg
      viewBox="0 0 540 160"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-10 left-0 w-[340px] opacity-22 sm:w-[460px]"
      fill="#4a0e14"
    >
      <path d="M0 160V118h36v-18c0-18 14-28 24-36 10 8 24 18 24 36v18h32V90c0-26 24-44 44-58 20 14 44 32 44 58v28h28v-24c0-14 12-22 20-28 8 6 20 14 20 28v24h34v-36c0-22 20-34 32-44 12 10 32 22 32 44v36h40v42H0Z" />
      <rect x="28" y="66" width="8" height="52" />
      <rect x="294" y="74" width="8" height="44" />
    </svg>
  );
}

export function MandalaWatermark({
  side,
  className,
}: {
  side: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={
        className ??
        `pointer-events-none absolute h-56 w-56 opacity-[0.14] ${
          side === "left" ? "-left-24 top-16" : "-right-24 top-52"
        }`
      }
      fill="none"
      stroke="#c88d48"
      strokeWidth="1.2"
    >
      <circle cx="110" cy="110" r="96" strokeDasharray="4 6" />
      <circle cx="110" cy="110" r="76" />
      <circle cx="110" cy="110" r="52" strokeDasharray="3 5" />
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={i}
          cx="110"
          cy="46"
          rx="14"
          ry="34"
          transform={`rotate(${i * 30} 110 110)`}
        />
      ))}
    </svg>
  );
}
