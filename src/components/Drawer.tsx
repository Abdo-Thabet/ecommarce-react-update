import { useNavigate } from "../lib/router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Icon from "../icons";
import { useApp } from "../store/AppContext";

const searchSchema = z.object({ q: z.string() });
type SearchValues = z.infer<typeof searchSchema>;

interface DrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function Drawer({ open, onClose }: DrawerProps) {
  const { user, cartCount, wishlistCount, signOut } = useApp();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { q: "" },
  });

  const onSearch = (values: SearchValues) => {
    const term = values.q.trim();
    onClose();
    navigate("/products" + (term ? "?keyword=" + encodeURIComponent(term) : ""));
  };

  return (
<div onClick={onClose} className={"fixed inset-0 bg-black/50 z-50 lg:hidden transition-opacity duration-300 " + (open ? "opacity-100" : "opacity-0 pointer-events-none")}>
  <div onClick={(e) => e.stopPropagation()} className={"fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 overflow-y-auto " + (open ? "translate-x-0" : "translate-x-full")}>
    <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
      <img alt="FreshCart" width="160" height="31" className="h-8 w-auto" src="/media/freshcart-logo.49f1b44d.svg" />
      <button onClick={onClose} className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
        <Icon name="fas:xmark" className="text-gray-600" />
      </button>
    </div>
    <form onSubmit={handleSubmit(onSearch)} className="p-4 border-b border-gray-100">
      <div className="relative">
        <input type="text" placeholder="Search products..." className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm" {...register("q")} />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center">
          <Icon name="fas:magnifying-glass" className="text-sm" />
        </button>
      </div>
    </form>
    <nav className="p-4">
      <div className="space-y-1">
        <a onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/">Home</a>
        <a onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/products">Shop</a>
        <a onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/categories">Categories</a>
        <a onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/brands">Brands</a>
      </div>
    </nav>
    <div className="mx-4 border-t border-gray-100"></div>
    <div className="p-4 space-y-1">
      <a onClick={onClose} className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-primary-50 transition-colors" href="/wishlist">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center">
            <Icon name="far:heart" className="text-red-500" />
          </div>
          <span className="font-medium text-gray-700">Wishlist</span>
        </div>
        {wishlistCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{wishlistCount}</span>}
      </a>
      <a onClick={onClose} className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-primary-50 transition-colors" href="/cart">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-50 flex items-center justify-center">
            <Icon name="fas:cart-shopping" className="text-primary-600" />
          </div>
          <span className="font-medium text-gray-700">Cart</span>
        </div>
        {cartCount > 0 && <span className="bg-primary-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">{cartCount}</span>}
      </a>
    </div>
    <div className="mx-4 border-t border-gray-100"></div>
    <div className="p-4 space-y-1">
      {user ? (
        <>
          <a onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-primary-50 transition-colors" href="/profile">
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
              <Icon name="far:user" className="text-gray-500" />
            </div>
            <span className="font-medium text-gray-700">{user?.name}</span>
          </a>
          <button onClick={() => { signOut(); onClose(); }} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 transition-colors w-full text-left">
            <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center">
              <Icon name="fas:right-from-bracket" className="text-red-500" />
            </div>
            <span className="font-medium text-red-600">Sign Out</span>
          </button>
        </>
      ) : (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a onClick={onClose} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors" href="/login">Sign In</a>
          <a onClick={onClose} className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-primary-600 text-primary-600 font-semibold hover:bg-primary-50 transition-colors" href="/register">Sign Up</a>
        </div>
      )}
    </div>
    <a onClick={onClose} className="mx-4 mt-2 p-4 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-3 hover:bg-primary-50 transition-colors" href="/contact">
      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
        <Icon name="fas:headset" className="text-primary-600" />
      </div>
      <div>
        <div className="text-sm font-semibold text-gray-700">Need Help?</div>
        <div className="text-sm text-primary-600">Contact Support</div>
      </div>
    </a>
  </div>
</div>
  );
}
