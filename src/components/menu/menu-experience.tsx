"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ChevronLeft, ChevronRight, LayoutGrid, Phone, Search, X } from "lucide-react";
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
  initialSection = null,
  initialGroup = "all",
}: {
  categories: MenuCategory[];
  acceptingOrders: boolean;
  notice: string;
  initialSection?: string | null;
  initialGroup?: "all" | MenuGroup;
}) {
  const root = useRef<HTMLDivElement>(null);
  const chipBar = useRef<HTMLDivElement>(null);
  const listTop = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [group, setGroup] = useState<"all" | MenuGroup>(initialGroup);
  /* One section open on its own (?section=slug), or null for the full list */
  const [section, setSection] = useState<string | null>(initialSection);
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

  /* A search always looks through everything; otherwise an open section shows alone */
  const sectionOpen = !!section && !q.trim();
  const shown = useMemo(() => (sectionOpen ? filtered.filter((c) => c.slug === section) : filtered), [filtered, section, sectionOpen]);
  const openCat = sectionOpen ? categories.find((c) => c.slug === section) : undefined;
  const chipCats = useMemo(
    () =>
      categories
        .filter((c) => (group === "all" || c.group === group) && c.items.some((i) => matchesDiet(i.diet, diet)))
        .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)),
    [categories, group, diet]
  );
  const openIndex = openCat ? chipCats.findIndex((c) => c.slug === openCat.slug) : -1;
  const prevCat = openIndex > 0 ? chipCats[openIndex - 1] : undefined;
  const nextCat = openIndex >= 0 && openIndex < chipCats.length - 1 ? chipCats[openIndex + 1] : undefined;

  const toList = useCallback((smooth = true) => {
    window.requestAnimationFrame(() => {
      if (!listTop.current) return;
      if (smooth) scrollToEl(listTop.current, -128);
      else {
        const y = listTop.current.getBoundingClientRect().top + window.scrollY - 128;
        const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
      }
    });
  }, []);

  const openSection = useCallback(
    (slug: string | null) => {
      setSection(slug);
      setQ("");
      const url = new URL(window.location.href);
      if (slug) url.searchParams.set("section", slug);
      else url.searchParams.delete("section");
      url.searchParams.delete("dish");
      url.hash = "";
      window.history.pushState(null, "", url);
      toList();
    },
    [toList]
  );

  /* Kitchen and food type: change the list, then bring the dishes on screen (on a phone they sit below the banner) */
  const pickKitchen = useCallback(
    (g: "all" | MenuGroup) => {
      setGroup(g);
      setSection(null);
      const url = new URL(window.location.href);
      url.searchParams.delete("section");
      url.searchParams.delete("dish");
      if (g === "all") url.searchParams.delete("kitchen");
      else url.searchParams.set("kitchen", g);
      url.hash = "";
      window.history.replaceState(null, "", url);
      toList();
    },
    [toList]
  );
  const pickDiet = useCallback(
    (d: DietFilter) => {
      setDiet(d);
      toList();
    },
    [toList]
  );

  /* Phone back button moves between sections and the full list */
  useEffect(() => {
    const onPop = () => {
      const slug = new URLSearchParams(window.location.search).get("section");
      setSection(slug && categories.some((c) => c.slug === slug) ? slug : null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [categories]);

  /* Landing on an open section: bring its dishes on screen */
  useEffect(() => {
    if (!initialSection && initialGroup === "all") return;
    const t = window.setTimeout(() => toList(), 450);
    return () => window.clearTimeout(t);
  }, [initialSection, initialGroup, toList]);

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

  const total = shown.reduce((n, c) => n + c.items.length, 0);
  const groups = GROUP_ORDER;

  useSiteMotion(root, [diet, group, section]);
  /* Dishes are never hidden waiting for a scroll: after any change of section or filter the first ones
     on screen just slide in once, and everything else is already visible. */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", listTop.current).filter((el) => {
          const r = el.getBoundingClientRect();
          return r.top < window.innerHeight && r.bottom > 0;
        });
        if (cards.length) gsap.from(cards.slice(0, 9), { y: 26, opacity: 0, duration: 0.55, ease: "power3.out", stagger: 0.05, clearProps: "all" });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [shown], revertOnUpdate: true }
  );

  /* Search results move cards around: re-measure so the ones now on screen animate in instead of staying hidden */
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(t);
  }, [q]);

  /* Highlight the chip of the section on screen */
  useGSAP(
    () => {
      if (sectionOpen) return;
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
    { scope: root, dependencies: [filtered, sectionOpen], revertOnUpdate: true }
  );

  /* Keep the active chip in view */
  useEffect(() => {
    const bar = chipBar.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-chip="${sectionOpen ? section : active}"]`);
    if (bar && chip) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active, section, sectionOpen]);

  /* Older links: #section opens that section, #restaurant / #juice-bar pick the kitchen, #item-… opens the dish.
     Runs on load and whenever only the hash changes (a link to /menu#… while already on the menu). */
  const handleHash = useCallback(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;
    if (hash === "restaurant" || hash === "juice-bar") {
      pickKitchen(hash);
      return;
    }
    if (hash.startsWith("item-")) {
      const found = categories.flatMap((c) => c.items).find((i) => `item-${i.slug}` === hash);
      if (found) openDetail(found);
      return;
    }
    if (categories.some((c) => c.slug === hash)) openSection(hash);
  }, [categories, openDetail, openSection, pickKitchen]);
  useEffect(() => {
    const t = window.setTimeout(handleHash, 300);
    window.addEventListener("hashchange", handleHash);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("hashchange", handleHash);
    };
  }, [handleHash]);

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
                onClick={() => pickKitchen(g)}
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
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.currentTarget.blur();
                    toList();
                  }
                }}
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
                  onClick={() => pickDiet(f.id)}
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
          <button
            type="button"
            data-chip="__all"
            onClick={() => openSection(null)}
            aria-pressed={!sectionOpen}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
              !sectionOpen ? "bg-[#f2a922] text-[#26130e] shadow-[0_6px_18px_rgba(242,169,34,.35)]" : "bg-white text-[#5a4239] hover:text-[#4a0e14]"
            )}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden /> All
          </button>
          {chipCats.map((c) => {
            const on = sectionOpen ? section === c.slug : active === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                data-chip={c.slug}
                aria-pressed={sectionOpen && section === c.slug}
                onClick={() => openSection(c.slug)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
                  on ? "bg-[#4a0e14] text-[#faf1e6] shadow-[0_6px_18px_rgba(74,14,20,.3)]" : "bg-white text-[#5a4239] hover:text-[#4a0e14]"
                )}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={listTop} className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-8">
        {openCat && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => openSection(null)}
              className="inline-flex items-center gap-2 rounded-full border border-[#4a0e14]/25 bg-white px-4 py-2.5 text-sm font-bold text-[#4a0e14] shadow-sm transition hover:bg-[#4a0e14] hover:text-[#faf1e6]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> All sections
            </button>
            <span className="text-xs font-bold tracking-[0.2em] text-[#c97719] uppercase">{GROUP_LABELS[openCat.group]}</span>
          </div>
        )}
        {!openCat && total > 0 && (group !== "all" || diet !== "all" || q.trim()) && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
            <p className="text-sm font-semibold text-[#241410]">
              {[group !== "all" ? GROUP_LABELS[group] : "Full menu", diet !== "all" ? DIET_FILTERS.find((f) => f.id === diet)?.label : "", q.trim() ? `“${q.trim()}”` : ""]
                .filter(Boolean)
                .join(" · ")}
              : {total} {total === 1 ? "dish" : "dishes"}
            </p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setDiet("all");
                pickKitchen("all");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4a0e14] px-4 py-2 text-sm font-bold text-[#faf1e6]"
            >
              <X className="h-4 w-4" aria-hidden /> Clear filters
            </button>
          </div>
        )}
        {total === 0 && (
          <div className="py-24 text-center">
            <p className="font-serif text-3xl text-[#241410]">Nothing matches that.</p>
            <button type="button" onClick={() => { setQ(""); setDiet("all"); setGroup("all"); setSection(null); }} className="mt-4 rounded-full bg-[#4a0e14] px-6 py-3 font-semibold text-[#faf1e6]">
              Show the full menu
            </button>
          </div>
        )}
        {groups.map((g) => {
          const cats = shown.filter((c) => c.group === g);
          if (!cats.length) return null;
          return (
            <div key={g} id={g} className="scroll-mt-32">
              <div className={cn("mt-10 mb-2 flex items-center gap-4", sectionOpen && "sr-only")}>
                <h2 className="font-serif text-4xl font-bold text-[#4a0e14] sm:text-5xl">{GROUP_LABELS[g]}</h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#c97719] to-transparent" aria-hidden />
              </div>
              {cats.map((c) => (
                <section key={c.slug} id={c.slug} aria-labelledby={`h-${c.slug}`} className={cn("scroll-mt-32", sectionOpen ? "pt-3" : "pt-8")}>
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <h3 id={`h-${c.slug}`} className={cn("font-serif font-bold text-[#241410]", sectionOpen ? "text-4xl sm:text-5xl" : "text-3xl")}>{c.name}</h3>
                      {c.description && <p className="mt-1 text-[#5a4239]">{c.description}</p>}
                    </div>
                    <span className="shrink-0 text-sm text-[#5a4239]">{c.items.length} {c.items.length === 1 ? "item" : "items"}</span>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                    {c.items.map((i) => (
                      <li key={i.id} id={`item-${i.slug}`} data-card className="scroll-mt-36 rounded-[1.5rem]">
                        <MenuCard item={i} onOpen={openDetail} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          );
        })}

        {openCat && (
          <nav aria-label="More sections" className="mt-10 grid gap-3 sm:grid-cols-3">
            {prevCat ? (
              <button type="button" onClick={() => openSection(prevCat.slug)} className="flex items-center gap-2 rounded-2xl bg-white px-4 py-4 text-left font-semibold text-[#4a0e14] shadow-sm">
                <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
                <span className="truncate">{prevCat.name}</span>
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <button type="button" onClick={() => openSection(null)} className="order-first inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4a0e14] px-4 py-4 font-bold text-[#faf1e6] sm:order-none">
              <LayoutGrid className="h-5 w-5" aria-hidden /> Full menu
            </button>
            {nextCat && (
              <button type="button" onClick={() => openSection(nextCat.slug)} className="flex items-center justify-end gap-2 rounded-2xl bg-white px-4 py-4 text-right font-semibold text-[#4a0e14] shadow-sm">
                <span className="truncate">Next: {nextCat.name}</span>
                <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
              </button>
            )}
          </nav>
        )}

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
