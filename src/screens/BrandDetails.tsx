import { useParams } from "../lib/router";
import { useQuery } from "@tanstack/react-query";
import { api, qs } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { Brand, ListResponse, Product, SingleResponse } from "../types";
import PageHero from "../components/PageHero";
import ProductCard from "../components/ProductCard";

export default function BrandDetails() {
  const { id = "" } = useParams();
  const { data, isLoading: loading } = useQuery({
    queryKey: queryKeys.brand(id),
    queryFn: async () => {
      const [brandResponse, productsResponse] = await Promise.all([
        api<SingleResponse<Brand>>("/brands/" + id),
        api<ListResponse<Product>>("/products" + qs({ brand: id, limit: 40 })),
      ]);
      return { brand: brandResponse.data, products: productsResponse.data ?? [] };
    },
  });
  const brand = data?.brand ?? null;
  const products = data?.products ?? [];
  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero gradient="from-violet-600 via-violet-500 to-purple-400" icon="fas:tags" crumbs={[{ label: "Brands", href: "/brands" }, { label: brand?.name || "Brand" }]} title={brand?.name || "Brand"} subtitle={"All products from " + (brand?.name || "this brand")} />
      <div className="container mx-auto px-4 py-10">
        {brand?.image && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8 flex items-center gap-6">
            <div className="w-24 h-24 rounded-xl bg-gray-50 flex items-center justify-center p-3 shrink-0">
              <img src={brand.image} alt={brand.name} className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{brand.name}</h2>
              <p className="text-sm text-gray-500 mt-1">{products.length} products available</p>
            </div>
          </div>
        )}
        {loading ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="bg-white border border-gray-200 rounded-lg h-96 animate-pulse"></div>)}</div>
          : products.length === 0 ? <div className="bg-white rounded-xl p-12 text-center text-gray-500">No products for this brand yet.</div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
      </div>
    </div>
  );
}
