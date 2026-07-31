import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/shop-browser";

export const metadata: Metadata = {
  title: "All parts",
  description: "Browse the North Star catalogue by system, brand, price and vehicle fitment.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ShopBrowser />
    </Suspense>
  );
}
