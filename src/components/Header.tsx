import { useEffect, useRef, useState } from "react";
import { useNavigate } from "../lib/router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApp } from "../store/AppContext";
import Icon from "../icons";

const searchSchema = z.object({ q: z.string() });
type SearchValues = z.infer<typeof searchSchema>;

interface HeaderProps {
  onMenu: () => void;
}

export default function Header({ onMenu }: HeaderProps) {
  const { user, cartCount, wishlistCount, signOut } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const accRef = useRef<HTMLDivElement | null>(null);
  const { register, handleSubmit } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { q: "" },
  });

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (accRef.current && !accRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const onSearch = (values: SearchValues) => {
    const term = values.q.trim();
    navigate("/products" + (term ? "?keyword=" + encodeURIComponent(term) : ""));
  };

  return (
<header className="sticky top-0 z-40 bg-white shadow-sm">
  <div className="bg-white">
    <div className="container mx-auto px-4">
      <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4 lg:gap-8">
        <a className="shrink-0" href="/">
          <img alt="FreshCart" width="160" height="31" className="h-6 lg:h-8 w-auto" src="/media/freshcart-logo.49f1b44d.svg" />
        </a>
        <form className="hidden lg:flex flex-1 max-w-2xl" onSubmit={handleSubmit(onSearch)}>
          <div className="relative w-full">
            <input type="text" placeholder="Search for products, brands and more..." className="w-full px-5 py-3 pr-12 rounded-full border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm" {...register("q")} />
            <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors">
              <Icon name="fas:magnifying-glass" className="text-sm" />
            </button>
          </div>
        </form>
        <nav className="hidden xl:flex items-center gap-6">
          <a className="text-gray-700 hover:text-primary-600 font-medium transition-colors" href="/">Home</a>
          <a className="text-gray-700 hover:text-primary-600 font-medium transition-colors" href="/products">Shop</a>
          <div className="relative group">
            <button className="flex items-center gap-1.5 text-gray-700 hover:text-primary-600 font-medium transition-colors py-2">
              Categories
              <Icon name="fas:chevron-down" className="text-[10px] transition-transform group-hover:rotate-180" />
            </button>
            <div className="absolute top-full left-0 pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <div className="bg-white border border-gray-100 rounded-xl shadow-xl py-2 min-w-[200px]">
                <a className="block px-4 py-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/categories">All Categories</a>
                <a className="block px-4 py-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/products?category=6439d58a0049ad0b52b9003f">Electronics</a>
                <a className="block px-4 py-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/products?category=6439d5b90049ad0b52b90048">Women's Fashion</a>
                <a className="block px-4 py-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/products?category=6439d2d167d9aa4ca970649f">Men's Fashion</a>
                <a className="block px-4 py-2.5 text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors" href="/products?category=6439d40367d9aa4ca97064a8">Beauty & Health</a>
              </div>
            </div>
          </div>
          <a className="text-gray-700 hover:text-primary-600 font-medium transition-colors" href="/brands">Brands</a>
        </nav>
        <div className="flex items-center gap-1 lg:gap-2">
          <a className="hidden lg:flex items-center gap-2 pr-3 mr-2 border-r border-gray-200 hover:opacity-80 transition-opacity" href="/contact">
            <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center">
              <Icon name="fas:headset" className="text-primary-600" />
            </div>
            <div className="text-xs">
              <div className="text-gray-400">Support</div>
              <div className="font-semibold text-gray-700">24/7 Help</div>
            </div>
          </a>
          <a className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors group" title="Wishlist" href="/wishlist">
            <Icon name="far:heart" className="text-xl text-gray-500 group-hover:text-primary-600 transition-colors" />
            {wishlistCount > 0 && <span className="absolute top-0.5 right-0.5 size-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">{wishlistCount > 9 ? "9+" : wishlistCount}</span>}
          </a>
          <a className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors group" title="Cart" href="/cart">
            <Icon name="fas:cart-shopping" className="text-xl text-gray-500 group-hover:text-primary-600 transition-colors" />
            {cartCount > 0 && <span className="absolute top-0.5 right-0.5 size-[18px] rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">{cartCount > 9 ? "9+" : cartCount}</span>}
          </a>
          {user ? (
            <div className="hidden lg:block relative" ref={accRef}>
              <button onClick={() => setMenuOpen(!menuOpen)} className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors group" title="Account">
                <Icon name="fas:circle-user" className="text-xl text-gray-500 group-hover:text-primary-600 transition-colors" />
              </button>
              <div className={"absolute right-0 top-full mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl transition-all duration-200 origin-top-right " + (menuOpen ? "opacity-100 scale-100 visible" : "opacity-0 scale-95 invisible")}>
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <Icon name="fas:circle-user" className="text-xl text-primary-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
                    </div>
                  </div>
                </div>
                <div className="py-2">
                  <a href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Icon name="far:user" className="w-4 text-gray-400" />My Profile
                  </a>
                  <a href="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Icon name="fas:box-open" className="w-4 text-gray-400" />My Orders
                  </a>
                  <a href="/wishlist" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Icon name="far:heart" className="w-4 text-gray-400" />My Wishlist
                  </a>
                  <a href="/profile/addresses" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Icon name="fas:address-book" className="w-4 text-gray-400" />Addresses
                  </a>
                  <a href="/profile/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors">
                    <Icon name="fas:gear" className="w-4 text-gray-400" />Settings
                  </a>
                </div>
                <div className="border-t border-gray-100 py-2">
                  <button onClick={() => { signOut(); setMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left">
                    <Icon name="fas:right-from-bracket" className="w-4" />Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <a className="hidden lg:flex items-center gap-2 ml-2 px-5 py-2.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20" href="/login">
              <Icon name="far:user" className="text-xs" />Sign In
            </a>
          )}
          <button onClick={onMenu} className="lg:hidden ml-1 w-10 h-10 rounded-full bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center transition-colors">
            <Icon name="fas:bars" />
          </button>
        </div>
      </div>
    </div>
  </div>
</header>
  );
}
