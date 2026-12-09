"use client";

import { Suspense } from "react";
import Contact from "@/screens/Contact";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Contact />
    </Suspense>
  );
}
