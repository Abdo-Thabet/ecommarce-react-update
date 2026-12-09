import { useEffect, useState } from "react";
import { useNavigate } from "../lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCheckoutSessionAction, placeCashOrderAction } from "../../app/actions";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "../lib/api";
import { checkoutSchema, type CheckoutValues } from "../lib/validation";
import { queryKeys } from "../lib/queryKeys";
import { useApp } from "../store/AppContext";
import type { Address, CheckoutSessionResponse, Order, SingleResponse } from "../types";
import Icon from "../icons";

const FREE_SHIPPING = 500;
const SHIPPING_FEE = 50;

export default function Checkout() {
  const { cart, token, ready, toast, refreshCart } = useApp();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<"cash" | "online">("cash");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { city: "", details: "", phone: "" },
  });

  const addressesQuery = useQuery({
    queryKey: queryKeys.addresses,
    enabled: Boolean(token),
    queryFn: async () => (await api<{ data: Address[] }>("/addresses", { token })).data ?? [],
  });
  const saved = addressesQuery.data ?? [];

  useEffect(() => { if (ready && !token) navigate("/login?callbackUrl=/checkout"); }, [ready, token, navigate]);

  const placeOrderMutation = useMutation({
    mutationFn: async (values: CheckoutValues) => {
      const shippingAddress = {
        details: values.details,
        phone: values.phone,
        city: values.city,
      };
      if (method === "cash") {
        const result = await placeCashOrderAction(shippingAddress);
        if (!result.ok) throw new Error(result.message || "Could not place the order");
        return { kind: "cash" as const, orderId: result.data?.orderId ?? "" };
      }
      const result = await createCheckoutSessionAction();
      if (!result.ok || !result.data?.url) throw new Error(result.message || "Could not open the payment page");
      return { kind: "online" as const, url: result.data.url };
    },
    onSuccess: async (result) => {
      if (result.kind === "cash") {
        await refreshCart();
        queryClient.invalidateQueries({ queryKey: queryKeys.ordersAll });
        toast("Your order has been placed");
        navigate("/orders/" + result.orderId);
      } else {
        window.location.href = result.url;
      }
    },
  });

  const items = cart?.items ?? [];
  const subtotal = cart?.totalCartPrice ?? 0;
  const discounted = cart?.totalPriceAfterDiscount ?? subtotal;
  const discount = subtotal - discounted;
  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const total = discounted + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50">
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Your cart is empty</h1>
          <p className="text-gray-500 mb-6">Add some products before checking out.</p>
          <a href="/products" className="inline-flex items-center gap-2 bg-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700">Browse Products</a>
        </div>
      </div>
    );
  }

  const placeOrder = (values: CheckoutValues) => {
    placeOrderMutation.mutate(values);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <a className="hover:text-primary-600 transition" href="/">Home</a>
            <span className="text-gray-300">/</span>
            <a className="hover:text-primary-600 transition" href="/cart">Cart</a>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-medium">Checkout</span>
          </nav>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <span className="bg-gradient-to-br from-primary-600 to-primary-700 text-white w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/20">
                  <Icon name="fas:lock" />
                </span>
                Complete Your Order
              </h1>
              <p className="text-gray-500 mt-2">Review your items and complete your purchase</p>
            </div>
            <a className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-primary-50 transition-all" href="/cart">
              <Icon name="fas:arrow-left" />
              Back to Cart
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit(placeOrder)} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Icon name="fas:location-dot" className="text-sm" />
                    Shipping Address
                  </h2>
                  <p className="text-primary-100 text-sm mt-1">Where should we deliver your order?</p>
                </div>
                <div className="p-6 space-y-5">
                  <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <Icon name="fas:circle-question" className="text-blue-600 text-xs" />
                    </div>
                    <div>
                      <p className="text-sm text-blue-800 font-medium">Delivery Information</p>
                      <p className="text-xs text-blue-600 mt-0.5">Please ensure your address is accurate for smooth delivery</p>
                    </div>
                  </div>

                  {saved.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Saved addresses</p>
                      <div className="flex flex-wrap gap-2">
                        {saved.map((a) => (
                          <button
                            type="button"
                            key={a._id}
                            onClick={() => reset({ city: a.city ?? "", details: a.details ?? "", phone: a.phone ?? "" })}
                            className="text-left px-3 py-2 rounded-lg border border-gray-200 hover:border-primary-400 hover:bg-primary-50 text-sm"
                          >
                            <span className="font-semibold text-gray-800">{a.name || "Address"}</span>
                            <span className="block text-gray-500 text-xs">{a.details}, {a.city}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {placeOrderMutation.error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{errorMessage(placeOrderMutation.error)}</div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      City <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Icon name="fas:location-dot" className="text-gray-500 text-xs" />
                      </div>
                      <input
                        className={"w-full px-4 py-3.5 pl-14 border-2 rounded-xl focus:outline-none transition-all " + (errors.city ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100")}
                        placeholder="e.g. Cairo, Alexandria, Giza"
                        aria-invalid={errors.city ? "true" : "false"}
                        {...register("city")}
                      />
                    </div>
                    {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Street Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-4 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Icon name="fas:house" className="text-gray-500 text-xs" />
                      </div>
                      <textarea
                        rows={3}
                        className={"w-full px-4 py-3.5 pl-14 border-2 rounded-xl focus:outline-none transition-all resize-none " + (errors.details ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100")}
                        placeholder="Street, building, floor, apartment"
                        aria-invalid={errors.details ? "true" : "false"}
                        {...register("details")}
                      />
                    </div>
                    {errors.details && <p className="mt-1 text-sm text-red-600">{errors.details.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Icon name="fas:phone" className="text-gray-500 text-xs" />
                      </div>
                      <input
                        className={"w-full px-4 py-3.5 pl-14 border-2 rounded-xl focus:outline-none transition-all " + (errors.phone ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100")}
                        placeholder="01xxxxxxxxx"
                        aria-invalid={errors.phone ? "true" : "false"}
                        {...register("phone")}
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">Egyptian numbers only</span>
                    </div>
                    {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Icon name="fas:credit-card" className="text-sm" />
                    Payment Method
                  </h2>
                  <p className="text-primary-100 text-sm mt-1">Choose how you'd like to pay</p>
                </div>
                <div className="p-6 space-y-4">
                  <button
                    type="button"
                    onClick={() => setMethod("cash")}
                    className={"w-full p-5 rounded-xl border-2 transition-all flex items-center gap-4 group " + (method === "cash" ? "border-primary-500 bg-gradient-to-r from-primary-50 to-emerald-50 shadow-sm" : "border-gray-200 hover:border-primary-200 hover:bg-gray-50")}
                  >
                    <div className={"w-14 h-14 rounded-xl flex items-center justify-center transition-all " + (method === "cash" ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30" : "bg-gray-100 text-gray-400 group-hover:bg-gray-200")}>
                      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className={"font-bold " + (method === "cash" ? "text-primary-700" : "text-gray-900")}>Cash on Delivery</h3>
                      <p className="text-sm text-gray-500 mt-0.5">Pay when your order arrives at your doorstep</p>
                    </div>
                    <div className={"w-7 h-7 rounded-full flex items-center justify-center transition-all " + (method === "cash" ? "bg-primary-600 text-white" : "border-2 border-gray-200")}>
                      {method === "cash" && <Icon name="fas:check" className="text-xs" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod("online")}
                    className={"w-full p-5 rounded-xl border-2 transition-all flex items-center gap-4 group " + (method === "online" ? "border-primary-500 bg-gradient-to-r from-primary-50 to-emerald-50 shadow-sm" : "border-gray-200 hover:border-primary-200 hover:bg-gray-50")}
                  >
                    <div className={"w-14 h-14 rounded-xl flex items-center justify-center transition-all " + (method === "online" ? "bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30" : "bg-gray-100 text-gray-400 group-hover:bg-gray-200")}>
                      <Icon name="fas:credit-card" className="text-xl" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className={"font-bold " + (method === "online" ? "text-primary-700" : "text-gray-900")}>Pay Online</h3>
                      <p className="text-sm text-gray-500 mt-0.5">Secure payment with Credit/Debit Card via Stripe</p>
                    </div>
                    <div className={"w-7 h-7 rounded-full flex items-center justify-center transition-all " + (method === "online" ? "bg-primary-600 text-white" : "border-2 border-gray-200")}>
                      {method === "online" && <Icon name="fas:check" className="text-xs" />}
                    </div>
                  </button>

                  <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 mt-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <Icon name="fas:shield-halved" className="text-green-600 text-sm" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-green-800">Secure &amp; Encrypted</p>
                      <p className="text-xs text-green-600 mt-0.5">Your payment info is protected with 256-bit SSL encryption</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm sticky top-4">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Icon name="fas:cart-shopping" className="text-sm" />
                    Order Summary
                  </h2>
                  <p className="text-primary-100 text-sm mt-1">{cart?.numOfCartItems ?? items.length} item{(cart?.numOfCartItems ?? items.length) === 1 ? "" : "s"}</p>
                </div>
                <div className="p-5">
                  <div className="space-y-3 max-h-56 overflow-y-auto mb-5 pr-1">
                    {items.map((it) => {
                      const p = it.product;
                      const unit = it.price ?? p.priceAfterDiscount ?? p.price ?? 0;
                      return (
                        <div key={it._id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="w-14 h-14 rounded-lg bg-white p-1 border border-gray-100 shrink-0">
                            <img className="w-full h-full object-contain" src={p.imageCover} alt={p.title} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{p.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{it.count} × {unit} EGP</p>
                          </div>
                          <p className="text-sm font-bold text-gray-900 shrink-0">{(unit * it.count).toLocaleString()}</p>
                        </div>
                      );
                    })}
                  </div>

                  <hr className="border-gray-100 my-4" />

                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-medium">{subtotal.toLocaleString()} EGP</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">
                        <Icon name="fas:truck-fast" className="text-xs" />
                        Shipping
                      </span>
                      <span className="font-medium">{shipping === 0 ? "Free" : shipping + " EGP"}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-gray-600">
                        <span>Discount</span>
                        <span className="font-medium text-green-600">-{discount.toLocaleString()} EGP</span>
                      </div>
                    )}
                    <hr className="border-gray-100" />
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-primary-600">{total.toLocaleString()}</span>
                        <span className="text-sm text-gray-500 ml-1">EGP</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={placeOrderMutation.isPending}
                    className="w-full mt-6 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 rounded-xl font-bold hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary-600/20 active:scale-[0.98]"
                  >
                    {placeOrderMutation.isPending ? <Icon name="fas:spinner" className="animate-spin" /> : <Icon name="fas:lock" />}
                    {placeOrderMutation.isPending ? "Placing Order..." : "Place Order"}
                  </button>

                  <div className="flex items-center justify-center gap-4 mt-4 py-3 border-t border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Icon name="fas:shield-halved" />
                      <span>Secure</span>
                    </div>
                    <div className="w-px h-4 bg-gray-200" />
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Icon name="fas:truck-fast" />
                      <span>Fast Delivery</span>
                    </div>
                    <div className="w-px h-4 bg-gray-200" />
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Icon name="fas:arrow-rotate-left" />
                      <span>Easy Returns</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
