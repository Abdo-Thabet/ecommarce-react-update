"use client";

import { Suspense } from "react";
import ChangePassword from "@/screens/ChangePassword";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ChangePassword />
    </Suspense>
  );
}
