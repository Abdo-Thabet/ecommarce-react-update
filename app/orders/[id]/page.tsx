"use client";

import { Suspense } from "react";
import OrderDetails from "@/screens/OrderDetails";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <OrderDetails />
    </Suspense>
  );
}
