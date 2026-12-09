import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { Category, ListResponse } from "../types";
import PageHero from "../components/PageHero";
import Icon from "../icons";

export default function Categories() {
  const { data: cats = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: async () => (await api<ListResponse<Category>>("/categories")).data ?? [],
  });
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero icon="fas:layer-group" crumbs={[{ label: "Categories" }]} title="All Categories" subtitle="Browse our wide range of product categories" />
      <div className="container mx-auto px-4 py-10">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 10 }).map((_, i) => <div key={i} className="bg-white rounded-2xl h-64 animate-pulse"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {cats.map((c) => (
              <a key={c._id} className="group bg-white rounded-2xl border border-gray-100 p-4 sm:p-6 shadow-sm hover:shadow-xl hover:border-primary-200 transition-all duration-300 hover:-translate-y-1" href={"/categories/" + c._id}>
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 mb-4">
                  <img alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src={c.image} loading="lazy" />
                </div>
                <h3 className="font-bold text-gray-900 text-center group-hover:text-primary-600 transition-colors">{c.name}</h3>
                <div className="flex justify-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-primary-600 flex items-center gap-1">View Subcategories<Icon name="fas:arrow-right" /></span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
