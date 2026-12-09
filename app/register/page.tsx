"use client";

import { Suspense } from "react";
import Register from "@/screens/Register";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Register />
    </Suspense>
  );
}
