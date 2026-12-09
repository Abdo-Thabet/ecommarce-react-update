"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "../lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { signIn as nextSignIn, signOut as nextSignOut, useSession } from "next-auth/react";
import { api, errorMessage } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { CartApiResponse, CartState, Product, User } from "../types";
import {
  addToCartAction,
  addToWishlistAction,
  applyCouponAction,
  clearCartAction,
  removeFromCartAction,
  removeFromWishlistAction,
  updateCartQtyAction,
} from "../../app/actions";

export type ToastType = "success" | "error";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export interface SignInResult {
  ok: boolean;
  error?: string;
}

export interface AppContextValue {
  token: string;
  ready: boolean;
  user: User | null;
  setUser: (user: User) => void;
  cart: CartState | null;
  cartCount: number;
  wishlist: Product[];
  wishlistCount: number;
  wishlistIds: string[];
  toasts: Toast[];
  toast: (message: string, type?: ToastType) => void;
  busy: boolean;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => void;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (productId: string, count?: number) => Promise<boolean>;
  updateQty: (productId: string, count: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (coupon: string) => Promise<unknown>;
  toggleWishlist: (productId: string) => Promise<void>;
  requireAuth: (message?: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside <AppProvider>");
  return context;
}

function toCartState(response: CartApiResponse): CartState {
  const items = response?.data?.products ?? [];
  return {
    items,
    numOfCartItems: response?.numOfCartItems ?? items.length,
    cartId: response?.cartId || response?.data?._id,
    totalCartPrice: response?.data?.totalCartPrice ?? 0,
    totalPriceAfterDiscount: response?.data?.totalPriceAfterDiscount,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session, status: sessionStatus } = useSession();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [profileOverride, setProfileOverride] = useState<User | null>(null);
  const toastId = useRef(0);

  const token = session?.accessToken ?? "";
  const ready = sessionStatus !== "loading";

  const sessionUser = useMemo<User | null>(() => {
    if (!session?.user) return null;
    return {
      _id: "",
      name: session.user.name ?? "",
      email: session.user.email ?? "",
      role: session.user.role ?? "user",
    } as User;
  }, [session]);

  const user = profileOverride ?? sessionUser;

  const toast = useCallback((message: string, type: ToastType = "success") => {
    toastId.current += 1;
    const id = "toast-" + toastId.current;
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3200);
  }, []);

  /* ---------------- server state: cart + wishlist (reads) ---------------- */

  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    enabled: Boolean(token),
    queryFn: async () => toCartState(await api<CartApiResponse>("/cart", { token })),
  });

  const wishlistQuery = useQuery({
    queryKey: queryKeys.wishlist,
    enabled: Boolean(token),
    queryFn: async () => (await api<{ data: Product[] }>("/wishlist", { token })).data ?? [],
  });

  const cart = token ? cartQuery.data ?? null : null;
  const wishlist = token ? wishlistQuery.data ?? [] : [];
  const wishlistIds = useMemo(() => wishlist.map((product) => product._id), [wishlist]);

  const refreshCart = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
  }, [queryClient]);

  const refreshWishlist = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
  }, [queryClient]);

  /* ---------------- auth (NextAuth credentials provider) ---------------- */

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    try {
      const result = await nextSignIn("credentials", { email, password, redirect: false });
      if (!result || result.error) return { ok: false, error: "Incorrect email or password" };
      setProfileOverride(null);
      await queryClient.invalidateQueries();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error) };
    }
  }, [queryClient]);

  const setUser = useCallback((nextUser: User) => {
    setProfileOverride(nextUser);
  }, []);

  const signOut = useCallback(() => {
    setProfileOverride(null);
    queryClient.removeQueries();
    toast("Signed out");
    void nextSignOut({ callbackUrl: "/" });
  }, [queryClient, toast]);

  const requireAuth = useCallback(
    (message = "Please sign in first") => {
      if (token) return true;
      toast(message, "error");
      const back = window.location.pathname + window.location.search;
      navigate("/login?callbackUrl=" + encodeURIComponent(back));
      return false;
    },
    [navigate, toast, token]
  );

  /* ---------------- cart mutations (server actions) ---------------- */

  const addToCartMutation = useMutation({
    mutationFn: ({ productId, count }: { productId: string; count: number }) => addToCartAction(productId, count),
    onSuccess: (result) => {
      if (!result.ok) {
        toast(result.message || "Could not add to cart", "error");
        return;
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      toast("Added to cart");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const updateQtyMutation = useMutation({
    mutationFn: ({ productId, count }: { productId: string; count: number }) => updateCartQtyAction(productId, count),
    onSuccess: (result) => {
      if (!result.ok) toast(result.message || "Could not update quantity", "error");
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const removeFromCartMutation = useMutation({
    mutationFn: (productId: string) => removeFromCartAction(productId),
    onSuccess: (result) => {
      if (!result.ok) {
        toast(result.message || "Could not remove the item", "error");
        return;
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      toast("Item removed from cart");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const clearCartMutation = useMutation({
    mutationFn: () => clearCartAction(),
    onSuccess: (result) => {
      if (!result.ok) {
        toast(result.message || "Could not clear the cart", "error");
        return;
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      toast("Cart cleared");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const applyCouponMutation = useMutation({
    mutationFn: (coupon: string) => applyCouponAction(coupon),
    onSuccess: (result) => {
      if (!result.ok) {
        toast(result.message || "Invalid coupon", "error");
        return;
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      toast("Coupon applied");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const addToCart = useCallback(
    async (productId: string, count = 1) => {
      if (!requireAuth("Sign in to add items to your cart")) return false;
      try {
        const result = await addToCartMutation.mutateAsync({ productId, count });
        return result.ok;
      } catch {
        return false;
      }
    },
    [addToCartMutation, requireAuth]
  );

  const updateQty = useCallback(
    async (productId: string, count: number) => {
      try {
        await updateQtyMutation.mutateAsync({ productId, count });
      } catch {
      }
    },
    [updateQtyMutation]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      try {
        await removeFromCartMutation.mutateAsync(productId);
      } catch {
      }
    },
    [removeFromCartMutation]
  );

  const clearCart = useCallback(async () => {
    try {
      await clearCartMutation.mutateAsync();
    } catch {
    }
  }, [clearCartMutation]);

  const applyCoupon = useCallback(
    async (coupon: string) => {
      try {
        const result = await applyCouponMutation.mutateAsync(coupon);
        return result.ok ? result.data ?? { ok: true } : null;
      } catch {
        return null;
      }
    },
    [applyCouponMutation]
  );

  /* ---------------- wishlist mutation (server action) ---------------- */

  const toggleWishlistMutation = useMutation({
    mutationFn: ({ productId, remove }: { productId: string; remove: boolean }) =>
      remove ? removeFromWishlistAction(productId) : addToWishlistAction(productId),
    onSuccess: (result, variables) => {
      if (!result.ok) {
        toast(result.message || "Could not update your wishlist", "error");
        return;
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist });
      toast(variables.remove ? "Removed from wishlist" : "Added to wishlist");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!requireAuth("Sign in to add items to your wishlist")) return;
      try {
        await toggleWishlistMutation.mutateAsync({
          productId,
          remove: wishlistIds.includes(productId),
        });
      } catch {
      }
    },
    [requireAuth, toggleWishlistMutation, wishlistIds]
  );

  const busy =
    addToCartMutation.isPending ||
    updateQtyMutation.isPending ||
    removeFromCartMutation.isPending ||
    clearCartMutation.isPending ||
    toggleWishlistMutation.isPending;

  const value: AppContextValue = {
    token,
    ready,
    user,
    setUser,
    cart,
    cartCount: cart?.numOfCartItems ?? 0,
    wishlist,
    wishlistCount: wishlist.length,
    wishlistIds,
    toasts,
    toast,
    busy,
    signIn,
    signOut,
    refreshCart,
    refreshWishlist,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    applyCoupon,
    toggleWishlist,
    requireAuth,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
