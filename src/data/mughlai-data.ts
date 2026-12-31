export type MughlaiCategoryId =
  | "all"
  | "biryani"
  | "kebabs"
  | "curries"
  | "breads"
  | "starters"
  | "desserts"
  | "drinks";

export interface MughlaiCategory {
  id: MughlaiCategoryId;
  label: string;
}

export interface MughlaiDish {
  id: string;
  italicTitle: string;
  boldTitle: string;
  category: Exclude<MughlaiCategoryId, "all">;
  price: number;
  originalPrice: number;
  rating: number;
  description: string;
  image: string;
  isVeg: boolean;
  isFeatured?: boolean;
}

export interface ReviewEntry {
  id: string;
  quote: string;
  author: string;
  rating: number;
  variant: "maroon" | "cream";
}

export const MUGHLAI_CATEGORIES: MughlaiCategory[] = [
  { id: "all", label: "All Menu" },
  { id: "biryani", label: "Biryani" },
  { id: "kebabs", label: "Kebabs" },
  { id: "curries", label: "Curries" },
  { id: "breads", label: "Breads" },
  { id: "starters", label: "Starters" },
  { id: "desserts", label: "Desserts" },
  { id: "drinks", label: "Drinks" },
];

export const MUGHLAI_DISHES: MughlaiDish[] = [
  {
    id: "jeera-chawal",
    italicTitle: "Jeera",
    boldTitle: "Chawal",
    category: "biryani",
    price: 220,
    originalPrice: 280,
    rating: 4.5,
    description: "Aromatic, soft, and flavourful basmati rice tempered with cumin.",
    image: "/images/dish-jeera.webp",
    isVeg: true,
    isFeatured: true,
  },
  {
    id: "mughlai-chicken",
    italicTitle: "Mughlai",
    boldTitle: "Chicken",
    category: "curries",
    price: 420,
    originalPrice: 520,
    rating: 4.8,
    description: "Tender chicken simmered in a rich, velvety royal saffron gravy.",
    image: "/images/dish-chicken.webp",
    isVeg: false,
    isFeatured: true,
  },
  {
    id: "palak-paneer",
    italicTitle: "Palak",
    boldTitle: "Paneer",
    category: "curries",
    price: 360,
    originalPrice: 440,
    rating: 4.6,
    description: "Soft seared paneer cubes in a slow-spiced emerald spinach gravy.",
    image: "/images/dish-palak.webp",
    isVeg: true,
    isFeatured: true,
  },
  {
    id: "dum-biryani",
    italicTitle: "Shahi",
    boldTitle: "Biryani",
    category: "biryani",
    price: 480,
    originalPrice: 580,
    rating: 4.9,
    description: "Slow-sealed copper handi biryani layered with saffron & mint.",
    image: "/images/mughlai-handi.webp",
    isVeg: false,
    isFeatured: true,
  },
  {
    id: "seekh-kebab",
    italicTitle: "Nawab",
    boldTitle: "Kebabs",
    category: "kebabs",
    price: 390,
    originalPrice: 470,
    rating: 4.7,
    description: "Char-grilled smoky seekh kebabs served with red onion & lemon.",
    image: "/images/review-kebabs.webp",
    isVeg: false,
    isFeatured: true,
  },
  {
    id: "garlic-naan",
    italicTitle: "Butter",
    boldTitle: "Naan",
    category: "breads",
    price: 95,
    originalPrice: 120,
    rating: 4.5,
    description: "Tandoor-blistered leavened flatbread brushed with garlic ghee.",
    image: "/images/dish-jeera.webp",
    isVeg: true,
  },
  {
    id: "paneer-tikka",
    italicTitle: "Tandoori",
    boldTitle: "Starters",
    category: "starters",
    price: 320,
    originalPrice: 390,
    rating: 4.6,
    description: "Saffron-yogurt marinated skewers kissed by glowing charcoal embers.",
    image: "/images/review-kebabs.webp",
    isVeg: true,
  },
  {
    id: "kesar-kheer",
    italicTitle: "Kesar",
    boldTitle: "Kheer",
    category: "desserts",
    price: 190,
    originalPrice: 240,
    rating: 4.8,
    description: "Chilled saffron-pistachio rice pudding finished with rose petals.",
    image: "/images/mughlai-hero.webp",
    isVeg: true,
  },
  {
    id: "rose-lassi",
    italicTitle: "Royal",
    boldTitle: "Lassi",
    category: "drinks",
    price: 160,
    originalPrice: 200,
    rating: 4.7,
    description: "Whipped sweet curd swirled with damask rose and crushed cardamom.",
    image: "/images/mughlai-hero.webp",
    isVeg: true,
  },
];

export const LEGACY_PILLARS = [
  {
    title: "Royal Origins",
    description: "Recipes inspired by the grandeur of historic Mughal courts.",
    icon: "crown" as const,
  },
  {
    title: "Rich & Aromatic",
    description: "Hand-roasted whole spices and patient slow dum cooking.",
    icon: "leaf" as const,
  },
  {
    title: "Timeless Favourites",
    description: "Iconic biryanis and curries loved across generations.",
    icon: "chef" as const,
  },
];

export const REVIEWS: ReviewEntry[] = [
  {
    id: "r1",
    quote: "Authentic flavours and rich taste. A true Mughlai experience!",
    author: "Arjun M.",
    rating: 5,
    variant: "maroon",
  },
  {
    id: "r2",
    quote: "The kebabs were perfectly cooked and full of smoky flavour.",
    author: "Priya R.",
    rating: 5,
    variant: "cream",
  },
  {
    id: "r3",
    quote: "Great food, warm ambience and excellent table service!",
    author: "Karthik S.",
    rating: 5,
    variant: "cream",
  },
  {
    id: "r4",
    quote: "Loved the copper-handi biryani! A must visit for Mughlai lovers.",
    author: "Nisha K.",
    rating: 5,
    variant: "maroon",
  },
];

/**
 * Restaurant contact details for the "Visit us" block in the footer.
 * TODO(owner): fill these in with the real details. Any field left empty
 * is simply not shown on the site, so nothing invented is ever displayed.
 */
export const RESTAURANT_INFO = {
  address: "Opposite Pius Hospital, Nithiravilai",
  town: "Nithiravilai",
  phone: "72005 45098",
  phoneHref: "tel:+917200545098",
  hours: "",
  mapUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
};

export const MARQUEE_WORDS = [
  "Arabic Mandi Biryani",
  "Shahi Biryani",
  "Nawab Kebabs",
  "Mughlai Chicken",
  "Butter Naan",
  "Kesar Kheer",
  "Royal Lassi",
  "Palak Paneer",
  "Slow Dum Cooking",
];

/**
 * The photo on the home page's 3D banner platter. Replace this one file
 * (a square image, 1024×1024 works well) with the restaurant's own photo.
 * Current photo: Adobe Stock #1148423580, free licence.
 */
export const HERO_IMAGE = "/images/hero-dish.webp";
