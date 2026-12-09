"use client";

import { Suspense } from "react";
import Checkout from "@/screens/Checkout";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Checkout />
    </Suspense>
  );
}
