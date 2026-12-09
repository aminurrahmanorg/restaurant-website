"use client";
import { createClient } from "@/utils/supabase/client";

import { Product, useCategories } from "@/hooks/useShopData";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CoffeeProductModal, ModalProduct } from "./products/CoffeeProductModal";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { ShopStoryBanner } from "./home/ShopStoryBanner";

interface MenuProductsResponse {
  products: (Product & { category: Product["category"] | null })[];
  totalCount: number;
  hasMore: boolean;
}

export default function CoffeeMenuPage() {
  const { lang } = useLanguage();
  const { t, formatCurrency } = useSiteSettings();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ModalProduct | null>(
    null,
  );
  const [translatedNames, setTranslatedNames] = useState<
    Record<string, string>
  >({});
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedSearchQuery(searchQuery.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [searchQuery]);

  const menuProductsQuery = useInfiniteQuery({
    queryKey: [
      "menu_products",
      selectedCategoryId,
      debouncedSearchQuery,
      sortBy,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        sortBy,
      });
      if (selectedCategoryId !== "all") {
        params.set("categoryId", selectedCategoryId);
      }
      if (debouncedSearchQuery) {
        params.set("search", debouncedSearchQuery);
      }

      const response = await fetch(`/api/menu-products?${params}`, { signal });
      if (!response.ok) {
        throw new Error(`Menu products request failed (${response.status})`);
      }
      return (await response.json()) as MenuProductsResponse;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
  });

  const products = useMemo(
    () => menuProductsQuery.data?.pages.flatMap((page) => page.products) ?? [],
    [menuProductsQuery.data],
  );
  const totalCount = menuProductsQuery.data?.pages[0]?.totalCount ?? 0;

  useEffect(() => {
    if (lang !== "ar") return;
    const missing = products.filter(
      (product) => !product.name_ar && !translatedNames[product.id],
    );
    if (missing.length === 0) return;
    missing.forEach(async (product) => {
      try {
        const res = await fetch(
          `/api/translate-product-name?text=${encodeURIComponent(product.name)}`,
        );
        if (res.status === 502) return;
        if (!res.ok) {
          throw new Error(`Product name translation failed (${res.status})`);
        }

        const data = (await res.json()) as { translated?: string };
        const translated = data.translated?.trim();
        if (translated) {
          setTranslatedNames((prev) => ({
            ...prev,
            [product.id]: translated,
          }));
          const supabase = createClient();
          const { error } = await supabase
            .from("products")
            .update({ name_ar: translated })
            .eq("id", product.id);
          if (error) throw error;
        }
      } catch (error) {
        console.error(
          `Unable to translate product ${product.id} to Arabic.`,
          error,
        );
      }
    });
  }, [lang, products, translatedNames]);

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
              aria-pressed={selectedCategoryId === "all"}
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
                    aria-pressed={isActive}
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
              {menuProductsQuery.isLoading
                ? t("coffee.products.loading")
                : `${totalCount} ${t(totalCount === 1 ? "coffee.products.item" : "coffee.products.items")}`}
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
        {menuProductsQuery.isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div
                key={i}
                className="h-[280px] sm:h-[320px] rounded-2xl bg-black/5 animate-pulse"
              />
            ))}
          </div>
        ) : menuProductsQuery.isError && products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-brand-forest/10">
            <p className="text-brand-muted font-medium">
              {t("coffee.menu.loadError")}
            </p>
            <button
              type="button"
              onClick={() => void menuProductsQuery.refetch()}
              className="mt-4 rounded-full bg-brand-forest px-5 py-2 text-sm font-semibold text-white"
            >
              {t("common.retry")}
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-brand-forest/10">
            <p className="text-brand-muted font-medium">
              {t("coffee.menu.noItems")}
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {products.map((product) => {
              const imageUrl =
                (Array.isArray(product.images) && product.images[0]) ||
                "/placeholder.png";
              const displayPrice =
                product.sale_price && product.sale_price < product.price
                  ? product.sale_price
                  : product.price;
              const productName =
                lang === "ar"
                  ? translatedNames[product.id] ||
                    product.name_ar ||
                    product.name
                  : product.name;

              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="group text-left bg-white rounded-2xl overflow-hidden border border-brand-forest/8 shadow-[0_8px_24px_rgba(16,44,36,0.05)] hover:shadow-[0_16px_36px_rgba(16,44,36,0.12)] transition-all duration-500 flex flex-col h-full cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-cream-soft">
                    <img
                      src={imageUrl}
                      alt={productName}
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
                      <h3
                        title={productName}
                        className={`font-bold text-brand-forest leading-snug group-hover:text-brand-forest-soft transition-colors ${
                          lang === "en"
                            ? "line-clamp-1 text-[13px] sm:text-sm"
                            : "line-clamp-2 text-sm sm:text-base"
                        }`}
                      >
                        {productName}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-brand-forest/8 flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-brand-forest">
                          {formatCurrency(displayPrice)}
                        </span>
                        {product.sale_price &&
                          product.sale_price < product.price && (
                            <span className="text-xs text-brand-muted/50 line-through">
                              {formatCurrency(product.price)}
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

            {menuProductsQuery.isError && (
              <p role="alert" className="mt-5 text-center text-sm text-red-700">
                {t("coffee.menu.loadError")}
              </p>
            )}

            {menuProductsQuery.hasNextPage && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => void menuProductsQuery.fetchNextPage()}
                  disabled={menuProductsQuery.isFetchingNextPage}
                  className="rounded-full bg-brand-forest px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest-soft disabled:cursor-wait disabled:opacity-60"
                >
                  {menuProductsQuery.isFetchingNextPage
                    ? t("common.loading")
                    : menuProductsQuery.isError
                      ? t("common.retry")
                      : t("coffee.menu.loadMore")}
                </button>
              </div>
            )}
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
