"use client";

import { Suspense } from "react";
import Orders from "@/screens/Orders";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Orders />
    </Suspense>
  );
}
