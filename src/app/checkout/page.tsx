import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="bg-white py-16 dark:bg-slate-950">
      <Suspense fallback={null}>
        <CheckoutClient />
      </Suspense>
    </div>
  );
}
