import { useEffect, useMemo, useState } from "react";
import { useParams } from "../lib/router";
import { useQuery } from "@tanstack/react-query";
import { api, qs } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { Category, ListResponse, Product, SingleResponse, Subcategory } from "../types";
import PageHero from "../components/PageHero";
import ProductCard from "../components/ProductCard";

export default function CategoryDetails() {
  const { id = "" } = useParams();
  const [activeSub, setActiveSub] = useState("");

  const { data, isLoading: loading } = useQuery({
    queryKey: queryKeys.category(id),
    queryFn: async () => {
      const [categoryResponse, subcategoryResponse, productsResponse] = await Promise.all([
        api<SingleResponse<Category>>("/categories/" + id),
        api<ListResponse<Subcategory>>("/categories/" + id + "/subcategories"),
        api<ListResponse<Product>>("/products" + qs({ category: id, limit: 40 })),
      ]);
      return {
        cat: categoryResponse.data,
        subs: subcategoryResponse.data ?? [],
        products: productsResponse.data ?? [],
      };
    },
  });

  useEffect(() => { setActiveSub(""); }, [id]);

  const cat = data?.cat ?? null;
  const subs = data?.subs ?? [];
  const products = useMemo(() => {
    const list = data?.products ?? [];
    return activeSub ? list.filter((p) => p.subcategory?.some((s) => s._id === activeSub)) : list;
  }, [data?.products, activeSub]);

  const pickSub = (subId: string) => {
    setActiveSub(subId);
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero icon="fas:layer-group" crumbs={[{ label: "Categories", href: "/categories" }, { label: cat?.name || "Category" }]} title={cat?.name || "Category"} subtitle={"Browse all " + (cat?.name || "category") + " products"} />
      <div className="container mx-auto px-4 py-10">
        {subs.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button onClick={() => pickSub("")} className={"px-4 py-2 rounded-full text-sm font-medium transition " + (activeSub === "" ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-primary-300")}>All</button>
            {subs.map((s) => (
              <button key={s._id} onClick={() => pickSub(s._id)} className={"px-4 py-2 rounded-full text-sm font-medium transition " + (activeSub === s._id ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-primary-300")}>{s.name}</button>
            ))}
          </div>
        )}
        {loading ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="bg-white border border-gray-200 rounded-lg h-96 animate-pulse"></div>)}</div>
          : products.length === 0 ? <div className="bg-white rounded-xl p-12 text-center text-gray-500">No products in this category yet.</div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
      </div>
    </div>
  );
}
