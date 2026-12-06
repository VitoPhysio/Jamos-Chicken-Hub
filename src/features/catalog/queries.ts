import { queryOptions } from "@tanstack/react-query";
import { getProduct, listCategories, listProducts } from "./catalog.functions";

export const categoriesQuery = () => queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() });
export const productsQuery = (category?: string) =>
  queryOptions({ queryKey: ["products", category ?? "all"], queryFn: () => listProducts({ data: category ? { category } : {} }) });
export const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }) });
