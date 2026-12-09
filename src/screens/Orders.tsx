import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "../lib/api";
import { userIdFromToken } from "../lib/auth";
import { queryKeys } from "../lib/queryKeys";
import { useApp } from "../store/AppContext";
import type { Order } from "../types";
import Icon from "../icons";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";

type OrdersPayload = Order[] | { data?: Order[]; orders?: Order[] };

const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function Orders() {
  const { token, ready } = useApp();
  const userId = useMemo(() => (token ? userIdFromToken(token) : ""), [token]);

  const { data: orders = [], isLoading: loading, error } = useQuery({
    queryKey: queryKeys.orders(userId),
    enabled: Boolean(token && userId),
    queryFn: async () => {
      const response = await api<OrdersPayload>("/orders/user/" + userId, { token });
      if (Array.isArray(response)) return response;
      return response.data || response.orders || [];
    },
  });

  if (ready && !token) {
    return (
      <EmptyState
        icon="fas:box"
        title="Sign in to see your orders"
        text="Your order history is linked to your account."
        primary={{ label: "Sign In", href: "/login?callbackUrl=/orders", icon: "fas:right-from-bracket" }}
        secondary={{ label: "Browse Products", href: "/products" }}
      />
    );
  }
  if (loading) return <Spinner label="Loading orders..." />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon="fas:box"
        title="No orders yet"
        text="When you place orders, they'll appear here so you can track them."
        primary={{ label: "Start Shopping", href: "/products", icon: "fas:cart-shopping" }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <a className="hover:text-primary-600 transition" href="/">Home</a>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-medium">My Orders</span>
          </nav>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
                <Icon name="fas:box" className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Orders</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  Track and manage your {orders.length} order{orders.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <a className="self-start sm:self-auto text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-primary-50 transition-all text-sm" href="/">
              <Icon name="fas:cart-shopping" />
              Continue Shopping
            </a>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6">{errorMessage(error)}</div>}

        <div className="space-y-4">
          {orders.map((o) => {
            const items = o.cartItems || [];
            const first = items[0];
            const itemCount = items.length;
            const paid = o.isDelivered;
            return (
              <div key={o._id} className="bg-white rounded-2xl border transition-all duration-300 overflow-hidden border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200">
                <div className="p-5 sm:p-6">
                  <div className="flex gap-5">
                    <div className="relative shrink-0">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 p-2.5 overflow-hidden">
                        {first?.product?.imageCover ? (
                          <img className="w-full h-full object-contain" src={first.product.imageCover} alt={first.product.title} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <Icon name="fas:box" className="text-2xl" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <div className={"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg mb-2 " + (paid ? "bg-green-100" : "bg-amber-100")}>
                            <Icon name={paid ? "fas:check" : "fas:clock"} className={"text-[10px] " + (paid ? "text-green-600" : "text-amber-600")} />
                            <span className={"text-xs font-semibold " + (paid ? "text-green-600" : "text-amber-600")}>{paid ? "Delivered" : "Processing"}</span>
                          </div>
                          <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                            <Icon name="fas:box" className="text-gray-400 text-sm" />
                            #{o.id || o._id.slice(-6)}
                          </h3>
                        </div>
                        <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100">
                          <Icon name={o.paymentMethodType === "cash" ? "fas:truck-fast" : "fas:credit-card"} className="text-gray-500 text-sm" />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-4">
                        <span className="flex items-center gap-1.5">
                          <Icon name="fas:clock" className="text-xs" />
                          {formatDate(o.createdAt)}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-300" />
                        <span className="flex items-center gap-1.5">
                          <Icon name="fas:box" className="text-xs" />
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                        </span>
                        {o.shippingAddress?.city && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="flex items-center gap-1.5">
                              <Icon name="fas:location-dot" className="text-xs" />
                              {o.shippingAddress.city}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <span className="text-2xl font-bold text-gray-900">{o.totalOrderPrice?.toLocaleString()}</span>
                          <span className="text-sm font-medium text-gray-400 ml-1">EGP</span>
                        </div>
                        <a href={"/orders/" + o._id} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all bg-gray-100 text-gray-700 hover:bg-gray-200">
                          <Icon name="fas:eye" />
                          Details
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
