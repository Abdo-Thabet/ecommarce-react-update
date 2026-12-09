"use client";

import { Suspense } from "react";
import CategoryDetails from "@/screens/CategoryDetails";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <CategoryDetails />
    </Suspense>
  );
}
