"use client";

import { Suspense } from "react";
import Wishlist from "@/screens/Wishlist";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Wishlist />
    </Suspense>
  );
}
