"use client";

import { Product, useCategories, useProducts } from "@/hooks/useShopData";
import { ArrowUpRight, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoffeeProductModal } from "./products/CoffeeProductModal";

export default function CoffeeMenuPage() {
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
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
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productsLoading, products.length, selectedCategoryId, searchQuery, sortBy]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategoryId !== "all") {
      list = list.filter(
        (p) =>
          p.category_id === selectedCategoryId ||
          p.category?.id === selectedCategoryId
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q)
      );
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price));
    }

    return list;
  }, [products, selectedCategoryId, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-[#fdfcfb] pb-20">
      {/* Compact Coffee Shop Menu Header */}
      <section className="w-full bg-[#FFF9E8] border-b border-[#2c1810]/10 pt-28 pb-10 md:pt-32 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#2c1810] tracking-tight mb-3">
            Our Coffee &amp; Cafe Menu
          </h1>
          <p className="text-sm sm:text-base text-[#5c473e]/85 max-w-xl mx-auto">
            Handcrafted espresso, fresh-roasted brews, and artisanal cafe treats
            prepared daily.
          </p>

          {/* Dynamic Category Filter Pills */}
          <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pt-7 pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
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
                    onClick={() => setSelectedCategoryId(category.id)}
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
        </div>
      </section>

      {/* Search, Sort & Menu Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c473e]/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coffee, espresso, snacks..."
              className="w-full rounded-full bg-white border border-[#2c1810]/15 pl-10 pr-4 py-2.5 text-sm text-[#2c1810] placeholder:text-[#5c473e]/50 focus:outline-none focus:border-[#2c1810]/50"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-[#5c473e]/75">
              {filteredProducts.length} items
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "default" | "price-asc" | "price-desc")}
              className="rounded-full bg-white border border-[#2c1810]/15 px-4 py-2 text-xs sm:text-sm text-[#2c1810] focus:outline-none focus:border-[#2c1810]/50 cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Menu Cards Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div
                key={i}
                className="h-[280px] sm:h-[320px] rounded-2xl bg-black/5 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#2c1810]/10">
            <p className="text-[#5c473e] font-medium">
              No menu items found matching your selection.
            </p>
          </div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {filteredProducts.map((product, index) => {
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
                  style={{ transitionDelay: `${Math.min(index, 9) * 50}ms` }}
                  className={`group text-left bg-white rounded-2xl overflow-hidden border border-[#2c1810]/8 shadow-[0_8px_24px_rgba(44,24,16,0.05)] hover:shadow-[0_16px_36px_rgba(44,24,16,0.12)] transition-all duration-500 flex flex-col h-full cursor-pointer ${
                    cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f1ea]">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
                    <div>
                      {product.category?.name && (
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#b4831e] mb-1">
                          {product.category.name}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-[#2c1810] leading-snug line-clamp-1 group-hover:text-[#8b5e34] transition-colors">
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
        )}
      </section>

      <CoffeeProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
