"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const translations = {
  en: {
    home: "nav.home",
    menu: "nav.menu",
    story: "nav.about",
    reservation: "nav.reservation",
    contact: "nav.contact",
  },
  ar: {
    home: "nav.home",
    menu: "nav.menu",
    story: "nav.about",
    reservation: "nav.reservation",
    contact: "nav.contact",
  },
};

type Lang = "en" | "ar";

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  dir: "ltr" | "rtl";
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  dir: "ltr",
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeLanguage, setUserLanguagePreference, t: translate } =
    useSiteSettings();
  const isAdminRoute =
    pathname?.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register";
  const lang: Lang = isAdminRoute
    ? "en"
    : activeLanguage === "ar"
      ? "ar"
      : "en";
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [dir, lang]);

  const setLang = (language: Lang) => setUserLanguagePreference(language);
  const t = (key: string) => {
    const translationKey =
      translations[lang][key as keyof (typeof translations)["en"]];
    return translationKey ? translate(translationKey) : key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, dir, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
