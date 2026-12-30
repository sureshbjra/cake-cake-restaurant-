export type CakeFlavorId =
  | "rose-velvet"
  | "belgian-truffle"
  | "salted-caramel"
  | "pistachio-berry";

export interface CakeFlavorSpec {
  id: CakeFlavorId;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  tagline: string;
  name: string;
  shortLabel: string;
  description: string;
  pricePerKg: number;
  baseColor: string;
  frostingColor: string;
  dripColor: string;
  berryColor: string;
  plateAccent: string;
  swatchHex: string;
}

export type MenuCategory = "signature-cakes" | "pastries" | "kitchen" | "drinks";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  isEggless?: boolean;
  isVegetarian: boolean;
  isBestseller?: boolean;
  serves?: string;
  accentGradient: string;
  emoji: string;
}

export const CAKE_FLAVORS: CakeFlavorSpec[] = [
  {
    id: "rose-velvet",
    eyebrow: "THE SLICE",
    headlineTop: "LOVE AT FIRST",
    headlineAccent: "SLICE.",
    tagline: "Velvet crimson crumb. Whipped rose mascarpone. Straight to your table.",
    name: "Rose Velvet Royale",
    shortLabel: "Rose Velvet",
    description:
      "Silky crimson sponge layered with rosewater mascarpone and fresh raspberries.",
    pricePerKg: 1450,
    baseColor: "#c84664",
    frostingColor: "#fff4ef",
    dripColor: "#9c203e",
    berryColor: "#d91e49",
    plateAccent: "#d49b54",
    swatchHex: "#c84664",
  },
  {
    id: "belgian-truffle",
    eyebrow: "THE TRUFFLE",
    headlineTop: "PURE DARK",
    headlineAccent: "VELVET.",
    tagline: "70% Belgian couverture ganache poured warm over espresso cocoa tiers.",
    name: "Dark Belgian Truffle",
    shortLabel: "Belgian Truffle",
    description:
      "70% Belgian couverture ganache over espresso-soaked cocoa tiers.",
    pricePerKg: 1600,
    baseColor: "#4a271c",
    frostingColor: "#6d3e2d",
    dripColor: "#24110a",
    berryColor: "#d49b54",
    plateAccent: "#dfba7d",
    swatchHex: "#4d2b1f",
  },
  {
    id: "salted-caramel",
    eyebrow: "THE CARAMEL",
    headlineTop: "GOLDEN HOUR",
    headlineAccent: "INDULGENCE.",
    tagline: "Slow-simmered sea-salt caramel swirled with toasted almond praline.",
    name: "Salted Caramel Crunch",
    shortLabel: "Salted Caramel",
    description:
      "Golden butter sponge swirled with sea-salt caramel and toasted almond praline.",
    pricePerKg: 1380,
    baseColor: "#d59b56",
    frostingColor: "#fdf3e2",
    dripColor: "#9c5e21",
    berryColor: "#c47d32",
    plateAccent: "#d49b54",
    swatchHex: "#c8863d",
  },
  {
    id: "pistachio-berry",
    eyebrow: "THE PISTACHIO",
    headlineTop: "CRAFTED FOR",
    headlineAccent: "TOASTS.",
    tagline: "Roasted pistachio crumb balanced with bright raspberry compote.",
    name: "Pistachio Berry Dream",
    shortLabel: "Pistachio Berry",
    description:
      "Roasted Iranian pistachio crumb with whipped vanilla cream and berry compote.",
    pricePerKg: 1550,
    baseColor: "#7ea16b",
    frostingColor: "#f7fbf1",
    dripColor: "#537544",
    berryColor: "#c83358",
    plateAccent: "#d49b54",
    swatchHex: "#6f925c",
  },
];

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: "signature-cakes", label: "Signature Cakes" },
  { id: "pastries", label: "Pastries & Tarts" },
  { id: "kitchen", label: "All-Day Kitchen" },
  { id: "drinks", label: "Coffee & Drinks" },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "rose-velvet-cake",
    name: "Rose Velvet Royale",
    category: "signature-cakes",
    price: 1450,
    description:
      "Three-tier velvet sponge with Madagascar vanilla cream cheese frosting and rose petals.",
    isEggless: true,
    isVegetarian: true,
    isBestseller: true,
    serves: "1 kg · Serves 8–10",
    accentGradient: "from-[#f9dce3] via-[#f4c6d1] to-[#e9a3b4]",
    emoji: "🎂",
  },
  {
    id: "belgian-truffle-cake",
    name: "Dark Belgian Truffle",
    category: "signature-cakes",
    price: 1600,
    description:
      "Rich 70% dark chocolate mousse layered with glossy mirror ganache and gold leaf.",
    isEggless: true,
    isVegetarian: true,
    isBestseller: true,
    serves: "1 kg · Serves 8–10",
    accentGradient: "from-[#ebd5c8] via-[#d7b5a1] to-[#c2977e]",
    emoji: "🍫",
  },
  {
    id: "salted-caramel-cake",
    name: "Salted Caramel Crunch",
    category: "signature-cakes",
    price: 1380,
    description:
      "Toasted almond praline, silky dulce de leche cream, and hand-torched meringue kisses.",
    isEggless: true,
    isVegetarian: true,
    serves: "1 kg · Serves 8–10",
    accentGradient: "from-[#fae7cf] via-[#f2cfa2] to-[#e3b278]",
    emoji: "🍯",
  },
  {
    id: "pistachio-berry-cake",
    name: "Pistachio Berry Dream",
    category: "signature-cakes",
    price: 1550,
    description:
      "Nutty pistachio sponge balanced with tart raspberry jam and whipped mascarpone.",
    isEggless: true,
    isVegetarian: true,
    serves: "1 kg · Serves 8–10",
    accentGradient: "from-[#e2efd9] via-[#cde3be] to-[#b4d19f]",
    emoji: "🍓",
  },
  {
    id: "almond-croissant",
    name: "Double-Baked Almond Croissant",
    category: "pastries",
    price: 240,
    description:
      "Flaky laminated butter pastry filled with roasted almond frangipane.",
    isEggless: false,
    isVegetarian: true,
    isBestseller: true,
    serves: "Single piece",
    accentGradient: "from-[#f8e7ce] via-[#efd1a8] to-[#dfb580]",
    emoji: "🥐",
  },
  {
    id: "lemon-meringue-tart",
    name: "Meyer Lemon Meringue Tart",
    category: "pastries",
    price: 290,
    description:
      "Crisp sable shell, zesty citrus curd, and lightly toasted Swiss meringue peaks.",
    isEggless: true,
    isVegetarian: true,
    serves: "Single slice",
    accentGradient: "from-[#fcf3c7] via-[#f7e599] to-[#ecd168]",
    emoji: "🍋",
  },
  {
    id: "hazelnut-paris-brest",
    name: "Hazelnut Paris-Brest",
    category: "pastries",
    price: 340,
    description:
      "Choux pastry ring piped with silky Piedmont hazelnut praline cream.",
    isEggless: false,
    isVegetarian: true,
    serves: "Single piece",
    accentGradient: "from-[#ecd7c7] via-[#dbc0ab] to-[#c9a387]",
    emoji: "🥯",
  },
  {
    id: "truffle-mushroom-flatbread",
    name: "Truffle Mushroom Sourdough",
    category: "kitchen",
    price: 490,
    description:
      "Wild roasted mushrooms, caramelized shallots, thyme, and aged mozzarella on house sourdough.",
    isVegetarian: true,
    isBestseller: true,
    serves: "Serves 2",
    accentGradient: "from-[#ede0d4] via-[#dbc8b8] to-[#c4ac98]",
    emoji: "🍕",
  },
  {
    id: "creamy-pesto-rigatoni",
    name: "Basil Pesto Burrata Pasta",
    category: "kitchen",
    price: 540,
    description:
      "Artisan rigatoni tossed in fresh basil-pine nut pesto crowned with creamy burrata.",
    isVegetarian: true,
    serves: "Single bowl",
    accentGradient: "from-[#e2efd9] via-[#cadfb9] to-[#b0cd9b]",
    emoji: "🍝",
  },
  {
    id: "paneer-brioche-melt",
    name: "Smoked Paneer Brioche Melt",
    category: "kitchen",
    price: 420,
    description:
      "House-baked brioche bun with herb-grilled paneer, pepper relish, and crispy fries.",
    isVegetarian: true,
    serves: "Plate",
    accentGradient: "from-[#fae2c7] via-[#f1ca9d] to-[#e4b075]",
    emoji: "🥪",
  },
  {
    id: "biscoff-cold-brew",
    name: "Lotus Biscoff Iced Latte",
    category: "drinks",
    price: 260,
    description:
      "Single-origin espresso shaken over oat or dairy milk with spiced caramel rim.",
    isVegetarian: true,
    isBestseller: true,
    serves: "350 ml",
    accentGradient: "from-[#eedbc7] via-[#dfc09f] to-[#caa074]",
    emoji: "🧋",
  },
  {
    id: "rose-cardamom-chocolate",
    name: "Rose Cardamom Hot Chocolate",
    category: "drinks",
    price: 240,
    description:
      "Melted Belgian dark chocolate infused with crushed green cardamom and rose petals.",
    isVegetarian: true,
    serves: "250 ml",
    accentGradient: "from-[#f5d5dc] via-[#e5b5c0] to-[#cfa0aa]",
    emoji: "☕",
  },
];

export const RESTAURANT_HIGHLIGHTS = [
  { value: "100%", label: "Baked fresh daily" },
  { value: "45+", label: "Custom cake designs" },
  { value: "24 hr", label: "Express celebrations" },
  { value: "4.9/5", label: "Guest dining rating" },
];
