"use client";

import Link from "next/link";
import { useState } from "react";

interface FeatureTab {
  id: string;
  label: string;
  heading: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
}

const FEATURE_TABS: FeatureTab[] = [
  {
    id: "fresh-coffee",
    label: "Fresh Coffee",
    heading: "Artisanal Roasts, Brewed to Perfection",
    description:
      "Every bean is ethically sourced and small-batch roasted to unlock rich, balanced flavors. From velvety lattes to crisp pour-overs, taste the craft in every sip.",
    ctaText: "Explore Our Cafe",
    ctaHref: "/shop",
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Barista pouring fresh latte art into a ceramic cup",
  },
  {
    id: "guest-experience",
    label: "Guest Experience",
    heading: "Create Moments Worth Coming Back For",
    description:
      "Experience exceptional coffee, warm hospitality and a welcoming atmosphere. Every cup is crafted with passion to make your visit memorable.",
    ctaText: "Explore Our Cafe",
    ctaHref: "/shop",
    image:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Friendly barista serving coffee to a smiling guest at the counter",
  },
  {
    id: "our-community",
    label: "Our Community",
    heading: "A Warm Gathering Place for Everyone",
    description:
      "More than just a coffee shop—we are a neighborhood hub where friends connect, ideas spark, and local culture thrives over freshly brewed favorites.",
    ctaText: "Explore Our Cafe",
    ctaHref: "/shop",
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Cozy coffee shop table with freshly brewed cups and warm ambiance",
  },
];

export function CoffeeFeatureSection() {
  const [activeTabId, setActiveTabId] = useState<string>("guest-experience");
  const activeTab =
    FEATURE_TABS.find((tab) => tab.id === activeTabId) || FEATURE_TABS[1];

  return (
    <section className="w-full bg-[#fdfcfb] py-16 md:py-24 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Tabs, Heading, Description, CTA */}
          <div className="lg:col-span-5 flex flex-col items-start">
            {/* Pill Tabs */}
            <div
              className="flex flex-wrap items-center gap-2.5 mb-7 md:mb-8"
              role="tablist"
              aria-label="Coffee Shop Features"
            >
              {FEATURE_TABS.map((tab) => {
                const isActive = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`rounded-full px-4 py-2 text-xs sm:text-sm border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-[#f5d042] text-[#2c1810] border-[#2c1810]/70 font-semibold shadow-sm"
                        : "bg-white text-[#2c1810]/80 border-[#2c1810]/15 hover:border-[#2c1810]/40 hover:bg-[#faf8f5] font-medium"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#2c1810] leading-[1.15] tracking-tight mb-4 md:mb-5 transition-opacity duration-300">
              {activeTab.heading}
            </h2>

            {/* Description */}
            <p className="text-[#5c473e] text-sm sm:text-base leading-relaxed mb-7 md:mb-8 max-w-md transition-opacity duration-300">
              {activeTab.description}
            </p>

            {/* CTA Button */}
            <Link
              href={activeTab.ctaHref}
              className="inline-flex items-center justify-center rounded-full bg-[#2c1810] hover:bg-[#3d2318] text-[#f5d042] px-7 py-3.5 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
            >
              {activeTab.ctaText}
            </Link>
          </div>

          {/* Center Column: 4:3 Coffee Shop Image */}
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(44,24,16,0.12)] bg-[#f4f1ea]">
              <img
                key={activeTab.id}
                src={activeTab.image}
                alt={activeTab.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-opacity duration-500"
              />
            </div>
          </div>

          {/* Right Column: Floating Customer Testimonial Card */}
          <div className="lg:col-span-3 lg:-mt-10">
            <div className="bg-[#f6f5f3] rounded-2xl p-6 sm:p-7 border border-black/5 shadow-[0_12px_35px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-7">
              <p className="text-[#2c1810] text-sm sm:text-[15px] leading-relaxed font-medium">
                &ldquo;Wonderful coffee, friendly staff and a cozy atmosphere.
                This is my favorite place to relax and enjoy a perfect cup of
                coffee.&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                  alt="Sarah Johnson"
                  loading="lazy"
                  className="w-10 h-10 rounded-full object-cover shrink-0 border border-black/10"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2c1810] truncate">
                    Sarah Johnson
                  </p>
                  <p className="text-xs text-[#5c473e]/80 truncate">
                    Happy Customer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
