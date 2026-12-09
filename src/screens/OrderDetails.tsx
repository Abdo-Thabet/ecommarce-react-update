import { useParams } from "../lib/router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useApp } from "../store/AppContext";
import { queryKeys } from "../lib/queryKeys";
import type { Order } from "../types";
import Icon from "../icons";
import Spinner from "../components/Spinner";

type OrderPayload = { data?: Order; order?: Order } | Order[] | Order;

export default function OrderDetails() {
  const { id = "" } = useParams();
  const { token, ready } = useApp();
  const signedIn = Boolean(token);

  const { data: order, isLoading: loading, error } = useQuery({
    queryKey: queryKeys.order(id),
    enabled: Boolean(token),
    retry: false,
    queryFn: async () => {
      const response = await api<OrderPayload>("/orders/" + id, { token });
      const found = Array.isArray(response)
        ? response[0]
        : (response as { data?: Order }).data || (response as { order?: Order }).order || (response as Order);
      if (found && (found._id || found.cartItems)) return found;
      throw new Error("Order not found");
    },
  });

  if (ready && !signedIn) return <div className="container mx-auto px-4 py-20 text-center text-gray-600">Please sign in<div className="mt-4"><a className="text-primary-600 font-medium" href="/orders">Back to orders</a></div></div>;
  if (loading) return <Spinner label="Loading order..." />;
  if (error || !order) return <div className="container mx-auto px-4 py-20 text-center text-gray-600">Order not found<div className="mt-4"><a className="text-primary-600 font-medium" href="/orders">Back to orders</a></div></div>;

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-10">
        <a href="/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-4"><Icon name="fas:arrow-left" /> Back to orders</a>
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order #{order.id || order._id.slice(-6)}</h1>
              <p className="text-gray-500 text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={"text-xs px-3 py-1.5 rounded-full font-medium " + (order.isPaid ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700")}>{order.isPaid ? "Paid" : "Not paid"}</span>
              <span className={"text-xs px-3 py-1.5 rounded-full font-medium " + (order.isDelivered ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700")}>{order.isDelivered ? "Delivered" : "Processing"}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-4">Items</h2>
            <div className="space-y-4">
              {(order.cartItems || []).map((it) => (
                <div key={it._id} className="flex items-center gap-4">
                  <img src={it.product?.imageCover} alt={it.product?.title} className="w-16 h-16 rounded-lg object-contain bg-gray-50" />
                  <div className="flex-1 min-w-0">
                    <a href={"/products/" + (it.product?._id || "")} className="font-medium text-gray-800 hover:text-primary-600 line-clamp-2">{it.product?.title || "Product"}</a>
                    <p className="text-sm text-gray-500">Qty: {it.count} × {it.price} EGP</p>
                  </div>
                  <span className="font-semibold text-gray-800">{(it.count * it.price).toLocaleString()} EGP</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-3">Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">{(order.totalOrderPrice - (order.shippingPrice || 0) - (order.taxPrice || 0)).toLocaleString()} EGP</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className="font-medium">{(order.shippingPrice || 0).toLocaleString()} EGP</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Tax</span><span className="font-medium">{(order.taxPrice || 0).toLocaleString()} EGP</span></div>
                <div className="flex justify-between pt-2 border-t border-gray-100"><span className="font-semibold text-gray-700">Total</span><span className="text-xl font-bold text-primary-600">{order.totalOrderPrice} EGP</span></div>
              </div>
              <div className="mt-4 text-sm text-gray-600"><span className="text-gray-500">Payment: </span>{order.paymentMethodType === "cash" ? "Cash on delivery" : "Online payment"}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="font-bold text-gray-900 mb-3">Shipping address</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{order.shippingAddress?.details}<br />{order.shippingAddress?.city} {order.shippingAddress?.postalCode}<br />{order.shippingAddress?.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
