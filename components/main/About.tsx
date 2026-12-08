"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import {
  ArrowRight,
  ChevronRight,
  Coffee,
  Flame,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const VALUE_ICONS = [Coffee, Flame, HeartHandshake, Sparkles];

const DEFAULT_VALUES = [
  {
    title: "pages.about.value1Title",
    text: "pages.about.value1Text",
  },
  {
    title: "pages.about.value2Title",
    text: "pages.about.value2Text",
  },
  {
    title: "pages.about.value3Title",
    text: "pages.about.value3Text",
  },
  {
    title: "pages.about.value4Title",
    text: "pages.about.value4Text",
  },
];

const DEFAULT_STATS = [
  { value: "15+", label: "pages.about.stat1" },
  { value: "100%", label: "pages.about.stat2" },
  { value: "4.9", label: "pages.about.stat3" },
  { value: "7 Days", label: "pages.about.stat4" },
];

const ROASTING_PILLARS = [
  {
    step: "01",
    title: "pages.about.roast1Title",
    text: "pages.about.roast1Text",
  },
  {
    step: "02",
    title: "pages.about.roast2Title",
    text: "pages.about.roast2Text",
  },
  {
    step: "03",
    title: "pages.about.roast3Title",
    text: "pages.about.roast3Text",
  },
];

export default function AboutPage() {
  const { data: s, isLoading } = useStoreSettings();
  const { t } = useSiteSettings();

  const heroTitle = s?.about_hero_title || t("pages.about.defaultHeroTitle");
  const heroImage =
    s?.about_hero_image ||
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80";
  const storyTitle = s?.about_story_title || t("pages.about.defaultStoryTitle");
  const storyImage =
    s?.about_story_image ||
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80";

  const storyP1 =
    s?.about_story_p1 ||
    t("pages.about.storyParagraph1");
  const storyP2 =
    s?.about_story_p2 ||
    t("pages.about.storyParagraph2");

  const customValues = [1, 2, 3, 4].map((i) => ({
    title: (s as Record<string, string> | undefined)?.[`about_value_${i}_title`] || "",
    text: (s as Record<string, string> | undefined)?.[`about_value_${i}_text`] || "",
  }));
  const hasCustomValues = customValues.some((v) => v.title || v.text);
  const values = (hasCustomValues ? customValues : DEFAULT_VALUES).map((v, i) => ({
    ...v,
    title: hasCustomValues ? v.title : t(v.title),
    text: hasCustomValues ? v.text : t(v.text),
    Icon: VALUE_ICONS[i],
  }));

  const customStats = [1, 2, 3, 4].map((i) => ({
    value: (s as Record<string, string> | undefined)?.[`about_stat_${i}_value`] || "",
    label: (s as Record<string, string> | undefined)?.[`about_stat_${i}_label`] || "",
  }));
  const hasCustomStats = customStats.some((st) => st.value || st.label);
  const stats = hasCustomStats
    ? customStats
    : DEFAULT_STATS.map((stat) => ({ ...stat, label: t(stat.label) }));

  if (isLoading) {
    return (
      <div className="min-h-[70vh] pt-28 flex flex-col items-center justify-center bg-brand-cream">
        <div className="w-11 h-11 border-4 border-brand-forest border-t-brand-gold rounded-full animate-spin" />
        <p className="mt-4 text-sm text-brand-muted font-medium">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="bg-brand-cream text-brand-forest overflow-x-hidden">
      {/* Hero Banner with clearance for fixed pill header */}
      <section className="relative min-h-[360px] md:min-h-[440px] pt-28 pb-16 flex items-center justify-center overflow-hidden bg-brand-forest-deep">
        <img
          src={heroImage}
          alt={heroTitle}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/75" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center">
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/85 bg-black/45 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 mb-5"
          >
            <Link href="/" className="hover:text-brand-gold transition-colors">
              {t("nav.home")}
            </Link>
            <ChevronRight className="h-3 w-3 opacity-70" />
            <span className="text-brand-gold">{t("footer.aboutUs")}</span>
          </nav>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight drop-shadow-sm">
            {heroTitle}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            {t("pages.about.heroSubtitle")}
          </p>

          <div className="w-16 h-1 bg-brand-gold rounded-full mt-6" />
        </div>
      </section>

      {/* Our Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Coffee Craft Image */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] lg:aspect-[4/4.3] rounded-3xl overflow-hidden bg-brand-cream-soft shadow-[0_24px_60px_rgba(16,44,36,0.14)] border border-brand-forest/10 group">
              <img
                src={storyImage}
                alt={storyTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/90 backdrop-blur-md border border-brand-forest/10 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-md">
                <div className="h-9 w-9 rounded-full bg-brand-forest text-brand-gold flex items-center justify-center shrink-0">
                  <Coffee className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-brand-gold-dark">
                    {t("pages.about.specialtyRoastery")}
                  </p>
                  <p className="text-xs font-bold text-brand-forest">
                    {t("pages.about.freshArabica")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Story Content */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block rounded-full bg-brand-cream border border-brand-forest/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold-dark">
              {t("pages.about.whoWeAre")}
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-brand-forest leading-[1.15] tracking-tight">
              {storyTitle}
            </h2>

            <div className="space-y-4 text-brand-muted text-sm sm:text-base leading-relaxed">
              <p>{storyP1}</p>
              <p className="border-l-2 border-brand-gold pl-4 italic text-brand-forest/85">
                {storyP2}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-7 py-3.5 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
              >
                <span>{t("pages.about.exploreMenu")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-brand-cream hover:bg-brand-gold text-brand-forest border border-brand-forest/15 px-7 py-3.5 text-sm font-semibold transition-all duration-300"
              >
                <span>{t("pages.about.bookTable")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Roasting Philosophy Strip */}
      <section className="w-full bg-brand-cream border-y border-brand-forest/10 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block rounded-full bg-white border border-brand-forest/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold-dark mb-3">
              {t("pages.about.ourCraft")}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-forest tracking-tight">
              {t("pages.about.harvestToCup")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROASTING_PILLARS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-7 border border-brand-forest/8 shadow-[0_8px_24px_rgba(16,44,36,0.04)] flex flex-col gap-3"
              >
                <span className="text-3xl font-bold text-brand-gold drop-shadow-[0_1px_0_rgba(16,44,36,0.25)]">
                  {item.step}
                </span>
                <h3 className="text-xl font-bold text-brand-forest">{t(item.title)}</h3>
                <p className="text-sm text-brand-muted/85 leading-relaxed">
                  {t(item.text)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-16">
        <div className="space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block rounded-full bg-brand-cream border border-brand-forest/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold-dark">
              {t("pages.about.ourPillars")}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-forest tracking-tight">
              {t("pages.about.whatDefinesUs")}
            </h2>
            <p className="text-sm text-brand-muted/80">
              {t("pages.about.pillarsDescription")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, idx) => {
              if (!v.title && !v.text) return null;
              return (
                <div
                  key={idx}
                  className="group bg-white rounded-2xl p-6 border border-brand-forest/10 shadow-[0_6px_20px_rgba(16,44,36,0.04)] hover:shadow-[0_14px_32px_rgba(16,44,36,0.1)] hover:-translate-y-1 transition-all duration-300 text-center"
                >
                  <div className="w-13 h-13 rounded-2xl bg-brand-cream border border-brand-forest/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-brand-forest transition-colors duration-300">
                    <v.Icon className="h-5 w-5 text-brand-forest group-hover:text-brand-gold transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-bold text-brand-forest mb-2">
                    {v.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted/80 leading-relaxed">
                    {v.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Espresso Stats Banner */}
        <div className="relative overflow-hidden bg-brand-forest text-white rounded-3xl p-8 md:p-14 shadow-xl">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-brand-gold/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-brand-gold/10 blur-3xl pointer-events-none" />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center relative z-10">
            {stats.map((st, idx) => {
              if (!st.value && !st.label) return null;
              return (
                <div key={idx} className="space-y-1.5">
                  <p className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-gold tracking-tight">
                    {st.value}
                  </p>
                  <p className="text-xs sm:text-sm uppercase tracking-wider text-white/80 font-medium">
                    {st.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
