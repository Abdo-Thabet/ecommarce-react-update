import { useEffect, useRef, useState } from "react";
import Icon from "../icons";
import Rating from "./Rating";
import { useApp } from "../store/AppContext";
import type { Product } from "../types";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useApp();
  const p = product;
  const [hover, setHover] = useState(false);
  const [wishPending, setWishPending] = useState(false);
  const [addPending, setAddPending] = useState(false);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const after = p.priceAfterDiscount;
  const pct = after && after < p.price ? Math.round(((p.price - after) / p.price) * 100) : 0;
  const hasDiscount = pct > 0;
  const inWishlist = wishlistIds.includes(p._id);
  const cat = p.category?.name || p.subcategory?.[0]?.name || "";

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const onWish = async () => {
    if (wishPending) return;
    setWishPending(true);
    try { await toggleWishlist(p._id); } finally { setWishPending(false); }
  };

  const onAdd = async () => {
    if (addPending || added) return;
    setAddPending(true);
    try {
      const ok = await addToCart(p._id, 1);
      if (ok !== false) {
        setAdded(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 2000);
      }
    } finally { setAddPending(false); }
  };

  return (
    <div
      id="product-card"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden"
      style={{
        transform: hover ? "translateY(-5px)" : "translateY(0px)",
        boxShadow: hover ? "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)" : "0 0 0 0 rgba(0,0,0,0)",
        transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s cubic-bezier(0.34,1.56,0.64,1)",
      }}
    >
      <div className="relative">
        <img className="w-full h-60 object-contain bg-white" src={p.imageCover} alt={p.title} loading="lazy" />
        {hasDiscount && (
          <div className="absolute top-3 left-3">
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">-{pct}%</span>
          </div>
        )}
        <div className="absolute top-3 right-3 flex flex-col space-y-2">
          <button
            onClick={onWish}
            disabled={wishPending}
            className={"bg-white h-8 w-8 rounded-full flex items-center justify-center transition shadow-sm " + (inWishlist ? "text-red-500 hover:text-red-600" : "text-gray-600 hover:text-red-500")}
            title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            {wishPending
              ? <Icon name="fas:spinner" className="animate-spin text-sm" />
              : <Icon name={inWishlist ? "fas:heart" : "far:heart"} />}
          </button>
          <button className="bg-white h-8 w-8 rounded-full flex items-center justify-center text-gray-600 hover:text-primary-600 shadow-sm">
            <Icon name="fas:arrows-rotate" />
          </button>
          <a className="bg-white h-8 w-8 rounded-full flex items-center justify-center text-gray-600 hover:text-primary-600 shadow-sm" href={"/products/" + p._id}>
            <Icon name="far:eye" />
          </a>
        </div>
      </div>
      <div className="p-4">
        <div className="text-xs text-gray-500 mb-1">{cat}</div>
        <h3 className="font-medium mb-1 cursor-pointer " title={p.title}>
          <a className="line-clamp-2" href={"/products/" + p._id}>{p.title}</a>
        </h3>
        <div className="flex items-center mb-2">
          <div className="flex text-amber-400 mr-2"><Rating value={p.ratingsAverage || 0} /></div>
          <span className="text-xs text-gray-500">{p.ratingsAverage || 0} ({p.ratingsQuantity || 0})</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-primary-600">{after} EGP</span>
                <span className="text-sm text-gray-500 line-through ml-2">{p.price} EGP</span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-800">{p.price} EGP</span>
            )}
          </div>
          <button
            onClick={onAdd}
            disabled={addPending}
            className={"h-10 w-10 rounded-full flex items-center justify-center transition " + (added ? "bg-green-500 text-white" : "bg-primary-600 text-white hover:bg-primary-700") + " disabled:opacity-70"}
          >
            {addPending ? <Icon name="fas:spinner" className="animate-spin" /> : added ? <Icon name="fas:check" /> : <Icon name="fas:plus" />}
          </button>
        </div>
      </div>
    </div>
  );
}
