
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  image: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug?: string;
  category?: string | Category;
}

export interface Brand {
  _id: string;
  name: string;
  slug?: string;
  image: string;
}

export interface Product {
  _id: string;
  title: string;
  slug?: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  sold?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  category?: Category;
  subcategory?: Subcategory[];
  brand?: Brand;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  createdAt?: string;
  user?: { _id: string; name: string };
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface CartState {
  items: CartItem[];
  numOfCartItems: number;
  cartId?: string;
  totalCartPrice: number;
  totalPriceAfterDiscount?: number;
}

export interface CartApiResponse {
  status?: string;
  message?: string;
  numOfCartItems?: number;
  cartId?: string;
  data?: {
    _id?: string;
    products?: CartItem[];
    totalCartPrice?: number;
    totalPriceAfterDiscount?: number;
  };
}

export interface Address {
  _id: string;
  name?: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product?: Product;
}

export interface Order {
  _id: string;
  id?: number;
  createdAt: string;
  cartItems?: OrderItem[];
  totalOrderPrice: number;
  shippingPrice?: number;
  taxPrice?: number;
  paymentMethodType?: "cash" | "card";
  isPaid?: boolean;
  isDelivered?: boolean;
  shippingAddress?: {
    details?: string;
    city?: string;
    postalCode?: string;
    phone?: string;
  };
}

export interface Pagination {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ListResponse<T> {
  results?: number;
  metadata?: Pagination;
  data: T[];
}

export interface SingleResponse<T> {
  data: T;
}

export interface AuthResponse {
  message?: string;
  token: string;
  user: User;
}

export interface MessageResponse {
  message?: string;
  status?: string;
}

export interface CheckoutSessionResponse {
  session?: { url?: string };
}
