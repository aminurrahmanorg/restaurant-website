"use client";

import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

export interface GalleryImageItem {
  id: string;
  image: string;
  alt?: string;
  is_active: boolean;
  sort_order: number;
}

export function BookingGallerySection() {
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [] } = useTemplateSections(activeTemplate?.id);
  const [activeIndex, setActiveIndex] = useState(0);

  const galleryImages = useMemo(() => {
    const targetSection =
      sections.find((s) => Array.isArray(s.settings_json?.booking_gallery)) ||
      sections.find((s) => s.section_type === "featured_products") ||
      sections.find((s) => s.section_type === "hero_slider");

    const raw = targetSection?.settings_json?.booking_gallery;
    if (!Array.isArray(raw)) return [];

    const seenUrls = new Set<string>();
    return (raw as GalleryImageItem[])
      .filter((item) => {
        if (!item || !item.image || item.is_active === false) return false;
        const normalizedUrl = item.image.trim();
        if (!normalizedUrl || seenUrls.has(normalizedUrl)) return false;
        seenUrls.add(normalizedUrl);
        return true;
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [sections]);

  const total = galleryImages.length;

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-slide 1 by 1
  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(nextSlide, 3500);
    return () => clearInterval(timer);
  }, [nextSlide, total]);

  const safeIndex = total > 0 ? activeIndex % total : 0;

  return (
    <section className="w-full bg-white py-16 md:py-24 overflow-x-hidden mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading, Description, and Booking CTA */}
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2c1810] leading-[1.15] tracking-tight mb-5">
            Feeling Hungry?
            <br />
            Coffee With Us?
          </h2>

          <p className="text-[#5c473e]/85 text-sm sm:text-base leading-relaxed mb-8">
            Visit our coffee shop and enjoy freshly brewed coffee, welcoming atmosphere. We can&apos;t wait to serve
            you!
          </p>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-[#2c1810] hover:bg-[#3d2318] text-[#f5d042] px-8 py-4 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
          >
            Book Your Table Today
          </Link>
        </div>

        {/* 3D Coverflow Auto-Sliding Gallery */}
        {total > 0 && (
          <div className="relative w-full h-[330px] sm:h-[400px] md:h-[460px] flex items-center justify-center">
            {/* Left Arrow */}
            {total > 1 && (
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous gallery image"
                className="absolute left-2 sm:left-4 z-40 w-10 h-10 rounded-full bg-[#2c1810]/80 hover:bg-[#2c1810] text-white flex items-center justify-center shadow-lg transition-all duration-300 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* 3D Cards Stage */}
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ perspective: "1200px" }}
            >
              {galleryImages.map((item, idx) => {
                // Shortest circular offset
                let offset = idx - safeIndex;
                if (total > 2) {
                  if (offset > total / 2) offset -= total;
                  if (offset < -total / 2) offset += total;
                }

                const absOffset = Math.abs(offset);
                const isVisible = absOffset <= 2;

                let translateX = offset * 170;
                let scale = 1;
                let rotateY = 0;
                let zIndex = 30;
                let opacity = 1;

                if (absOffset === 1) {
                  translateX = offset * 240;
                  scale = 0.85;
                  rotateY = offset * -14;
                  zIndex = 20;
                  opacity = 0.85;
                } else if (absOffset === 2) {
                  translateX = offset * 215;
                  scale = 0.72;
                  rotateY = offset * -22;
                  zIndex = 10;
                  opacity = 0.55;
                } else if (absOffset > 2) {
                  scale = 0.6;
                  zIndex = 0;
                  opacity = 0;
                }

                return (
                  <div
                    key={item.id || idx}
                    onClick={() => setActiveIndex(idx)}
                    style={{
                      transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                      zIndex,
                      opacity: isVisible ? opacity : 0,
                    }}
                    className={`absolute w-[220px] sm:w-[270px] md:w-[310px] lg:w-[340px] h-[310px] sm:h-[380px] md:h-[440px] rounded-2xl overflow-hidden bg-[#f4f1ea] border border-black/10 shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition-all duration-700 ease-out cursor-pointer ${isVisible ? "pointer-events-auto" : "pointer-events-none"
                      }`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt || `Coffee shop gallery ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                );
              })}
            </div>

            {/* Right Arrow */}
            {total > 1 && (
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next gallery image"
                className="absolute right-2 sm:right-4 z-40 w-10 h-10 rounded-full bg-[#2c1810]/80 hover:bg-[#2c1810] text-white flex items-center justify-center shadow-lg transition-all duration-300 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
