"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useNavigate } from "../lib/router";
import TopBar from "./TopBar";
import Header from "./Header";
import Drawer from "./Drawer";
import TrustStrip from "./TrustStrip";
import Footer from "./Footer";

export default function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const anchor = target?.closest("a") ?? null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//") || anchor.getAttribute("target") === "_blank") return;
      event.preventDefault();
      navigate(href);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [navigate]);

  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <Header onMenu={() => setMenu(true)} />
      <Drawer open={menu} onClose={() => setMenu(false)} />
      <div className="flex-1">{children}</div>
      <TrustStrip />
      <Footer />
    </div>
  );
}
