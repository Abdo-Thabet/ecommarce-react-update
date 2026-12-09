import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "../lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage, qs } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import { reviewSchema, type ReviewValues } from "../lib/validation";
import { useApp } from "../store/AppContext";
import type { ListResponse, Product, Review, SingleResponse } from "../types";
import Icon from "../icons";
import Rating from "../components/Rating";
import ProductCard from "../components/ProductCard";
import Spinner from "../components/Spinner";

export default function ProductDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlistIds, toast, user } = useApp();
  const queryClient = useQueryClient();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("details");

  const productQuery = useQuery({
    queryKey: queryKeys.product(id),
    queryFn: async () => (await api<SingleResponse<Product>>("/products/" + id)).data,
  });
  const p = productQuery.data ?? null;
  const loading = productQuery.isLoading;
  const err = productQuery.error ? errorMessage(productQuery.error) : "";
  const categoryId = p?.category?._id ?? "";

  const relatedQuery = useQuery({
    queryKey: queryKeys.relatedProducts(id, categoryId),
    enabled: Boolean(categoryId),
    queryFn: async () => {
      const response = await api<ListResponse<Product>>("/products" + qs({ category: categoryId, limit: 12 }));
      return (response.data ?? []).filter((item) => item._id !== id).slice(0, 10);
    },
  });
  const relatedRef = useRef<HTMLDivElement | null>(null);
  const related = (relatedQuery.data ?? []).slice(0, 12);

  const reviewsQuery = useQuery({
    queryKey: queryKeys.reviews(id),
    queryFn: async () => (await api<{ data: Review[] }>("/products/" + id + "/reviews")).data ?? [],
  });
  const reviews = reviewsQuery.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { review: "", rating: 5 },
  });
  const rating = watch("rating");

  useEffect(() => { setImg(0); setQty(1); setTab("details"); }, [id]);

  const reviewMutation = useMutation({
    mutationFn: (values: ReviewValues) =>
      api("/products/" + id + "/reviews", { method: "POST", body: values }),
    onSuccess: () => {
      toast("Review added");
      reset({ review: "", rating: 5 });
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(id) });
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const submitReview = (values: ReviewValues) => {
    if (!user) {
      toast("Sign in to write a review", "error");
      navigate("/login?callbackUrl=/products/" + id);
      return;
    }
    reviewMutation.mutate(values);
  };

  if (loading) return <Spinner label="Loading product..." />;
  if (err || !p) return <div className="container mx-auto px-4 py-20 text-center text-red-500">{err || "Product not found"}</div>;

  const images = (p.images && p.images.length ? p.images : [p.imageCover]).filter(Boolean);
  const after = p.priceAfterDiscount;
  const hasDiscount = after && after < p.price;
  const unit = hasDiscount ? after : p.price;
  const inWish = wishlistIds.includes(p._id);
  const total = (unit * qty).toFixed(2);

  return (
    <>
      <nav className="py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <a className="hover:text-primary-600 transition-colors" href="/">Home</a>
            <span className="text-gray-300">/</span>
            {p.category && <><a className="hover:text-primary-600 transition-colors" href={"/categories/" + p.category._id}>{p.category.name}</a><span className="text-gray-300">/</span></>}
            {p.subcategory?.[0] && <><a className="hover:text-primary-600 transition-colors" href={"/products?category=" + p.category?._id}>{p.subcategory[0].name}</a><span className="text-gray-300">/</span></>}
            <span className="text-gray-800 font-medium truncate max-w-xs">{p.title}</span>
          </div>
        </div>
      </nav>

      <section id="product-detail" className="py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            <div id="product-images" className="lg:w-1/4">
              <div className="bg-white rounded-xl shadow-sm p-4 sticky top-4">
                <div className="rounded-lg overflow-hidden bg-white mb-3">
                  <img className="w-full h-72 object-contain" src={images[img]} alt={p.title} />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {images.map((src, i) => (
                    <button key={i} onClick={() => setImg(i)} className={"w-16 h-16 rounded-lg border-2 overflow-hidden bg-white " + (i === img ? "border-primary-500" : "border-gray-200 hover:border-primary-300")}>
                      <img className="w-full h-full object-contain" src={src} alt={p.title + " " + (i + 1)} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div id="product-info" className="lg:w-3/4">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {p.category && <a className="bg-primary-50 text-primary-700 text-xs px-3 py-1.5 rounded-full hover:bg-primary-100 transition" href={"/categories/" + p.category._id}>{p.category.name}</a>}
                  {p.brand && <a className="bg-gray-100 text-gray-700 text-xs px-3 py-1.5 rounded-full hover:bg-gray-200 transition" href={"/brands/" + p.brand._id}>{p.brand.name}</a>}
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">{p.title}</h1>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex text-amber-400 mr-2"><Rating value={p.ratingsAverage || 0} count={p.ratingsQuantity || 0} showCount countSuffix=" reviews" /></div>
                </div>
                <div className="flex items-center flex-wrap gap-3 mb-6">
                  {hasDiscount ? (
                    <>
                      <span className="text-3xl font-bold text-primary-600">{after} EGP</span>
                      <span className="text-lg text-gray-400 line-through">{p.price} EGP</span>
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">-{Math.round((1 - after / p.price) * 100)}%</span>
                    </>
                  ) : (
                    <span className="text-3xl font-bold text-gray-900">{p.price} EGP</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-6">
                  {p.quantity > 0 ? (
                    <span className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-green-50 text-green-700"><span className="w-2 h-2 rounded-full bg-green-500"></span>In Stock</span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-red-50 text-red-700"><span className="w-2 h-2 rounded-full bg-red-500"></span>Out of Stock</span>
                  )}
                  <span className="text-sm text-gray-500">{p.sold || 0} sold</span>
                </div>
                <div className="border-t border-gray-100 pt-5 mb-6">
                  <p className="text-gray-600 leading-relaxed line-clamp-4">{p.description}</p>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                      <button id="decrease-qty" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} className="px-4 py-3 text-gray-600 hover:bg-gray-100 hover:text-primary-600 transition disabled:opacity-50">
                        <Icon name="fas:minus" />
                      </button>
                      <input min="1" max={p.quantity} className="w-16 text-center border-0 focus:ring-0 focus:outline-none text-lg font-medium" id="quantity" type="number" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(p.quantity || 99, Number(e.target.value) || 1)))} />
                      <button id="increase-qty" onClick={() => setQty(Math.min(p.quantity || 99, qty + 1))} className="px-4 py-3 text-gray-600 hover:bg-gray-100 hover:text-primary-600 transition disabled:opacity-50">
                        <Icon name="fas:plus" />
                      </button>
                    </div>
                    <span className="text-sm text-gray-500">{p.quantity} available</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Price:</span>
                    <span className="text-2xl font-bold text-primary-600">{total} EGP</span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                  <button id="add-to-cart" onClick={() => addToCart(p._id, qty)} className="flex-1 text-white py-3.5 px-6 rounded-xl font-medium hover:bg-primary-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/25 bg-primary-600">
                    <Icon name="fas:cart-shopping" /> Add to Cart
                  </button>
                  <button id="buy-now" onClick={async () => { const ok = await addToCart(p._id, qty); if (ok) navigate("/checkout"); }} className="flex-1 bg-gray-900 text-white py-3.5 px-6 rounded-xl font-medium hover:bg-gray-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                    <Icon name="fas:bolt" /> Buy Now
                  </button>
                </div>
                <div className="flex gap-3 mb-6">
                  <button id="wishlist-button" onClick={() => toggleWishlist(p._id)} className={"flex-1 border-2 py-3 px-4 rounded-xl font-medium transition flex items-center justify-center gap-2 " + (inWish ? "border-primary-500 text-primary-600 bg-primary-50" : "border-gray-200 text-gray-700 hover:border-primary-300 hover:text-primary-600")}>
                    <Icon name={inWish ? "fas:heart" : "far:heart"} /> {inWish ? "In Wishlist" : "Add to Wishlist"}
                  </button>
                  <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast("Link copied"); }} className="border-2 border-gray-200 text-gray-700 py-3 px-4 rounded-xl hover:border-primary-300 hover:text-primary-600 transition">
                    <Icon name="fas:share-nodes" />
                  </button>
                </div>
                <div className="border-t border-gray-100 pt-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center shrink-0"><Icon name="fas:truck-fast" /></div>
                      <div><h4 className="font-medium text-gray-900 text-sm">Free Delivery</h4><p className="text-xs text-gray-500">Orders over $50</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center shrink-0"><Icon name="fas:arrow-rotate-left" /></div>
                      <div><h4 className="font-medium text-gray-900 text-sm">30 Days Return</h4><p className="text-xs text-gray-500">Money back</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center shrink-0"><Icon name="fas:shield-halved" /></div>
                      <div><h4 className="font-medium text-gray-900 text-sm">Secure Payment</h4><p className="text-xs text-gray-500">100% Protected</p></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="product-details-tabs" className="py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex overflow-x-auto scrollbar-hide">
                {[
                  { k: "details", l: "Product Details", i: "fas:box" },
                  { k: "reviews", l: `Reviews (${p.ratingsQuantity || reviews.length})`, i: "fas:star" },
                  { k: "shipping", l: "Shipping & Returns", i: "fas:truck-fast" },
                ].map((t) => (
                  <button key={t.k} onClick={() => setTab(t.k)} className={"flex items-center gap-2 px-6 py-4 font-medium whitespace-nowrap transition-all duration-200 " + (tab === t.k ? "text-primary-600 border-b-2 border-primary-600 bg-primary-50/50" : "text-gray-600 hover:text-primary-600 hover:bg-gray-50")}>
                    <Icon name={t.i} /> {t.l}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-6">
              {tab === "details" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">About this Product</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">{p.description}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Product Information</h4>
                      <ul className="space-y-2">
                        <li className="flex justify-between text-sm"><span className="text-gray-500">Category</span><span className="text-gray-900 font-medium">{p.category?.name}</span></li>
                        <li className="flex justify-between text-sm"><span className="text-gray-500">Subcategory</span><span className="text-gray-900 font-medium">{p.subcategory?.[0]?.name}</span></li>
                        <li className="flex justify-between text-sm"><span className="text-gray-500">Brand</span><span className="text-gray-900 font-medium">{p.brand?.name}</span></li>
                        <li className="flex justify-between text-sm"><span className="text-gray-500">Items Sold</span><span className="text-gray-900 font-medium">{p.sold}+ sold</span></li>
                      </ul>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Key Features</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-center gap-2"><Icon name="fas:check" className="text-primary-600" /> Premium Quality Product</li>
                        <li className="flex items-center gap-2"><Icon name="fas:check" className="text-primary-600" /> 100% Authentic Guarantee</li>
                        <li className="flex items-center gap-2"><Icon name="fas:check" className="text-primary-600" /> Fast &amp; Secure Packaging</li>
                        <li className="flex items-center gap-2"><Icon name="fas:check" className="text-primary-600" /> Quality Tested</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
              {tab === "reviews" && (
                <div className="space-y-6">
                  <form onSubmit={handleSubmit(submitReview)} className="bg-gray-50 rounded-lg p-4" noValidate>
                    <h4 className="font-medium text-gray-900 mb-3">Write a review</h4>
                    <div className="flex items-center gap-2 mb-3">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button type="button" key={n} onClick={() => setValue("rating", n, { shouldValidate: true })} aria-label={"Rate " + n + " out of 5"} className={n <= rating ? "text-yellow-400" : "text-gray-300"}><Icon name="fas:star" className="text-xl" /></button>
                      ))}
                    </div>
                    {errors.rating && <p className="mb-2 text-sm text-red-600">{errors.rating.message}</p>}
                    <textarea rows={3} placeholder="Share your thoughts about this product..." className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500 text-sm mb-3" aria-invalid={errors.review ? "true" : "false"} {...register("review")}></textarea>
                    {errors.review && <p className="mb-3 text-sm text-red-600">{errors.review.message}</p>}
                    <button type="submit" disabled={reviewMutation.isPending} className="px-6 py-2.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-60">{reviewMutation.isPending ? "Posting..." : "Post Review"}</button>
                  </form>
                  {reviews.length === 0 && <p className="text-gray-500">No reviews yet. Be the first to review this product.</p>}
                  <div className="space-y-4">
                    {reviews.map((r) => (
                      <div key={r._id} className="border border-gray-100 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">{(r.user?.name || "U").slice(0, 1).toUpperCase()}</div>
                            <span className="font-medium text-gray-800">{r.user?.name || "Customer"}</span>
                          </div>
                          <div className="flex text-yellow-400">{Array.from({ length: r.rating }).map((_, i) => <Icon key={i} name="fas:star" />)}</div>
                        </div>
                        <p className="text-gray-600 text-sm">{r.review}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {tab === "shipping" && (
                <div className="space-y-4 text-gray-600">
                  <h3 className="text-lg font-semibold text-gray-900">Shipping & Returns</h3>
                  <p>Free shipping on orders over 500 EGP. Orders are usually delivered within 2 to 5 business days.</p>
                  <p>You can return any item within 14 days of delivery for a full refund, as long as it is unused and in its original packaging.</p>
                  <p>Cash on delivery is available. Online payment is processed securely through our payment provider.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-10">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 my-8">
              <div className="h-8 w-1.5 bg-linear-to-b from-emerald-500 to-emerald-700 rounded-full"></div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">You May Also <span className="text-emerald-600">Like</span></h2>
            </div>
            <div className="relative">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => relatedRef.current?.scrollBy({ left: -520, behavior: "smooth" })}
                className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:text-emerald-600 hover:border-emerald-300"
              >
                <Icon name="fas:chevron-left" />
              </button>
              <div ref={relatedRef} className="flex gap-6 overflow-x-auto scroll-smooth pb-2">
                {related.map((r) => (
                  <div key={r._id} className="shrink-0" style={{ width: 230 }}>
                    <ProductCard product={r} />
                  </div>
                ))}
              </div>
              <button
                type="button"
                aria-label="Next"
                onClick={() => relatedRef.current?.scrollBy({ left: 520, behavior: "smooth" })}
                className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:text-emerald-600 hover:border-emerald-300"
              >
                <Icon name="fas:chevron-right" />
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
