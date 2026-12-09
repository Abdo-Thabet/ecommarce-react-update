import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApp } from "../store/AppContext";
import EmptyState from "../components/EmptyState";
import { couponSchema, type CouponValues } from "../lib/validation";
import Icon from "../icons";

const FREE_SHIPPING = 500;
const SHIPPING_FEE = 50;

const skuOf = (id: string): string => id.slice(-6).toUpperCase();

export default function Cart() {
  const { cart, token, ready, updateQty, removeFromCart, clearCart, applyCoupon } = useApp();
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CouponValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: { coupon: "" },
  });

  const onApplyCoupon = async (values: CouponValues) => {
    setApplying(true);
    try {
      await applyCoupon(values.coupon.trim());
      reset({ coupon: "" });
    } finally {
      setApplying(false);
    }
  };

  const changeQty = async (productId: string, count: number) => {
    setBusyItem(productId);
    try {
      await updateQty(productId, count);
    } finally {
      setBusyItem(null);
    }
  };

  const removeItem = async (productId: string) => {
    setBusyItem(productId);
    try {
      await removeFromCart(productId);
    } finally {
      setBusyItem(null);
    }
  };

  const clearAll = async () => {
    setClearing(true);
    try {
      await clearCart();
    } finally {
      setClearing(false);
    }
  };

  if (ready && !token) {
    return (
      <EmptyState
        icon="fas:cart-shopping"
        title="Your cart is empty"
        text="Looks like you haven't added anything to your cart yet. Start exploring our products!"
        primary={{ label: "Start Shopping", href: "/products", icon: "fas:cart-shopping" }}
        secondary={{ label: "Sign In", href: "/login" }}
      />
    );
  }

  const items = cart?.items ?? [];
  if (items.length === 0) {
    return (
      <EmptyState
        icon="fas:cart-shopping"
        title="Your cart is empty"
        text="Looks like you haven't added anything to your cart yet. Start exploring our products!"
        primary={{ label: "Start Shopping", href: "/products", icon: "fas:cart-shopping" }}
      />
    );
  }

  const subtotal = cart?.totalCartPrice ?? 0;
  const discounted = cart?.totalPriceAfterDiscount ?? subtotal;
  const discount = subtotal - discounted;
  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const total = discounted + shipping;
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING) * 100));

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <a className="hover:text-primary-600 transition" href="/">Home</a>
            <span>/</span>
            <span className="text-gray-900 font-medium">Shopping Cart</span>
          </nav>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <span className="bg-gradient-to-r from-primary-600 to-primary-700 text-white w-12 h-12 rounded-xl flex items-center justify-center">
                  <Icon name="fas:cart-shopping" />
                </span>
                Shopping Cart
              </h1>
              <p className="text-gray-500 mt-2">
                You have <span className="font-semibold text-primary-600">{cart?.numOfCartItems ?? items.length} item{(cart?.numOfCartItems ?? items.length) === 1 ? "" : "s"}</span> in your cart
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {items.map((it) => {
                const p = it.product;
                const unit = it.price ?? p.priceAfterDiscount ?? p.price ?? 0;
                const lineTotal = unit * it.count;
                const disabled = busyItem === p._id;
                return (
                  <div key={it._id} className="relative bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition-all duration-300 overflow-hidden">
                    <div className="p-4 sm:p-5">
                      <div className="flex gap-4 sm:gap-6">
                        <a className="relative shrink-0 group" href={"/products/" + p._id}>
                          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl bg-gradient-to-br from-gray-50 via-white to-gray-100 p-3 border border-gray-100 overflow-hidden">
                            <img className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110" src={p.imageCover} alt={p.title} />
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-green-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Icon name="fas:check" className="text-[8px]" />
                            In Stock
                          </div>
                        </a>
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="mb-3">
                            <a className="group/title" href={"/products/" + p._id}>
                              <h3 className="font-semibold text-gray-900 group-hover/title:text-primary-600 transition-colors leading-relaxed text-base sm:text-lg">{p.title}</h3>
                            </a>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="inline-block px-2.5 py-1 bg-gradient-to-r from-primary-50 to-emerald-50 text-primary-700 text-xs font-medium rounded-full">{p.category?.name}</span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">SKU: {skuOf(p._id)}</span>
                            </div>
                          </div>
                          <div className="mb-4">
                            <div className="flex items-baseline gap-2">
                              <span className="text-primary-600 font-bold text-lg">{unit} EGP</span>
                              <span className="text-xs text-gray-400">per unit</span>
                            </div>
                          </div>
                          <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center">
                              <div className="flex items-center bg-gray-50 rounded-xl p-1 border border-gray-200">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  disabled={disabled || it.count <= 1}
                                  onClick={() => changeQty(p._id, Math.max(1, it.count - 1))}
                                  className="h-8 w-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-all"
                                >
                                  <Icon name="fas:minus" className="text-xs" />
                                </button>
                                <span className="w-12 text-center font-bold text-gray-900">{it.count}</span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  disabled={disabled}
                                  onClick={() => changeQty(p._id, it.count + 1)}
                                  className="h-8 w-8 rounded-lg bg-primary-600 shadow-sm shadow-primary-600/30 flex items-center justify-center text-white hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                >
                                  <Icon name="fas:plus" className="text-xs" />
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <p className="text-xs text-gray-400 mb-0.5">Total</p>
                                <p className="text-xl font-bold text-gray-900">
                                  {lineTotal.toLocaleString()}
                                  <span className="text-sm font-medium text-gray-400"> EGP</span>
                                </p>
                              </div>
                              <button
                                type="button"
                                aria-label="Remove from cart"
                                disabled={disabled}
                                onClick={() => removeItem(p._id)}
                                className="h-10 w-10 rounded-xl border border-red-200 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white hover:border-red-500 flex items-center justify-center disabled:opacity-40 transition-all duration-200"
                              >
                                <Icon name="fas:trash-can" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 pt-6 border-t border-gray-200 flex items-center justify-between">
              <a className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-2" href="/">
                <span>←</span> Continue Shopping
              </a>
              <button
                type="button"
                onClick={clearAll}
                disabled={clearing}
                className="group flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
              >
                <Icon name="fas:trash-can" className="text-xs" />
                <span>Clear all items</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden sticky top-24 shadow-sm">
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Icon name="fas:lock" className="text-sm" />
                  Order Summary
                </h2>
                <p className="text-primary-100 text-sm mt-1">{cart?.numOfCartItems ?? items.length} item{(cart?.numOfCartItems ?? items.length) === 1 ? "" : "s"} in your cart</p>
              </div>
              <div className="p-6 space-y-5">
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="fas:truck-fast" className="text-orange-500 text-sm" />
                    <span className="text-sm font-medium text-gray-700">
                      {remaining > 0 ? "Add " + remaining.toLocaleString() + " EGP for free shipping" : "You have unlocked free shipping!"}
                    </span>
                  </div>
                  <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-400 to-amber-400 rounded-full transition-all duration-500" style={{ width: progress + "%" }} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900">{subtotal.toLocaleString()} EGP</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="font-medium text-gray-900">{shipping === 0 ? "Free" : shipping + " EGP"}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Discount</span>
                      <span className="font-medium text-green-600">-{discount.toLocaleString()} EGP</span>
                    </div>
                  )}
                  <div className="border-t border-dashed border-gray-200 pt-3 mt-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-gray-900 font-semibold">Total</span>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-gray-900">{total.toLocaleString()}</span>
                        <span className="text-sm text-gray-500 ml-1">EGP</span>
                      </div>
                    </div>
                  </div>
                </div>

                {promoOpen ? (
                  <form onSubmit={handleSubmit(onApplyCoupon)} noValidate>
                    <div className="flex gap-2">
                      <input
                        placeholder="Enter promo code"
                        className="flex-1 px-4 py-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-primary-500"
                        aria-invalid={errors.coupon ? "true" : "false"}
                        {...register("coupon")}
                      />
                      <button type="submit" disabled={applying} className="px-4 py-3 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-60">
                        Apply
                      </button>
                    </div>
                    {errors.coupon && <p className="mt-1 text-sm text-red-600">{errors.coupon.message}</p>}
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPromoOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50/50 transition-all"
                  >
                    <Icon name="fas:tag" />
                    <span className="text-sm font-medium">Apply Promo Code</span>
                  </button>
                )}

                <a className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-4 px-6 rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary-600/20 active:scale-[0.98]" href="/checkout">
                  <Icon name="fas:lock" />
                  <span>Secure Checkout</span>
                </a>

                <div className="flex items-center justify-center gap-4 py-2">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Icon name="fas:shield-halved" />
                    <span>Secure Payment</span>
                  </div>
                  <div className="w-px h-4 bg-gray-200" />
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Icon name="fas:truck-fast" />
                    <span>Fast Delivery</span>
                  </div>
                </div>

                <a className="block text-center text-primary-600 hover:text-primary-700 text-sm font-medium py-2" href="/">← Continue Shopping</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
