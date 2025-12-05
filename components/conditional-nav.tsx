"use client";

import { usePathname } from "next/navigation";
import AdminNav from "./admin-nav";

export default function ConditionalNav() {
  const pathname = usePathname();

  // Don't show admin nav on patient-facing tax receipt pages
  if (pathname.startsWith("/tax-receipt")) {
    return null;
  }

  return <AdminNav />;
}
