import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { publicClient, productColumns } from "./catalog.server";

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("categories").select("id,name,slug,description").order("sort_order");
  if (error) throw new Error("Could not load categories");
  return data;
});

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ category: z.string().optional(), featured: z.boolean().optional() }).parse(d))
  .handler(async ({ data }) => {
    let q = publicClient().from("products").select(productColumns.replace("categories(", "categories!inner(")).order("name");
    if (data.category) q = q.eq("categories.slug", data.category);
    if (data.featured) q = q.eq("is_featured", true);
    const { data: rows, error } = await q;
    if (error) throw new Error("Could not load products");
    return rows as unknown as Product[];
  });

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }) => {
    const { data: row, error } = await publicClient().from("products").select(productColumns).eq("slug", data.slug).maybeSingle();
    if (error) throw new Error("Could not load product");
    if (!row) throw notFound();
    return row as unknown as Product;
  });

export type Product = {
  id: string; name: string; slug: string; chicken_type: string; short_description: string | null; description: string | null;
  preparation_info: string | null; storage_condition: string | null; sale_type: "weight" | "unit" | "package"; price: number;
  unit_label: string; min_quantity: number; quantity_step: number; weight_options: number[]; allow_custom_weight: boolean;
  stock_quantity: number; images: string[]; is_featured: boolean; categories: { name: string; slug: string } | null;
};
