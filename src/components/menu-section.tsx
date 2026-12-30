"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Check, Plus, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from "@/data/bakery-data";
import { formatINR } from "@/lib/utils";
import { useBakeryStore } from "@/store/use-bakery-store";

function InteractiveTiltCard({
  item,
  onAdd,
  justAdded,
}: {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  justAdded: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      whileHover={{ y: -4 }}
      className="h-full will-change-transform"
    >
      <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[0_18px_46px_rgba(36,22,16,0.12)]">
        <div
          className={`flex items-center justify-between bg-gradient-to-r ${item.accentGradient} px-6 py-5`}
        >
          <span
            className="text-4xl transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6"
            role="img"
            aria-label={item.name}
          >
            {item.emoji}
          </span>
          <div className="flex flex-wrap justify-end gap-1.5">
            {item.isBestseller && (
              <Badge variant="default" className="bg-white/90 text-primary">
                Bestseller
              </Badge>
            )}
            {item.isEggless && <Badge variant="success">Eggless Option</Badge>}
          </div>
        </div>

        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{item.name}</CardTitle>
            {item.serves && (
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                {item.serves}
              </p>
            )}
          </div>
          <p className="shrink-0 font-serif text-xl font-bold text-primary">
            {formatINR(item.price)}
          </p>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant={justAdded ? "accent" : "default"}
              onClick={() => onAdd(item)}
              className="min-h-10 transition-transform active:scale-95"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Added to Box
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add to Order Box
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function MenuSection() {
  const [activeCategory, setActiveCategory] =
    useState<MenuCategory>("signature-cakes");
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const addToCart = useBakeryStore((s) => s.addToCart);
  const setCartOpen = useBakeryStore((s) => s.setCartOpen);

  const visibleItems = MENU_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const handleAdd = (item: MenuItem) => {
    addToCart(item);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === item.id ? null : curr));
    }, 1200);
    setCartOpen(true);
  };

  return (
    <section
      id="menu"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="reveal-item mx-auto max-w-2xl text-center">
        <Badge variant="gold" className="mb-4">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Curated Patisserie &amp; Kitchen
        </Badge>
        <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Baked from scratch, plated with warmth
        </h2>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Hover over cards for depth tilt, filter categories, and build your
          celebration preorder box.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
      >
        {MENU_CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category.id)}
              className={`relative min-h-11 rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeMenuTab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-primary shadow-sm"
                />
              )}
              {category.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="mt-10 grid gap-6 sm:grid-cols-2"
        >
          {visibleItems.map((item) => (
            <InteractiveTiltCard
              key={item.id}
              item={item}
              onAdd={handleAdd}
              justAdded={recentlyAddedId === item.id}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
