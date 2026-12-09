import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { Brand, ListResponse } from "../types";
import PageHero from "../components/PageHero";
import Icon from "../icons";

export default function Brands() {
  const { data: brands = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.brands,
    queryFn: async () => (await api<ListResponse<Brand>>("/brands")).data ?? [],
  });
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero gradient="from-violet-600 via-violet-500 to-purple-400" icon="fas:tags" crumbs={[{ label: "Brands" }]} title="Top Brands" subtitle="Shop from your favorite brands" />
      <div className="container mx-auto px-4 py-10">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {Array.from({ length: 12 }).map((_, i) => <div key={i} className="bg-white rounded-2xl h-48 animate-pulse"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {brands.map((b) => (
              <a key={b._id} className="group bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-xl hover:border-violet-200 transition-all duration-300 hover:-translate-y-1" href={"/brands/" + b._id}>
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 mb-3 p-4 flex items-center justify-center">
                  <img alt={b.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" src={b.image} loading="lazy" />
                </div>
                <h3 className="font-semibold text-gray-900 text-center text-sm group-hover:text-violet-600 transition-colors truncate">{b.name}</h3>
                <div className="flex justify-center mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-violet-600 flex items-center gap-1">View Products<Icon name="fas:arrow-right" /></span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
