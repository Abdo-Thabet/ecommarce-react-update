"use client";

import { Suspense } from "react";
import Brands from "@/screens/Brands";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Brands />
    </Suspense>
  );
}
