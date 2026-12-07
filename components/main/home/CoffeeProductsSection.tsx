"use client";

import { Product, useCategories, useProducts } from "@/hooks/useShopData";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoffeeProductModal } from "../products/CoffeeProductModal";

const MAX_HOME_PRODUCTS = 12;

export function CoffeeProductsSection() {
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cardsVisible, setCardsVisible] = useState(false);

  useEffect(() => {
    if (productsLoading) return;
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productsLoading, products.length, selectedCategoryId]);

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") return products;
    return products.filter(
      (product) =>
        product.category_id === selectedCategoryId ||
        product.category?.id === selectedCategoryId
    );
  }, [products, selectedCategoryId]);

  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, MAX_HOME_PRODUCTS);
  }, [filteredProducts]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  return (
    <section className="w-full bg-[#FFF9E8] py-16 md:py-24 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Section Heading */}
        <div className="text-center mb-10 md:mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2c1810] tracking-tight">
            Explore Our Coffee
          </h2>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-3 mb-10 no-scrollbar">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`shrink-0 rounded-full px-5 py-2 text-xs sm:text-sm border transition-all duration-300 cursor-pointer ${
              selectedCategoryId === "all"
                ? "bg-[#f5d042] text-[#2c1810] border-[#2c1810]/70 font-semibold shadow-sm"
                : "bg-white/80 text-[#2c1810]/80 border-[#2c1810]/15 hover:border-[#2c1810]/40 hover:bg-white font-medium"
            }`}
          >
            All
          </button>

          {!categoriesLoading &&
            categories.map((category) => {
              const isActive = selectedCategoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryChange(category.id)}
                  className={`shrink-0 rounded-full px-5 py-2 text-xs sm:text-sm border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-[#f5d042] text-[#2c1810] border-[#2c1810]/70 font-semibold shadow-sm"
                      : "bg-white/80 text-[#2c1810]/80 border-[#2c1810]/15 hover:border-[#2c1810]/40 hover:bg-white font-medium"
                  }`}
                >
                  {category.name}
                </button>
              );
            })}
        </div>

        {/* Products Grid + Carousel Controls */}
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[360px] rounded-2xl bg-black/5 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-14 bg-white/60 rounded-2xl border border-[#2c1810]/10">
            <p className="text-[#5c473e] font-medium">
              No products available in this category.
            </p>
          </div>
        ) : (
          <div className="relative">
            <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
              {visibleProducts.map((product, index) => {
                const productHref = `/products/${product.slug || product.id}`;
                const imageUrl =
                  product.image ||
                  (Array.isArray(product.images) && product.images[0]) ||
                  "/placeholder.png";
                const displayPrice =
                  product.discount_price && product.discount_price < product.price
                    ? product.discount_price
                    : product.price;

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    style={{ transitionDelay: `${Math.min(index, 7) * 60}ms` }}
                    className={`group text-left bg-white rounded-2xl overflow-hidden border border-[#2c1810]/8 shadow-[0_8px_24px_rgba(44,24,16,0.05)] hover:shadow-[0_16px_36px_rgba(44,24,16,0.12)] transition-all duration-500 flex flex-col h-full cursor-pointer ${
                      cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                    }`}
                  >
                    {/* Product Image */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f1ea]">
                      <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                      <div>
                        {product.category?.name && (
                          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#b4831e] mb-1">
                            {product.category.name}
                          </span>
                        )}
                        <h3 className="font-serif text-lg font-bold text-[#2c1810] leading-snug line-clamp-1 group-hover:text-[#8b5e34] transition-colors">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="mt-1.5 text-xs text-[#5c473e]/80 line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#2c1810]/8 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-[#2c1810]">
                            ৳{displayPrice}
                          </span>
                          {product.discount_price &&
                            product.discount_price < product.price && (
                              <span className="text-xs text-[#5c473e]/50 line-through">
                                ৳{product.price}
                              </span>
                            )}
                        </div>
                        <span className="w-8 h-8 rounded-full bg-[#FFF9E8] text-[#2c1810] flex items-center justify-center group-hover:bg-[#f5d042] transition-colors duration-300">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* View Full Menu Button */}
            <div className="flex justify-center mt-10">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#2c1810] hover:bg-[#3d2318] text-[#f5d042] px-8 py-3.5 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
              >
                <span>View Full Menu</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>

      <CoffeeProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
