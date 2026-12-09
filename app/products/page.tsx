"use client";

import { Suspense } from "react";
import Products from "@/screens/Products";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Products />
    </Suspense>
  );
}
