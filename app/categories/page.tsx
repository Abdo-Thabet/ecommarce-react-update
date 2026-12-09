"use client";

import { Suspense } from "react";
import Categories from "@/screens/Categories";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Categories />
    </Suspense>
  );
}
