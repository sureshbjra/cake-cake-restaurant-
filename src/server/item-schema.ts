import { z } from "zod";

export const optionSchema = z.object({
  label: z.string().trim().min(1).max(30),
  price: z.number({ error: "Enter a price" }).int("Use whole rupees").min(0, "Price can't be below ₹0").max(100000, "That price looks too high"),
});

export const itemFields = {
  categoryId: z.number().int().positive(),
  name: z.string().trim().min(2, "Name is too short").max(80),
  description: z.string().trim().max(300),
  diet: z.enum(["veg", "egg", "nonveg", "mixed"]),
  price: z.number({ error: "Enter a price" }).int("Use whole rupees").min(0, "Price can't be below ₹0").max(100000, "That price looks too high"),
  options: z.array(optionSchema).max(8),
  image: z
    .string()
    .trim()
    .max(300)
    .refine((s) => s === "" || /^\/(images|media)\/[a-zA-Z0-9/_.-]+$/.test(s), "Image must be an uploaded photo"),
  available: z.boolean(),
  featured: z.boolean(),
  sort: z.number().int().min(0).max(100000),
  note: z.string().trim().max(300),
};

export const createItemSchema = z.object(itemFields).partial({ description: true, options: true, image: true, available: true, featured: true, sort: true, note: true, diet: true });
export const patchItemSchema = z.object(itemFields).partial();

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";
}
