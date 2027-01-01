"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronRight, Phone, Search, X } from "lucide-react";
import type { Diet, MenuCategory, MenuGroup, MenuItem } from "@/lib/types";
import { GROUP_LABELS } from "@/lib/types";
import { SITE } from "@/lib/site";
import { cn, formatINR } from "@/lib/utils";
import { useSiteMotion } from "@/components/motion/use-site-motion";
import { scrollToEl } from "@/components/smooth-scroll-provider";
import { MenuImage } from "@/components/site/menu-image";
import { DietMark } from "@/components/site/diet-mark";
import { AddToCart } from "@/components/site/add-to-cart";
import { ProductDetails } from "@/components/menu/product-details";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type DietFilter = "all" | "veg" | "nonveg" | "egg";
const GROUP_ORDER: MenuGroup[] = ["restaurant", "juice-bar"];

const DIET_FILTERS: { id: DietFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "veg", label: "Veg" },
  { id: "nonveg", label: "Non-veg" },
  { id: "egg", label: "Egg" },
];

function matchesDiet(d: Diet, f: DietFilter) {
  if (f === "all") return true;
  if (d === "mixed") return f === "veg" || f === "nonveg" || f === "egg";
  return d === f;
}

export function MenuExperience({
  categories,
  acceptingOrders,
  notice,
}: {
  categories: MenuCategory[];
  acceptingOrders: boolean;
  notice: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const chipBar = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [group, setGroup] = useState<"all" | MenuGroup>("all");
  const [active, setActive] = useState(
    () => (categories.find((c) => c.group === GROUP_ORDER[0]) ?? categories[0])?.slug ?? ""
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return categories
      .filter((c) => group === "all" || c.group === group)
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (i) =>
            matchesDiet(i.diet, diet) &&
            (!needle || i.name.toLowerCase().includes(needle) || c.name.toLowerCase().includes(needle) || i.description.toLowerCase().includes(needle))
        ),
      }))
      .filter((c) => c.items.length > 0)
      .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
  }, [categories, q, diet, group]);

  /* Product details sheet: ?dish=slug keeps a shareable link to the open dish */
  const [detail, setDetail] = useState<MenuItem | null>(null);
  const detailSection = useMemo(() => (detail ? categories.find((c) => c.id === detail.categoryId) : undefined), [detail, categories]);
  const related = useMemo(
    () => (detail && detailSection ? detailSection.items.filter((i) => i.id !== detail.id && i.available).slice(0, 6) : []),
    [detail, detailSection]
  );
  const openDetail = useCallback((item: MenuItem) => {
    setDetail(item);
    const url = new URL(window.location.href);
    url.searchParams.set("dish", item.slug);
    url.hash = "";
    window.history.replaceState(null, "", url);
  }, []);
  const closeDetail = useCallback(() => {
    setDetail(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("dish");
    window.history.replaceState(null, "", url);
  }, []);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("dish");
    if (!slug) return;
    const found = categories.flatMap((c) => c.items).find((i) => i.slug === slug);
    if (!found) return;
    const t = window.setTimeout(() => setDetail(found), 300);
    return () => window.clearTimeout(t);
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = filtered.reduce((n, c) => n + c.items.length, 0);
  const groups = GROUP_ORDER;

  useSiteMotion(root, [q, diet, group]);

  /* Highlight the chip of the section on screen */
  useGSAP(
    () => {
      const triggers = filtered.map((c) =>
        ScrollTrigger.create({
          trigger: `#${c.slug}`,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setActive(c.slug),
        })
      );
      return () => triggers.forEach((t) => t.kill());
    },
    { scope: root, dependencies: [filtered], revertOnUpdate: true }
  );

  /* Keep the active chip in view */
  useEffect(() => {
    const bar = chipBar.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (bar && chip) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  /* Jump to #section or #item-… from links on the home page */
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        scrollToEl(el, -140);
        if (hash.startsWith("item-")) {
          gsap.fromTo(el, { boxShadow: "0 0 0 0 rgba(242,169,34,0.9)" }, { boxShadow: "0 0 0 14px rgba(242,169,34,0)", duration: 1.4, repeat: 2, delay: 0.9 });
        }
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, []);

  const go = (slug: string) => {
    const el = document.getElementById(slug);
    if (el) scrollToEl(el, -130);
  };

  return (
    <div ref={root} className="bg-[#faf1e6]">
      {/* Banner */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_80%_0%,#6b121b,#26130e_60%,#1d0e0a)] px-5 pt-28 pb-10 text-[#faf1e6] sm:px-8 sm:pt-36 sm:pb-14">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#f2a922_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="relative mx-auto max-w-7xl">
          <p data-reveal className="text-xs font-bold tracking-[0.3em] text-[#f2a922] uppercase">
            {SITE.name} · {SITE.town}
          </p>
          <h1 data-split className="mt-3 font-serif text-5xl font-bold tracking-tight sm:text-7xl">
            Our Menu
          </h1>
          <p data-reveal className="mt-3 max-w-xl text-[#faf1e6]/75">
            Tap <span className="font-semibold text-[#f2a922]">Add</span> on anything you like, then place your order. We call or WhatsApp to confirm, and you pay when you get your food.
          </p>
          {!acceptingOrders && (
            <p className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#f2a922] px-4 py-3 font-semibold text-[#26130e]">
              Online orders are paused right now. Call <a className="underline" href={SITE.phoneHref}>{SITE.phone}</a> to order.
            </p>
          )}
          {notice && <p className="mt-4 max-w-xl rounded-2xl border border-[#f2a922]/40 bg-white/5 px-4 py-3 text-sm">{notice}</p>}
          <div data-reveal role="radiogroup" aria-label="Kitchen" className="mt-7 inline-flex w-full gap-1 rounded-full border border-[#f2a922]/30 bg-black/20 p-1 sm:w-auto">
            {(["all", "restaurant", "juice-bar"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={group === g}
                onClick={() => {
                  setGroup(g);
                  window.requestAnimationFrame(() => root.current && scrollToEl(root.current, 0));
                }}
                className={cn(
                  "flex-1 rounded-full px-5 py-2.5 text-sm font-bold transition-all sm:flex-none",
                  group === g ? "bg-[#faf1e6] text-[#4a0e14] shadow-[0_6px_18px_rgba(0,0,0,.25)]" : "text-[#faf1e6]/75 hover:text-white"
                )}
              >
                {g === "all" ? "Full menu" : GROUP_LABELS[g]}
              </button>
            ))}
          </div>
          <div data-reveal className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1 sm:max-w-md">
              <span className="sr-only">Search the menu</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5a4239]" aria-hidden />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                enterKeyHint="search"
                placeholder="Search mandi, shawarma, mango…"
                className="h-13 w-full rounded-full bg-[#faf1e6] pr-11 pl-12 text-base text-[#241410] placeholder:text-[#5a4239]/60 focus:outline-none focus:ring-4 focus:ring-[#f2a922]/40"
              />
              {q && (
                <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-[#5a4239]" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <div role="radiogroup" aria-label="Food type" className="flex gap-1.5 rounded-full bg-white/10 p-1.5">
              {DIET_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={diet === f.id}
                  onClick={() => setDiet(f.id)}
                  className={cn(
                    "flex-1 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap transition sm:flex-none sm:px-4",
                    diet === f.id ? "bg-[#f2a922] text-[#26130e]" : "text-[#faf1e6]/80 hover:text-white"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky section chips */}
      <div className="sticky top-[60px] z-30 border-b border-[#e5d2be] bg-[#faf1e6]/92 backdrop-blur-xl">
        <div ref={chipBar} className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:px-8" data-lenis-prevent>
          {filtered.map((c) => (
            <button
              key={c.slug}
              type="button"
              data-chip={c.slug}
              onClick={() => go(c.slug)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
                active === c.slug ? "bg-[#4a0e14] text-[#faf1e6] shadow-[0_6px_18px_rgba(74,14,20,.3)]" : "bg-white text-[#5a4239] hover:text-[#4a0e14]"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-8">
        {total === 0 && (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl text-[#241410]">Nothing matches that.</p>
            <button type="button" onClick={() => { setQ(""); setDiet("all"); setGroup("all"); }} className="mt-4 rounded-full bg-[#4a0e14] px-6 py-3 font-semibold text-[#faf1e6]">
              Show the full menu
            </button>
          </div>
        )}
        {groups.map((g) => {
          const cats = filtered.filter((c) => c.group === g);
          if (!cats.length) return null;
          return (
            <div key={g} id={g} className="scroll-mt-32">
              <div className="mt-10 mb-2 flex items-center gap-4">
                <h2 data-split className="font-serif text-4xl font-bold text-[#4a0e14] sm:text-5xl">{GROUP_LABELS[g]}</h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#c97719] to-transparent" aria-hidden />
              </div>
              {cats.map((c) => (
                <section key={c.slug} id={c.slug} aria-labelledby={`h-${c.slug}`} className="scroll-mt-32 pt-8">
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <h3 id={`h-${c.slug}`} data-split className="font-serif text-3xl font-bold text-[#241410]">{c.name}</h3>
                      {c.description && <p data-reveal className="mt-1 text-[#5a4239]">{c.description}</p>}
                    </div>
                    <span className="shrink-0 text-sm text-[#5a4239]">{c.items.length} {c.items.length === 1 ? "item" : "items"}</span>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                    {c.items.map((i) => (
                      <li key={i.id} id={`item-${i.slug}`} data-pop className="scroll-mt-36 rounded-[1.5rem]">
                        <MenuCard item={i} onOpen={openDetail} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          );
        })}

        <div className="mt-16 rounded-[2rem] bg-[#26130e] px-6 py-10 text-center text-[#faf1e6]">
          <p className="font-serif text-3xl font-bold">Prefer to order by phone?</p>
          <a href={SITE.phoneHref} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f2a922] px-7 py-4 font-bold text-[#26130e]">
            <Phone className="h-5 w-5" aria-hidden /> Call {SITE.phone}
          </a>
        </div>
      </div>

      <ProductDetails item={detail} sectionName={detailSection?.name ?? ""} related={related} onClose={closeDetail} onOpen={openDetail} />
    </div>
  );
}

function MenuCard({ item, onOpen }: { item: MenuItem; onOpen: (item: MenuItem) => void }) {
  return (
    <article
      className={cn(
        "group flex h-full gap-3 overflow-hidden rounded-[1.5rem] border border-[#e5d2be]/70 bg-white p-2.5 shadow-[0_10px_30px_rgba(38,19,14,.06)] transition-shadow hover:shadow-[0_18px_44px_rgba(38,19,14,.14)] sm:flex-col sm:p-0",
        !item.available && "opacity-70"
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        aria-label={`View details of ${item.name}`}
        className="relative block h-28 w-28 shrink-0 cursor-pointer overflow-hidden rounded-2xl sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-none"
      >
        <MenuImage
          src={item.image}
          alt={item.name}
          className="h-full w-full"
          imgClassName={cn("transition duration-700 group-hover:scale-110", !item.available && "grayscale")}
        />
        {item.featured && (
          <span className="absolute top-2 left-2 rounded-full bg-[#f2a922] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#26130e] uppercase sm:top-3 sm:left-3 sm:px-3 sm:py-1 sm:text-xs">
            Favourite
          </span>
        )}
        <span aria-hidden className="absolute right-2 bottom-2 hidden rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#4a0e14] shadow sm:inline-flex sm:opacity-0 sm:transition sm:group-hover:opacity-100">
          View details
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2 py-1 pr-1 sm:p-5 sm:pt-4">
        <div className="flex items-start gap-2">
          <DietMark diet={item.diet} className="mt-1 shrink-0" />
          <h4 className="font-serif text-lg leading-snug font-bold text-[#241410] sm:text-xl">
            <button type="button" onClick={() => onOpen(item)} className="text-left hover:text-[#6b121b]">
              {item.name}
            </button>
          </h4>
        </div>
        {item.description && <p className="line-clamp-2 text-sm text-[#5a4239]">{item.description}</p>}
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="-mt-1 inline-flex w-fit items-center gap-0.5 text-xs font-bold text-[#c97719] hover:text-[#6b121b]"
        >
          View details <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </button>
        {item.options.length > 0 && !item.available && (
          <p className="text-xs text-[#5a4239]">{item.options.map((o) => `${o.label} ${formatINR(o.price)}`).join(" · ")}</p>
        )}
        <AddToCart item={item} className="mt-auto" />
      </div>
    </article>
  );
}
