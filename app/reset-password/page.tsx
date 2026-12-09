"use client";

import { Suspense } from "react";
import ResetPassword from "@/screens/ResetPassword";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPassword />
    </Suspense>
  );
}
