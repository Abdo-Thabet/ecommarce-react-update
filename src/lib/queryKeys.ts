
export interface ProductListParams {
  keyword: string;
  category: string;
  brand: string;
  sort: string;
  page: number;
  minPrice: string;
  maxPrice: string;
}

export const queryKeys = {
  categories: ["categories"] as const,
  brands: ["brands"] as const,
  featured: ["products", "featured"] as const,
  productList: (params: ProductListParams) => ["products", "list", params] as const,
  product: (id: string) => ["products", "detail", id] as const,
  relatedProducts: (productId: string, categoryId: string) =>
    ["products", "related", productId, categoryId] as const,
  brand: (id: string) => ["brands", "detail", id] as const,
  brandProducts: (id: string) => ["brands", "detail", id, "products"] as const,
  category: (id: string) => ["categories", "detail", id] as const,
  subcategories: (id: string) => ["categories", "detail", id, "subcategories"] as const,
  categoryProducts: (id: string) => ["categories", "detail", id, "products"] as const,
  reviews: (productId: string) => ["products", "detail", productId, "reviews"] as const,
  cart: ["cart"] as const,
  wishlist: ["wishlist"] as const,
  addresses: ["addresses"] as const,
  userProfile: (userId: string) => ["users", "profile", userId] as const,
  ordersAll: ["orders"] as const,
  orders: (userId: string) => ["orders", "user", userId] as const,
  order: (orderId: string) => ["orders", "detail", orderId] as const,
};

export type QueryKey = readonly unknown[];
