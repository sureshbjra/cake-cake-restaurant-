export interface HeroSlide {
  id: string;
  sectionCode: string;
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  subcopy: string;
  ctaLabel: string;
  ctaHref: string;
  dishLabel: string;
  accentNote: string;
}

export type RossoMenuCategory =
  | "pasta"
  | "antipasti"
  | "mains"
  | "dolci";

export interface RossoMenuItem {
  id: string;
  name: string;
  category: RossoMenuCategory;
  price: number;
  description: string;
  isSignature?: boolean;
  isVegetarian?: boolean;
  pairing?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "twirl",
    sectionCode: "01",
    eyebrow: "THE TWIRL",
    headlineLine1: "LOVE AT FIRST",
    headlineLine2: "TWIRL.",
    subcopy: "Fresh from the sea. Straight to your heart.",
    ctaLabel: "EXPLORE THE MENU",
    ctaHref: "#menu",
    dishLabel: "Spaghetti ai Gamberi",
    accentNote: "San Marzano · Wild Tiger Prawn · Sweet Basil",
  },
  {
    id: "truffle",
    sectionCode: "01",
    eyebrow: "THE CRAFT",
    headlineLine1: "HAND-ROLLED",
    headlineLine2: "EVERY DAWN.",
    subcopy: "Silky egg ribbons folded in aged Parmigiano and black truffle.",
    ctaLabel: "VIEW SIGNATURES",
    ctaHref: "#signature",
    dishLabel: "Tagliatelle al Tartufo",
    accentNote: "Umbrian Truffle · 36-Month Parmigiano",
  },
  {
    id: "fire",
    sectionCode: "01",
    eyebrow: "THE TABLE",
    headlineLine1: "POURED DARK.",
    headlineLine2: "SERVED WARM.",
    subcopy: "Candlelit evenings, wood-fired classics, and unhurried conversation.",
    ctaLabel: "RESERVE A TABLE",
    ctaHref: "#reserve",
    dishLabel: "Rigatoni alla Vodka",
    accentNote: "Calabrian Chili · Burrata · Charred Garlic",
  },
];

export const ROSSO_CATEGORIES: { id: RossoMenuCategory; label: string }[] = [
  { id: "pasta", label: "Handmade Pasta" },
  { id: "antipasti", label: "Antipasti" },
  { id: "mains", label: "From the Fire" },
  { id: "dolci", label: "Dolci & Espresso" },
];

export const ROSSO_MENU_ITEMS: RossoMenuItem[] = [
  {
    id: "spaghetti-gamberi",
    name: "Spaghetti ai Gamberi",
    category: "pasta",
    price: 980,
    description:
      "House-extruded bronze-die spaghetti tossed in roasted San Marzano reduction, seared tiger prawns, garlic confit, and fresh basil.",
    isSignature: true,
    pairing: "Pairs with Vermentino",
  },
  {
    id: "tagliatelle-tartufo",
    name: "Tagliatelle al Tartufo",
    category: "pasta",
    price: 1120,
    description:
      "Silky egg ribbon pasta emulsified with cultured Alpine butter, shaved black truffle, and 36-month Parmigiano-Reggiano.",
    isSignature: true,
    isVegetarian: true,
    pairing: "Pairs with Barolo",
  },
  {
    id: "rigatoni-vodka",
    name: "Spicy Rigatoni alla Vodka",
    category: "pasta",
    price: 840,
    description:
      "Calabrian chili tomato cream folded over al dente rigatoni with whipped burrata and crispy rosemary crumbs.",
    isVegetarian: true,
    pairing: "Pairs with Chianti Classico",
  },
  {
    id: "cacio-e-pepe",
    name: "Tonnarelli Cacio e Pepe",
    category: "pasta",
    price: 760,
    description:
      "Roman-style squared spaghetti emulsified with toasted Tellicherry black pepper and aged Pecorino Romano.",
    isVegetarian: true,
    pairing: "Pairs with Pinot Grigio",
  },
  {
    id: "burrata-pomodoro",
    name: "Heirloom Burrata & Fig",
    category: "antipasti",
    price: 680,
    description:
      "Creamy Pugliese burrata with charred sourdough, balsamic glaze, roasted tomatoes, and wild oregano.",
    isSignature: true,
    isVegetarian: true,
  },
  {
    id: "truffle-arancini",
    name: "Wild Mushroom Arancini",
    category: "antipasti",
    price: 620,
    description:
      "Crisp saffron risotto spheres filled with porcini ragu and melted fontina over truffle aioli.",
    isVegetarian: true,
  },
  {
    id: "carpaccio-barbabietola",
    name: "Roasted Beet Carpaccio",
    category: "antipasti",
    price: 540,
    description:
      "Paper-thin ruby beetroot dressed with citrus olive oil, toasted pistachio dust, and aged ricotta salata.",
    isVegetarian: true,
  },
  {
    id: "wood-fired-margherita",
    name: "Margherita Verace",
    category: "mains",
    price: 720,
    description:
      "72-hour fermented dough blistered in a stone oven with crushed San Marzano, fior di latte, and sweet basil.",
    isSignature: true,
    isVegetarian: true,
  },
  {
    id: "branzino-limone",
    name: "Grilled Sea Bass al Limone",
    category: "mains",
    price: 1290,
    description:
      "Crispy-skinned Mediterranean sea bass with charred Amalfi lemon, caper butter, and blistered olives.",
  },
  {
    id: "eggplant-parmigiana",
    name: "Melanzane alla Parmigiana",
    category: "mains",
    price: 790,
    description:
      "Slow-baked layered eggplant with velvety tomato passata, smoked provola, and crisp basil leaves.",
    isVegetarian: true,
  },
  {
    id: "tiramisu-classico",
    name: "Tiramisu della Casa",
    category: "dolci",
    price: 490,
    description:
      "Espresso-soaked savoiardi layered with whipped mascarpone zabaglione and bitter Valrhona cocoa.",
    isSignature: true,
    isVegetarian: true,
  },
  {
    id: "pistachio-panna-cotta",
    name: "Sicilian Pistachio Panna Cotta",
    category: "dolci",
    price: 460,
    description:
      "Silky vanilla cream topped with roasted Bronte pistachio crumble and warm sour cherry reduction.",
    isVegetarian: true,
  },
];

export const ROSSO_HIGHLIGHTS = [
  { value: "72 hr", label: "Naturally leavened dough" },
  { value: "100%", label: "Hand-rolled daily pasta" },
  { value: "40+", label: "Old-world wine labels" },
  { value: "4.9/5", label: "Fine-dining rating" },
];
