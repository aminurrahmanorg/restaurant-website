"use client";

import { ArrowRight, Check, CheckCircle2, Copy } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "ORD-N/A";
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = () => {
    if (orderId && orderId !== "ORD-N/A") {
      navigator.clipboard.writeText(orderId);
      setCopied(true);
      toast.success("Order ID copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#fdfcfb] text-[#2c1810] pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#2c1810]/10 shadow-[0_20px_50px_rgba(44,24,16,0.08)] p-8 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#2c1810] text-[#f5d042] flex items-center justify-center shadow-md">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2c1810] tracking-tight">
            Order Confirmed!
          </h1>
          <p className="text-sm text-[#5c473e]/85 leading-relaxed">
            Your table booking &amp; coffee order has been confirmed. We&apos;ll
            have everything freshly prepared for you.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFF9E8] border border-[#2c1810]/12 p-4 space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-[#b4831e]">
            Order Reference
          </span>
          <div className="flex items-center justify-center gap-2.5">
            <span className="text-xl font-bold tracking-wider text-[#2c1810] font-mono">
              {orderId}
            </span>
            <button
              type="button"
              onClick={handleCopyOrderId}
              aria-label="Copy Order ID"
              className="w-8 h-8 rounded-lg bg-white border border-[#2c1810]/15 text-[#2c1810] hover:bg-[#f5d042] flex items-center justify-center transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#FFF9E8] hover:bg-[#f5d042] text-[#2c1810] border border-[#2c1810]/15 px-6 py-3 text-sm font-semibold transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#2c1810] hover:bg-[#3d2318] text-[#f5d042] px-6 py-3 text-sm font-semibold transition-colors shadow-sm"
          >
            <span>Browse Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
