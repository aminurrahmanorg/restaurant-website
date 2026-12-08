"use client";

import { Category, Product } from "@/hooks/useShopData";
import { X } from "lucide-react";
import { useEffect } from "react";

export type ModalProduct = Omit<Product, "category"> & {
  category?: Category | null;
};

interface CoffeeProductModalProps {
  product: ModalProduct | null;
  onClose: () => void;
}

export function CoffeeProductModal({ product, onClose }: CoffeeProductModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const imageUrl =
    (Array.isArray(product.images) && product.images[0]) ||
    "/placeholder.png";
  const displayPrice =
    product.sale_price && product.sale_price < product.price
      ? product.sale_price
      : product.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#2c1810]/10 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Product Image */}
        <div className="relative aspect-[4/3] w-full bg-[#f4f1ea] overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="p-6 sm:p-7 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.category?.name && (
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#b4831e] bg-[#FFF9E8] px-3 py-1 rounded-full mb-2">
                  {product.category.name}
                </span>
              )}
              <h3 className="text-2xl font-bold text-[#2c1810] leading-snug">
                {product.name}
              </h3>
            </div>

            <div className="text-right shrink-0 pt-1">
              <span className="text-2xl font-bold text-[#2c1810]">
                ৳{displayPrice}
              </span>
              {product.sale_price && product.sale_price < product.price && (
                <div className="text-xs text-[#5c473e]/50 line-through">
                  ৳{product.price}
                </div>
              )}
            </div>
          </div>

          {product.description ? (
            <p className="text-sm text-[#5c473e]/90 leading-relaxed pt-2 border-t border-[#2c1810]/10">
              {product.description}
            </p>
          ) : (
            <p className="text-sm text-[#5c473e]/70 italic pt-2 border-t border-[#2c1810]/10">
              Freshly prepared to order with our signature beans and artisanal ingredients.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
