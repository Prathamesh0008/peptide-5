import { NextResponse } from "next/server";
import { getCategories, getProducts } from "@/server/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("q") ?? "";
  const categorySlug = searchParams.get("category") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";
  const sortParam = searchParams.get("sort");
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "name_asc"
      ? sortParam
      : "featured";

  const products = getProducts({
    search,
    categorySlug: categorySlug || undefined,
    inStockOnly,
    sort,
  });
  const categories = getCategories();

  return NextResponse.json({ products, categories });
}
