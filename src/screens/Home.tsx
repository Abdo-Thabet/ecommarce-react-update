import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";
import type { Category, ListResponse, Product } from "../types";
import Icon from "../icons";
import Features from "../components/Features";
import Promo from "../components/Promo";
import Newsletter from "../components/Newsletter";
import FeaturedHeader from "../components/FeaturedHeader";
import ProductCard from "../components/ProductCard";

const SLIDES = [
  {
    title: "Fresh Products Delivered to your Door",
    sub: "Get 20% off your first order",
    cta: { label: "Shop Now", href: "/products", cls: "bg-white border-2 border-white/50 text-green-500 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
    cta2: { label: "View Deals", href: "/deals", cls: "bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
  },
  {
    title: "Premium Quality Guaranteed",
    sub: "Fresh from farm to your table",
    cta: { label: "Shop Now", href: "/products", cls: "bg-white border-2 border-white/50 text-blue-500 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
    cta2: { label: "Learn More", href: "/about", cls: "bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
  },
  {
    title: "Fast & Free Delivery",
    sub: "Same day delivery available",
    cta: { label: "Order Now", href: "/products", cls: "bg-white border-2 border-white/50 text-purple-500 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
    cta2: { label: "Delivery Info", href: "/delivery", cls: "bg-transparent border-2 border-white/50 text-white ml-2 inline-block px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform" },
  },
];

export default function Home() {
  const prev = useRef<HTMLDivElement | null>(null);
  const next = useRef<HTMLDivElement | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: async () => (await api<ListResponse<Category>>("/categories")).data ?? [],
  });

  const { data: products = [] } = useQuery({
    queryKey: queryKeys.featured,
    queryFn: async () => (await api<ListResponse<Product>>("/products")).data ?? [],
  });

  return (
    <>
      <div className="relative">
        <Swiper
          modules={[Navigation, Pagination]}
          loop
          pagination={{ clickable: true }}
          navigation={{ prevEl: prev.current, nextEl: next.current }}
          onBeforeInit={(swiper) => {
            const navigation = swiper.params.navigation;
            if (navigation && typeof navigation !== "boolean") {
              navigation.prevEl = prev.current;
              navigation.nextEl = next.current;
            }
          }}
          className="swiper swiper-horizontal"
        >
          {SLIDES.map((s, i) => (
            <SwiperSlide key={i}>
              <div style={{ backgroundImage: "url(/media/home-slider-1.d79601a8.png)", backgroundSize: "cover", backgroundPosition: "center" }} className="h-[400px] flex items-center justify-center">
                <div className="overlay py-20 text-white p-4 w-full h-full bg-linear-to-r from-green-500/90 to-green-400/50">
                  <div className="container h-full content-center">
                    <h2 className="text-white text-3xl font-bold mb-4 max-w-96">{s.title}</h2>
                    <p>{s.sub}</p>
                    <div className="mt-4">
                      <a className={"btn " + s.cta.cls} href={s.cta.href}>{s.cta.label}</a>
                      <a className={"btn " + s.cta2.cls} href={s.cta2.href}>{s.cta2.label}</a>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div ref={prev} className="custom-prev absolute left-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer bg-white/90 hover:bg-white text-green-500 hover:text-green-600 rounded-full w-12 h-12 hidden md:flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110">
          <Icon name="fas:chevron-left" className="text-lg" />
        </div>
        <div ref={next} className="custom-next absolute right-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer bg-white/90 hover:bg-white text-green-500 hover:text-green-600 rounded-full w-12 h-12 hidden md:flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110">
          <Icon name="fas:chevron-right" className="text-lg" />
        </div>
      </div>

      <Features />

      <section id="categories" className="py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8">
            <div className="flex items-center gap-3 my-8">
              <div className="h-8 w-1.5 bg-linear-to-b from-emerald-500 to-emerald-700 rounded-full"></div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Shop By <span className="text-emerald-600">Category</span></h2>
            </div>
            <a className="text-primary-600 self-end sm:self-auto hover:text-primary-700 font-medium flex items-center cursor-pointer" href="/categories">
              View All Categories
              <Icon name="fas:arrow-right" className="ml-2" />
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((c) => (
              <a key={c._id} className="bg-white rounded-lg p-4 text-center shadow-sm hover:shadow-md transition group cursor-pointer" href={"/categories/" + c._id}>
                <div className="h-20 w-20 overflow-hidden bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-200 transition">
                  <img alt={c.name} width="300" height="300" className="w-full h-full object-cover" src={c.image} loading="lazy" />
                </div>
                <h3 className="font-medium">{c.name}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Promo />

      <section className="py-10">
        <div className="container mx-auto">
          <FeaturedHeader title="Featured" accent="Products" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
