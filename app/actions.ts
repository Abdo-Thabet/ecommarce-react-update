"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/authOptions";

const API = "https://ecommerce.routemisr.com/api/v1";
const API_V2 = "https://ecommerce.routemisr.com/api/v2";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  v2?: boolean;
}

async function call<T>(path: string, options: ApiOptions = {}): Promise<ActionResult<T>> {
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken;
  if (!accessToken) return { ok: false, message: "Please sign in first" };

  const response = await fetch((options.v2 ? API_V2 : API) + path, {
    method: options.method ?? "GET",
    headers: { "Content-Type": "application/json", token: accessToken },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  const json = (await response.json().catch(() => ({}))) as { message?: string; data?: T };
  if (!response.ok) return { ok: false, message: json.message || "Something went wrong" };
  return { ok: true, data: json.data ?? (json as unknown as T) };
}

/* ------------------------------- cart ------------------------------- */

export async function addToCartAction(productId: string, count = 1): Promise<ActionResult> {
  const result = await call("/cart", { method: "POST", body: { productId, count } });
  revalidatePath("/cart");
  return { ok: result.ok, message: result.message };
}

export async function updateCartQtyAction(productId: string, count: number): Promise<ActionResult> {
  const result = await call("/cart/" + productId, { method: "PUT", body: { count } });
  revalidatePath("/cart");
  return { ok: result.ok, message: result.message };
}

export async function removeFromCartAction(productId: string): Promise<ActionResult> {
  const result = await call("/cart/" + productId, { method: "DELETE" });
  revalidatePath("/cart");
  return { ok: result.ok, message: result.message };
}

export async function clearCartAction(): Promise<ActionResult> {
  const result = await call("/cart", { method: "DELETE" });
  revalidatePath("/cart");
  return { ok: result.ok, message: result.message };
}

export async function applyCouponAction(coupon: string): Promise<ActionResult> {
  const result = await call("/cart/applyCoupon", { method: "PUT", body: { coupon }, v2: true });
  revalidatePath("/cart");
  return { ok: result.ok, message: result.message };
}

/* ----------------------------- wishlist ----------------------------- */

export async function addToWishlistAction(productId: string): Promise<ActionResult> {
  const result = await call("/wishlist", { method: "POST", body: { productId } });
  revalidatePath("/wishlist");
  return { ok: result.ok, message: result.message };
}

export async function removeFromWishlistAction(productId: string): Promise<ActionResult> {
  const result = await call("/wishlist/" + productId, { method: "DELETE" });
  revalidatePath("/wishlist");
  return { ok: result.ok, message: result.message };
}

/* ------------------------------ orders ------------------------------ */

export interface ShippingAddressInput {
  details: string;
  phone: string;
  city: string;
}

export async function placeCashOrderAction(shippingAddress: ShippingAddressInput): Promise<ActionResult<{ orderId: string }>> {
  const cart = await call<{ _id: string }>("/cart");
  const cartId = cart.data?._id;
  if (!cartId) return { ok: false, message: cart.message || "Your cart is empty" };

  const result = await call<{ _id: string }>("/orders/" + cartId, { method: "POST", body: { shippingAddress } });
  if (!result.ok) return { ok: false, message: result.message };

  revalidatePath("/orders");
  revalidatePath("/cart");
  return { ok: true, data: { orderId: result.data?._id ?? "" } };
}

export async function createCheckoutSessionAction(): Promise<ActionResult<{ url: string }>> {
  const cart = await call<{ _id: string }>("/cart");
  const cartId = cart.data?._id;
  if (!cartId) return { ok: false, message: cart.message || "Your cart is empty" };

  const result = await call<{ session?: { url?: string } }>("/orders/checkout-session/" + cartId, {
    method: "POST",
    body: {},
  });
  const url = result.data?.session?.url;
  if (!result.ok || !url) return { ok: false, message: result.message || "Could not open the payment page" };
  return { ok: true, data: { url } };
}

/* ------------------------------ profile ----------------------------- */

export async function updateProfileAction(values: { name: string; email?: string; phone: string }): Promise<ActionResult> {
  const result = await call("/users/updateMe", { method: "PUT", body: values });
  revalidatePath("/profile");
  return { ok: result.ok, message: result.message };
}

export async function changePasswordAction(values: { currentPassword: string; password: string; rePassword: string }): Promise<ActionResult> {
  const result = await call("/users/changeMyPassword", { method: "PUT", body: values });
  return { ok: result.ok, message: result.message };
}

/* ----------------------------- addresses ---------------------------- */

export async function addAddressAction(values: { name?: string; details: string; phone: string; city: string; postalCode?: string }): Promise<ActionResult> {
  const result = await call("/addresses", { method: "POST", body: values });
  revalidatePath("/profile");
  return { ok: result.ok, message: result.message };
}

export async function removeAddressAction(addressId: string): Promise<ActionResult> {
  const result = await call("/addresses/" + addressId, { method: "DELETE" });
  revalidatePath("/profile");
  return { ok: result.ok, message: result.message };
}
