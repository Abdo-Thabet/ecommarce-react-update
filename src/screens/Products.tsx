import { useEffect, useState } from "react";
import { useSearchParams } from "../lib/router";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage, qs } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import { productFiltersSchema, type ProductFilterValues } from "../lib/validation";
import type { Brand, Category, ListResponse, Product } from "../types";
import PageHero from "../components/PageHero";
import ProductCard from "../components/ProductCard";
import Icon from "../icons";

const SORTS = [
  { v: "", l: "Default" },
  { v: "price", l: "Price: Low to High" },
  { v: "-price", l: "Price: High to Low" },
  { v: "-sold", l: "Best Selling" },
  { v: "-ratingsAverage", l: "Top Rated" },
  { v: "-createdAt", l: "Newest" },
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("keyword") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const sort = params.get("sort") || "";
  const page = Number(params.get("page") || 1);
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";

  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFilterValues>({
    resolver: zodResolver(productFiltersSchema),
    defaultValues: { search: keyword, minPrice, maxPrice },
  });

  useEffect(() => {
    reset({ search: keyword, minPrice, maxPrice });
  }, [keyword, minPrice, maxPrice, reset]);

  const { data: cats = [] } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: async () => (await api<ListResponse<Category>>("/categories")).data ?? [],
  });

  const { data: brands = [] } = useQuery({
    queryKey: queryKeys.brands,
    queryFn: async () => (await api<ListResponse<Brand>>("/brands")).data ?? [],
  });

  const listQuery = useQuery({
    queryKey: queryKeys.productList({ keyword, category, brand, sort, page, minPrice, maxPrice }),
    queryFn: async () => {
      const query = qs({ keyword, category, brand, sort, page, limit: 40, "price[gte]": minPrice, "price[lte]": maxPrice });
      const response = await api<ListResponse<Product>>("/products" + query);
      let data = response.data ?? [];
      let metadata = response.metadata ?? null;
      if (keyword && data.length === 0) {
        const all = await api<ListResponse<Product>>("/products?limit=100");
        const needle = keyword.toLowerCase();
        data = (all.data ?? []).filter((item) =>
          (item.title || "").toLowerCase().includes(needle) ||
          (item.category?.name || "").toLowerCase().includes(needle) ||
          (item.brand?.name || "").toLowerCase().includes(needle)
        );
        metadata = { numberOfPages: 1, currentPage: 1, limit: data.length };
      }
      return { items: data, meta: metadata };
    },
  });

  const items = listQuery.data?.items ?? [];
  const meta = listQuery.data?.meta ?? null;
  const loading = listQuery.isLoading;
  const error = listQuery.error ? errorMessage(listQuery.error) : "";

  const setParam = (obj: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    Object.entries(obj).forEach(([key, value]) => {
      if (value === "") next.delete(key);
      else next.set(key, String(value));
    });
    if (!("page" in obj)) next.delete("page");
    setParams(next, { replace: true });
  };

  const activeFilters = [keyword && "search", category && "category", brand && "brand", (minPrice || maxPrice) && "price"].filter(Boolean).length;

  const onApplyFilters = (values: ProductFilterValues) => {
    setParam({ keyword: values.search ?? "", minPrice: values.minPrice ?? "", maxPrice: values.maxPrice ?? "" });
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero
        py="py-10 sm:py-14"
        icon="fas:box-open"
        crumbs={[{ label: keyword ? `Search: ${keyword}` : "All Products" }]}
        title={keyword ? `Search: ${keyword}` : "All Products"}
        subtitle={keyword ? "Search results from our store" : "Explore our complete product collection"}
      />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="text-sm text-gray-500">Showing {items.length} products</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setOpen(!open)} className={"flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors " + (activeFilters ? "border-primary-500 text-primary-600 bg-primary-50" : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50")}>
              <Icon name="fas:truck" className="text-xs" /> Filters{activeFilters ? ` (${activeFilters})` : ""}
            </button>
            <select value={sort} onChange={(e) => setParam({ sort: e.target.value })} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:border-primary-500">
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </div>
        </div>

        {open && (
          <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
              <input placeholder="Keyword..." className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleSubmit(onApplyFilters)(); } }} {...register("search")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
              <select value={category} onChange={(e) => setParam({ category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500">
                <option value="">All categories</option>
                {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Brand</label>
              <select value={brand} onChange={(e) => setParam({ brand: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500">
                <option value="">All brands</option>
                {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Min price</label>
                <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500" aria-invalid={errors.minPrice ? "true" : "false"} {...register("minPrice")} />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Max price</label>
                <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-primary-500" aria-invalid={errors.maxPrice ? "true" : "false"} {...register("maxPrice")} />
                {errors.maxPrice && <p className="mt-1 text-sm text-red-600">{errors.maxPrice.message}</p>}
                {errors.minPrice && <p className="mt-1 text-sm text-red-600">{errors.minPrice.message}</p>}
              </div>
            </div>
            <div className="flex items-end gap-2">
              <button onClick={handleSubmit(onApplyFilters)} className="flex-1 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700">Apply</button>
              <button onClick={() => setParams({}, { replace: true })} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Clear</button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 10 }).map((_, i) => <div key={i} className="bg-white border border-gray-200 rounded-lg h-96 animate-pulse"></div>)}
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl p-8 text-center text-red-500">{error}</div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <p className="text-gray-600 mb-4">No products match your filters.</p>
            <button onClick={() => setParams({}, { replace: true })} className="px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {items.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {meta && meta.numberOfPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button disabled={page <= 1} onClick={() => setParam({ page: page - 1 })} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium disabled:opacity-40 hover:bg-gray-50">Previous</button>
            {Array.from({ length: meta.numberOfPages }).map((_, i) => (
              <button key={i} onClick={() => setParam({ page: i + 1 })} className={"w-10 h-10 rounded-lg text-sm font-semibold " + (page === i + 1 ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50")}>{i + 1}</button>
            ))}
            <button disabled={page >= meta.numberOfPages} onClick={() => setParam({ page: page + 1 })} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium disabled:opacity-40 hover:bg-gray-50">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
