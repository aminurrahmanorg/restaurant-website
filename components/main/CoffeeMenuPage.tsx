"use client";
import { createClient } from "@/utils/supabase/client";

import { useCategories, useProducts } from "@/hooks/useShopData";
import { ArrowUpRight, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoffeeProductModal, ModalProduct } from "./products/CoffeeProductModal";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { ShopStoryBanner } from "./home/ShopStoryBanner";

export default function CoffeeMenuPage() {
  const { lang } = useLanguage();
  const { t } = useSiteSettings();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
const [selectedProduct, setSelectedProduct] = useState<any>(null);
const [translatedNames, setTranslatedNames] = useState<Record<string, string>>({});
  const [cardsVisible, setCardsVisible] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const gridRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (lang !== "ar") return;
    const missing = products.filter((p: any) => !p.name_ar && !translatedNames[p.id]);
    if (missing.length === 0) return;
    missing.forEach(async (p: any) => {
      try {
        const res = await fetch(`/api/translate-product-name?text=${encodeURIComponent(p.name)}`);
        if (res.status === 502) return;
        if (!res.ok) {
          throw new Error(`Product name translation failed (${res.status})`);
        }

        const data = (await res.json()) as { translated?: string };
        const translated = data.translated?.trim();
        if (translated) {
          setTranslatedNames((prev) => ({ ...prev, [p.id]: translated }));
          const supabase = createClient();
          const { error } = await supabase.from("products").update({ name_ar: translated } as any).eq("id", p.id);
          if (error) throw error;
        }
      } catch (error) {
        console.error(`Unable to translate product ${p.id} to Arabic.`, error);
      }
    });
  }, [lang, products, translatedNames]);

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
      list.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
    }

    return list;
  }, [products, selectedCategoryId, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-brand-cream pb-2">
      {/* Compact Coffee Shop Menu Header */}
      <section className="w-full bg-brand-cream border-b border-brand-forest/10 pt-28 pb-10 md:pt-32 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-forest tracking-tight mb-3">
            {t("coffee.menu.title")}
          </h1>
          <p className="text-sm sm:text-base text-brand-muted/85 max-w-xl mx-auto">
            {t("coffee.menu.description")}
          </p>

          {/* Dynamic Category Filter Pills */}
          <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pt-7 pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`shrink-0 rounded-full px-5 py-2 text-xs sm:text-sm border transition-all duration-300 cursor-pointer ${selectedCategoryId === "all"
                ? "bg-brand-gold text-brand-forest border-brand-forest/70 font-semibold shadow-sm"
                : "bg-white/80 text-brand-forest/80 border-brand-forest/15 hover:border-brand-forest/40 hover:bg-white font-medium"
                }`}
            >
              {t("coffee.menu.all")}
            </button>

            {!categoriesLoading &&
              categories.map((category) => {
                const isActive = selectedCategoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={`shrink-0 rounded-full px-5 py-2 text-xs sm:text-sm border transition-all duration-300 cursor-pointer ${isActive
                      ? "bg-brand-gold text-brand-forest border-brand-forest/70 font-semibold shadow-sm"
                      : "bg-white/80 text-brand-forest/80 border-brand-forest/15 hover:border-brand-forest/40 hover:bg-white font-medium"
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
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("coffee.menu.searchPlaceholder")}
              className="w-full rounded-full bg-white border border-brand-forest/15 pl-10 pr-4 py-2.5 text-sm text-brand-forest placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-forest/50"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-brand-muted/75">
              {filteredProducts.length}{" "}
              {t(filteredProducts.length === 1 ? "coffee.products.item" : "coffee.products.items")}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "default" | "price-asc" | "price-desc")}
              className="rounded-full bg-white border border-brand-forest/15 px-4 py-2 text-xs sm:text-sm text-brand-forest focus:outline-none focus:border-brand-forest/50 cursor-pointer"
            >
              <option value="default">{t("coffee.menu.featured")}</option>
              <option value="price-asc">{t("coffee.menu.priceLowToHigh")}</option>
              <option value="price-desc">{t("coffee.menu.priceHighToLow")}</option>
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
          <div className="text-center py-16 bg-white rounded-2xl border border-brand-forest/10">
            <p className="text-brand-muted font-medium">
              {t("coffee.menu.noItems")}
            </p>
          </div>
        ) : (
          <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {filteredProducts.map((product, index) => {
              const imageUrl =
                (Array.isArray(product.images) && product.images[0]) ||
                "/placeholder.png";
              const displayPrice =
                product.sale_price && product.sale_price < product.price
                  ? product.sale_price
                  : product.price;

              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  style={{ transitionDelay: `${Math.min(index, 9) * 50}ms` }}
                  className={`group text-left bg-white rounded-2xl overflow-hidden border border-brand-forest/8 shadow-[0_8px_24px_rgba(16,44,36,0.05)] hover:shadow-[0_16px_36px_rgba(16,44,36,0.12)] transition-all duration-500 flex flex-col h-full cursor-pointer ${cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                    }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-cream-soft">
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
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark mb-1">
                          {product.category.name}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-brand-forest leading-snug line-clamp-2 group-hover:text-brand-forest-soft transition-colors">
{lang === "ar" ? (translatedNames[product.id] || product.name_ar || product.name) : product.name}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-brand-forest/8 flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-brand-forest">
                          ر.س {displayPrice}
                        </span>
                        {product.sale_price &&
                          product.sale_price < product.price && (
                            <span className="text-xs text-brand-muted/50 line-through">
                              ৳{product.price}
                            </span>
                          )}
                      </div>
                      <span className="w-8 h-8 rounded-full bg-brand-cream text-brand-forest flex items-center justify-center group-hover:bg-brand-gold transition-colors duration-300">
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

      <div className="pt-18"><ShopStoryBanner /></div>

      <CoffeeProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
