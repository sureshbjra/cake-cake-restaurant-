export type Diet = "veg" | "egg" | "nonveg" | "mixed";
export type MenuGroup = "juice-bar" | "restaurant";

export interface MenuOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  slug: string;
  name: string;
  description: string;
  diet: Diet;
  price: number;
  options: MenuOption[];
  image: string;
  available: boolean;
  featured: boolean;
  sort: number;
  note: string;
}

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  group: MenuGroup;
  description: string;
  sort: number;
  active: boolean;
  items: MenuItem[];
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export type OrderType = "pickup" | "delivery";

export interface OrderLine {
  id: number;
  itemId: number | null;
  name: string;
  optionLabel: string | null;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNo: number;
  publicCode: string;
  customerName: string;
  phone: string;
  orderType: OrderType;
  address: string;
  notes: string;
  subtotal: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: OrderLine[];
}

export interface ShopSettings {
  acceptingOrders: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  orderNotice: string;
}

export const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const GROUP_LABELS: Record<MenuGroup, string> = {
  "juice-bar": "Juice Bar",
  restaurant: "Restaurant",
};
