"use client";

import { Suspense } from "react";
import BrandDetails from "@/screens/BrandDetails";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <BrandDetails />
    </Suspense>
  );
}
