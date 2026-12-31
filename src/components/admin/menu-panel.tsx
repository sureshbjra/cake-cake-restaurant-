"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Camera, Eye, EyeOff, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import type { Diet, MenuCategory, MenuGroup, MenuItem, MenuOption } from "@/lib/types";
import { GROUP_LABELS } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";
import { api } from "@/components/admin/api";
import { Modal, Switch, useToast } from "@/components/admin/ui";
import { MenuImage } from "@/components/site/menu-image";
import { DietMark } from "@/components/site/diet-mark";

const DIETS: { id: Diet; label: string }[] = [
  { id: "veg", label: "Veg" },
  { id: "egg", label: "Egg" },
  { id: "nonveg", label: "Non-veg" },
  { id: "mixed", label: "Veg & non-veg" },
];

async function uploadPhoto(file: File, name: string) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("name", name);
  const d = await api<{ url: string }>("/api/admin/upload", "POST", fd);
  return d.url;
}

/** Inline price box: saves on Enter or when it loses focus. */
function PriceBox({ value, label, onSave }: { value: number; label: string; onSave: (v: number) => Promise<void> }) {
  const [v, setV] = useState(String(value));
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState(value);
  if (last !== value) {
    setLast(value);
    if (!busy) setV(String(value));
  }
  async function commit() {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0) {
      setV(String(value));
      return;
    }
    if (n === value) return;
    setBusy(true);
    try {
      await onSave(n);
    } catch {
      setV(String(value));
    } finally {
      setBusy(false);
    }
  }
  return (
    <label className={cn("flex items-center rounded-xl border border-[#e5d2be] bg-white pl-2 focus-within:border-[#4a0e14]", busy && "opacity-60")}>
      <span className="text-xs font-semibold text-[#5a4239]">₹</span>
      <input
        inputMode="numeric"
        aria-label={label}
        value={v}
        onChange={(e) => setV(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className="w-16 bg-transparent px-1.5 py-2 text-right text-sm font-bold outline-none"
      />
    </label>
  );
}

type Draft = {
  id?: number;
  categoryId: number;
  name: string;
  description: string;
  diet: Diet;
  price: string;
  options: { label: string; price: string }[];
  image: string;
  note: string;
  available: boolean;
  featured: boolean;
};

function toDraft(i: MenuItem): Draft {
  return {
    id: i.id,
    categoryId: i.categoryId,
    name: i.name,
    description: i.description,
    diet: i.diet,
    price: String(i.price),
    options: i.options.map((o) => ({ label: o.label, price: String(o.price) })),
    image: i.image,
    note: i.note,
    available: i.available,
    featured: i.featured,
  };
}

function ItemEditor({
  draft,
  categories,
  onClose,
  onSaved,
}: {
  draft: Draft;
  categories: MenuCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  async function save() {
    const options: MenuOption[] = d.options
      .filter((o) => o.label.trim())
      .map((o) => ({ label: o.label.trim(), price: Number(o.price) || 0 }));
    const body = {
      categoryId: d.categoryId,
      name: d.name,
      description: d.description,
      diet: d.diet,
      price: options.length ? Math.min(...options.map((o) => o.price)) : Number(d.price) || 0,
      options,
      image: d.image,
      note: d.note,
      available: d.available,
      featured: d.featured,
    };
    setBusy(true);
    try {
      if (d.id) await api(`/api/admin/items/${d.id}`, "PATCH", body);
      else await api("/api/admin/items", "POST", body);
      toast(d.id ? "Saved" : "Item added");
      onSaved();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!d.id || !window.confirm(`Delete "${d.name}" from the menu? This can't be undone. (To hide it for a day, switch off "Available" instead.)`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/items/${d.id}`, "DELETE");
      toast("Deleted");
      onSaved();
    } catch (e) {
      toast((e as Error).message, "err");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <MenuImage src={d.image} alt={d.name || "Photo"} className="h-24 w-24 shrink-0 rounded-2xl" />
        <div className="flex flex-col gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#4a0e14] px-4 py-2 text-sm font-semibold text-[#faf1e6]">
            <Camera className="h-4 w-4" /> {uploading ? "Uploading…" : d.image ? "Change photo" : "Add photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={uploading}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                setUploading(true);
                try {
                  set("image", await uploadPhoto(f, d.name || "dish"));
                } catch (err) {
                  toast((err as Error).message, "err");
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {d.image && (
            <button type="button" onClick={() => set("image", "")} className="text-left text-xs font-semibold text-[#b3261e]">
              Remove photo
            </button>
          )}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Name
        <input className="input" value={d.name} maxLength={80} onChange={(e) => set("name", e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Short description <span className="font-normal text-[#5a4239]">(optional)</span>
        <textarea className="input min-h-20" value={d.description} maxLength={300} onChange={(e) => set("description", e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Section
          <select className="input" value={d.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Type
          <select className="input" value={d.diet} onChange={(e) => set("diet", e.target.value as Diet)}>
            {DIETS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="rounded-2xl border border-[#e5d2be] p-3">
        <legend className="px-1 text-sm font-semibold">Price</legend>
        {d.options.length === 0 ? (
          <div className="flex items-center gap-3">
            <label className="flex items-center rounded-xl border border-[#e5d2be] bg-white pl-3">
              ₹
              <input inputMode="numeric" aria-label="Price" className="w-24 bg-transparent px-2 py-2.5 font-bold outline-none" value={d.price} onChange={(e) => set("price", e.target.value.replace(/[^0-9]/g, ""))} />
            </label>
            <button type="button" className="text-sm font-semibold text-[#4a0e14] underline" onClick={() => set("options", [{ label: "Full", price: d.price }, { label: "Half", price: "" }])}>
              Add sizes (e.g. Full / Half)
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {d.options.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <input className="input flex-1" aria-label={`Size ${i + 1} name`} placeholder="e.g. Half" value={o.label} maxLength={30} onChange={(e) => set("options", d.options.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <label className="flex items-center rounded-xl border border-[#e5d2be] bg-white pl-3">
                  ₹
                  <input inputMode="numeric" aria-label={`Size ${i + 1} price`} className="w-20 bg-transparent px-2 py-2.5 font-bold outline-none" value={o.price} onChange={(e) => set("options", d.options.map((x, j) => (j === i ? { ...x, price: e.target.value.replace(/[^0-9]/g, "") } : x)))} />
                </label>
                <button type="button" aria-label="Remove size" onClick={() => set("options", d.options.filter((_, j) => j !== i))} className="grid h-10 w-10 place-items-center rounded-full text-[#b3261e]">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            {d.options.length < 8 && (
              <button type="button" className="self-start text-sm font-semibold text-[#4a0e14] underline" onClick={() => set("options", [...d.options, { label: "", price: "" }])}>
                + Add another size
              </button>
            )}
          </div>
        )}
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Note for customers <span className="font-normal text-[#5a4239]">(optional, e.g. &quot;Takes 20 minutes&quot;)</span>
        <input className="input" value={d.note} maxLength={300} onChange={(e) => set("note", e.target.value)} />
      </label>

      <div className="flex flex-col gap-3 rounded-2xl bg-white p-3">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          Available to order today
          <Switch checked={d.available} onChange={(v) => set("available", v)} label="Available" />
        </div>
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          Show on the home page
          <Switch checked={d.featured} onChange={(v) => set("featured", v)} label="Featured" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {d.id && (
          <button type="button" onClick={remove} disabled={busy} className="grid h-12 w-12 place-items-center rounded-full border border-[#b3261e]/40 text-[#b3261e]" aria-label="Delete item">
            <Trash2 className="h-5 w-5" />
          </button>
        )}
        <button type="button" onClick={onClose} className="h-12 flex-1 rounded-full border border-[#4a0e14]/30 font-semibold">
          Cancel
        </button>
        <button type="button" onClick={save} disabled={busy || uploading || d.name.trim().length < 2} className="h-12 flex-[2] rounded-full bg-[#4a0e14] font-bold text-[#faf1e6] disabled:opacity-50">
          {busy ? "Saving…" : d.id ? "Save changes" : "Add to menu"}
        </button>
      </div>
    </div>
  );
}

function ItemRow({ item, onPatch, onEdit, onPhoto }: { item: MenuItem; onPatch: (p: Record<string, unknown>, msg?: string) => Promise<void>; onEdit: () => void; onPhoto: (f: File) => Promise<void> }) {
  const [uploading, setUploading] = useState(false);
  return (
    <li className={cn("flex flex-col gap-3 border-t border-[#efe1d1] py-3 first:border-t-0 sm:flex-row sm:items-center", !item.available && "opacity-70")}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <label className="relative shrink-0 cursor-pointer" title="Change photo">
          <MenuImage src={item.image} alt={item.name} className="h-16 w-16 rounded-xl" />
          <span className="absolute -right-1 -bottom-1 grid h-7 w-7 place-items-center rounded-full bg-[#4a0e14] text-[#faf1e6] shadow">
            <Camera className={cn("h-3.5 w-3.5", uploading && "animate-pulse")} />
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label={`Photo for ${item.name}`}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setUploading(true);
              await onPhoto(f).finally(() => setUploading(false));
            }}
          />
        </label>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold">
            <DietMark diet={item.diet} />
            <span className="truncate">{item.name}</span>
          </p>
          {!item.available && <p className="text-xs font-bold text-[#b3261e]">Sold out</p>}
          {item.note && <p className="truncate text-xs text-[#5a4239]">{item.note}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        {item.options.length ? (
          item.options.map((o, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="text-xs font-semibold text-[#5a4239]">{o.label}</span>
              <PriceBox
                value={o.price}
                label={`${item.name} ${o.label} price`}
                onSave={(v) => onPatch({ options: item.options.map((x, j) => (j === i ? { ...x, price: v } : x)) }, `${item.name} (${o.label}) is now ${formatINR(v)}`)}
              />
            </div>
          ))
        ) : (
          <PriceBox value={item.price} label={`${item.name} price`} onSave={(v) => onPatch({ price: v }, `${item.name} is now ${formatINR(v)}`)} />
        )}
        <div className="ml-auto flex items-center gap-1.5 sm:ml-2">
          <button type="button" onClick={() => onPatch({ featured: !item.featured }, item.featured ? "Removed from home page" : "Shown on home page")} aria-label={item.featured ? "Remove from home page" : "Show on home page"} aria-pressed={item.featured} className={cn("grid h-10 w-10 place-items-center rounded-full", item.featured ? "text-[#d98a00]" : "text-[#cbb8a6]")}>
            <Star className={cn("h-5 w-5", item.featured && "fill-current")} />
          </button>
          <Switch checked={item.available} onChange={(v) => onPatch({ available: v }, v ? `${item.name} is back on` : `${item.name} marked sold out`)} label={`${item.name} available`} />
          <button type="button" onClick={onEdit} aria-label={`Edit ${item.name}`} className="grid h-10 w-10 place-items-center rounded-full bg-[#faf1e6]">
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function MenuPanel({ initial }: { initial: MenuCategory[] }) {
  const [menu, setMenu] = useState(initial);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [newSection, setNewSection] = useState<{ name: string; group: MenuGroup } | null>(null);
  const toast = useToast();

  async function reload() {
    const d = await api<{ categories: MenuCategory[] }>("/api/admin/menu");
    setMenu(d.categories);
  }

  function patchLocal(id: number, p: Partial<MenuItem>) {
    setMenu((m) => m.map((c) => ({ ...c, items: c.items.map((i) => (i.id === id ? { ...i, ...p } : i)) })));
  }

  async function patchItem(item: MenuItem, p: Record<string, unknown>, msg?: string) {
    const before = { ...item };
    const local: Partial<MenuItem> = { ...(p as Partial<MenuItem>) };
    if (Array.isArray(p.options) && (p.options as MenuOption[]).length) local.price = Math.min(...(p.options as MenuOption[]).map((o) => o.price));
    patchLocal(item.id, local);
    try {
      await api(`/api/admin/items/${item.id}`, "PATCH", p);
      if (msg) toast(msg);
    } catch (e) {
      patchLocal(item.id, before);
      toast((e as Error).message, "err");
      throw e;
    }
  }

  async function patchCategory(c: MenuCategory, p: Record<string, unknown>, msg?: string) {
    try {
      await api(`/api/admin/categories/${c.id}`, "PATCH", p);
      if (msg) toast(msg);
      await reload();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  }

  async function move(c: MenuCategory, dir: -1 | 1) {
    const idx = menu.findIndex((x) => x.id === c.id);
    const other = menu[idx + dir];
    if (!other) return;
    try {
      await Promise.all([
        api(`/api/admin/categories/${c.id}`, "PATCH", { sort: other.sort }),
        api(`/api/admin/categories/${other.id}`, "PATCH", { sort: c.sort === other.sort ? c.sort + dir : c.sort }),
      ]);
      await reload();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  }

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return menu;
    return menu.map((c) => ({ ...c, items: c.items.filter((i) => i.name.toLowerCase().includes(s)) })).filter((c) => c.items.length || c.name.toLowerCase().includes(s));
  }, [menu, q]);

  const totalItems = menu.reduce((n, c) => n + c.items.length, 0);
  const soldOut = menu.reduce((n, c) => n + c.items.filter((i) => !i.available).length, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-2xl font-bold">Your menu</p>
          <p className="text-sm text-[#5a4239]">
            {totalItems} items in {menu.length} sections{soldOut ? `, ${soldOut} sold out` : ""}. Type a new price and press Enter to save it.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setNewSection({ name: "", group: "restaurant" })} className="h-11 rounded-full border border-[#4a0e14]/30 px-4 text-sm font-semibold">
            + Section
          </button>
          <button type="button" onClick={() => menu[0] && setEditing({ categoryId: menu[0].id, name: "", description: "", diet: "veg", price: "", options: [], image: "", note: "", available: true, featured: false })} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#4a0e14] px-4 text-sm font-bold text-[#faf1e6]">
            <Plus className="h-4 w-4" /> New item
          </button>
        </div>
      </div>

      <label className="sticky top-[108px] z-30 flex items-center gap-2 rounded-full border border-[#e5d2be] bg-white px-4 shadow-sm">
        <Search className="h-4 w-4 text-[#5a4239]" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find an item…" aria-label="Find an item" className="h-12 flex-1 bg-transparent outline-none" />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>

      {filtered.map((c) => {
        const idx = menu.findIndex((x) => x.id === c.id);
        return (
          <section key={c.id} className={cn("rounded-3xl bg-white p-4 shadow-sm", !c.active && "ring-2 ring-dashed ring-[#cbb8a6]")}>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#b3261e] uppercase">{GROUP_LABELS[c.group]}</p>
                <h3 className="font-serif text-xl font-bold">
                  {c.name} <span className="text-sm font-normal text-[#5a4239]">({c.items.length})</span>
                </h3>
                {!c.active && <p className="text-xs font-bold text-[#b3261e]">Hidden from customers</p>}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" disabled={idx <= 0 || !!q} onClick={() => move(c, -1)} aria-label="Move section up" className="grid h-9 w-9 place-items-center rounded-full bg-[#faf1e6] disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" disabled={idx >= menu.length - 1 || !!q} onClick={() => move(c, 1)} aria-label="Move section down" className="grid h-9 w-9 place-items-center rounded-full bg-[#faf1e6] disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => patchCategory(c, { active: !c.active }, c.active ? `${c.name} hidden` : `${c.name} shown`)} aria-label={c.active ? "Hide section" : "Show section"} className="grid h-9 w-9 place-items-center rounded-full bg-[#faf1e6]">
                  {c.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = window.prompt("Section name", c.name);
                    if (name && name.trim() !== c.name) patchCategory(c, { name: name.trim() }, "Section renamed");
                  }}
                  aria-label="Rename section"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#faf1e6]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                {c.items.length === 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete the empty section "${c.name}"?`)) return;
                      try {
                        await api(`/api/admin/categories/${c.id}`, "DELETE");
                        toast("Section deleted");
                        await reload();
                      } catch (e) {
                        toast((e as Error).message, "err");
                      }
                    }}
                    aria-label="Delete section"
                    className="grid h-9 w-9 place-items-center rounded-full bg-[#faf1e6] text-[#b3261e]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <ul>
              {c.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onPatch={(p, msg) => patchItem(item, p, msg).catch(() => undefined)}
                  onEdit={() => setEditing(toDraft(item))}
                  onPhoto={async (f) => {
                    try {
                      const url = await uploadPhoto(f, item.name);
                      await patchItem(item, { image: url }, "Photo updated");
                    } catch (e) {
                      toast((e as Error).message, "err");
                    }
                  }}
                />
              ))}
            </ul>
            <button type="button" onClick={() => setEditing({ categoryId: c.id, name: "", description: "", diet: "veg", price: "", options: [], image: "", note: "", available: true, featured: false })} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4a0e14]">
              <Plus className="h-4 w-4" /> Add item to {c.name}
            </button>
          </section>
        );
      })}
      {filtered.length === 0 && <p className="rounded-3xl bg-white p-8 text-center text-[#5a4239]">Nothing matches &quot;{q}&quot;.</p>}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit item" : "New item"}>
        {editing && (
          <ItemEditor
            key={editing.id ?? "new"}
            draft={editing}
            categories={menu}
            onClose={() => setEditing(null)}
            onSaved={async () => {
              setEditing(null);
              await reload();
            }}
          />
        )}
      </Modal>

      <Modal open={!!newSection} onClose={() => setNewSection(null)} title="New section">
        {newSection && (
          <form
            className="flex flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api("/api/admin/categories", "POST", { name: newSection.name, group: newSection.group, description: "" });
                toast("Section added");
                setNewSection(null);
                await reload();
              } catch (err) {
                toast((err as Error).message, "err");
              }
            }}
          >
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Name
              <input className="input" autoFocus value={newSection.name} maxLength={60} onChange={(e) => setNewSection({ ...newSection, name: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["restaurant", "juice-bar"] as MenuGroup[]).map((g) => (
                <button key={g} type="button" onClick={() => setNewSection({ ...newSection, group: g })} className={cn("h-12 rounded-2xl border text-sm font-semibold", newSection.group === g ? "border-[#4a0e14] bg-[#4a0e14] text-[#faf1e6]" : "border-[#e5d2be] bg-white")}>
                  {GROUP_LABELS[g]}
                </button>
              ))}
            </div>
            <button type="submit" disabled={newSection.name.trim().length < 2} className="h-12 rounded-full bg-[#4a0e14] font-bold text-[#faf1e6] disabled:opacity-50">
              Add section
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
