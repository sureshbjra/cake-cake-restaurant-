/**
 * Items and prices for the /cake and /restaurant pages.
 * Every name and price here is copied from the restaurant's own menu
 * (the same data as the ordering app). Nothing is invented: an item with
 * no known price says so instead of showing one.
 */

export type FeastItem = {
  name: string;
  /** Lowest price in rupees, or null when the menu gives none. */
  price: number | null;
  /** Size options from the menu, e.g. Half / Full. */
  options?: { label: string; price: number }[];
  image: string;
  note?: string;
};

/** Real photos. Cake photos are free Adobe Stock licences; see image credits. */
export const CAKE_PHOTOS = {
  hero: "/images/cake/cake-glaze.webp",
  slice: "/images/cake/layer-slice.webp",
  redVelvet: "/images/cake/red-velvet.webp",
  candles: "/images/cake/birthday-candles.webp",
};

/** Sweet things on the menu, with menu prices. */
export const SWEET_ITEMS: FeastItem[] = [
  { name: "Chocolate Milk Shake", price: 80, image: "/images/cake/chocolate-milk-shake.webp" },
  { name: "Oreo Milk Shake", price: 90, image: "/images/cake/oreo-milk-shake.webp" },
  { name: "Chocolate Scoop", price: 25, image: "/images/cake/chocolate-scoop.webp" },
  { name: "Strawberry Sharjah Shake", price: 90, image: "/images/cake/strawberry-sharjah-shake.webp" },
  { name: "Royal Falooda", price: 120, image: "/images/cake/royal-falooda.webp" },
  { name: "Foreign Special Falooda", price: 180, image: "/images/cake/foreign-special-falooda.webp" },
];

/** Cakes seen at the bakery counter in the restaurant's own video. No prices given. */
export const BAKERY_CAKES: FeastItem[] = [
  { name: "Chocolate Cake", price: null, image: CAKE_PHOTOS.hero, note: "Whole cakes at our bakery counter" },
  { name: "Red Velvet Cake", price: null, image: CAKE_PHOTOS.redVelvet, note: "Whole cakes at our bakery counter" },
];

export const BIRYANI_PHOTOS = {
  hero: "/images/restaurant/kolunthiya-biryani.webp",
  plate: "/images/restaurant/chicken-dum-biryani.webp",
  dum: "/images/restaurant/beef-biryani.webp",
};

export const BIRYANI_ITEMS: FeastItem[] = [
  { name: "Kolunthiya Biryani", price: 180, image: "/images/restaurant/kolunthiya-biryani.webp", note: "New" },
  { name: "Chicken Dum Biryani", price: 160, image: "/images/restaurant/chicken-dum-biryani.webp" },
  { name: "Chicken 65 Biryani", price: 180, image: "/images/restaurant/chicken-65-biryani.webp" },
  { name: "Beef Biryani", price: 180, image: "/images/restaurant/beef-biryani.webp" },
  {
    name: "Peri Peri Mandi",
    price: 280,
    options: [
      { label: "Quarter", price: 280 },
      { label: "Half", price: 450 },
      { label: "Full", price: 750 },
    ],
    image: "/images/restaurant/peri-peri-mandi.webp",
  },
  {
    name: "Grilled Mandi",
    price: 400,
    options: [
      { label: "Half", price: 400 },
      { label: "Full", price: 700 },
    ],
    image: "/images/restaurant/grilled-mandi.webp",
  },
];

export const BUCKET_BIRYANI: FeastItem = {
  name: "Chicken Dum Bucket Biryani",
  price: 480,
  options: [
    { label: "Half", price: 480 },
    { label: "Full", price: 799 },
  ],
  image: "/images/restaurant/chicken-dum-biryani.webp",
};
