"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import {
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";
import { toast } from "sonner";

const SUBJECT_SHORTCUTS = [
  { key: "tableReservation" },
  { key: "privateEvent" },
  { key: "wholesaleBeans" },
  { key: "feedback" },
];

export default function ContactPage() {
  const { data: storeSettings } = useStoreSettings();
  const { t } = useSiteSettings();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleShortcutClick = (subjectVal: string) => {
    setFormData((prev) => ({ ...prev, subject: subjectVal }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast.success(t("pages.contact.sentToast"), {
      description: t("pages.contact.sentDescription"),
    });

    setFormData({ name: "", email: "", subject: "", message: "" });
    setIsSubmitting(false);
  };

  const storePhone = storeSettings?.store_phone || "+880 1234 567890";
  const storeEmail = storeSettings?.store_email || "hello@coffeehouse.com";
  const storeAddress = storeSettings?.store_address || "123 Cafe Street, Gulshan-1";
  const storeCity = storeSettings?.store_city || "Dhaka 1212, Bangladesh";
  const whatsappNumber = storeSettings?.whatsapp_number || "";
  const facebookUrl = storeSettings?.facebook_url || "";
  const instagramUrl = storeSettings?.instagram_url || "";
  const youtubeUrl = storeSettings?.youtube_url || "";
  const contactSubtitle =
    storeSettings?.contact_subtitle ||
    t("pages.contact.defaultSubtitle");
  const contactHours =
    storeSettings?.contact_hours || t("pages.contact.dailyHours");
  const contactMapEmbed = storeSettings?.contact_map_embed || "";

  const fullAddress = [storeAddress, storeCity].filter(Boolean).join(", ");
  const mapSrc =
    contactMapEmbed ||
    `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress || "Dhaka")}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const mapExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fullAddress || "Dhaka"
  )}`;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-forest pb-20">
      {/* Top Cream Header (clears fixed pill header) */}
      <section className="w-full bg-brand-cream border-b border-brand-forest/10 pt-28 pb-16 md:pt-32 md:pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-block rounded-full bg-white border border-brand-forest/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold-dark mb-4">
            {t("pages.contact.badge")}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-brand-forest tracking-tight mb-4">
            {t("pages.contact.title")}
          </h1>
          <p className="text-sm sm:text-base text-brand-muted/85 leading-relaxed max-w-xl mx-auto">
            {contactSubtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3 Floating Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 -mt-8 relative z-10">
          <div className="bg-white rounded-2xl border border-brand-forest/10 p-6 shadow-[0_10px_30px_rgba(16,44,36,0.06)] hover:-translate-y-1 transition-transform duration-300">
            <div className="w-11 h-11 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center mb-4">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-forest mb-1">{t("pages.contact.callUs")}</h2>
            <p className="text-xs text-brand-muted/75 mb-3">
              {t("pages.contact.callDescription")}
            </p>
            <a
              href={`tel:${storePhone}`}
              className="text-sm font-bold text-brand-gold-dark hover:underline"
            >
              {storePhone}
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-brand-forest/10 p-6 shadow-[0_10px_30px_rgba(16,44,36,0.06)] hover:-translate-y-1 transition-transform duration-300">
            <div className="w-11 h-11 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center mb-4">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-forest mb-1">{t("pages.contact.emailUs")}</h2>
            <p className="text-xs text-brand-muted/75 mb-3">
              {t("pages.contact.emailDescription")}
            </p>
            <a
              href={`mailto:${storeEmail}`}
              className="text-sm font-bold text-brand-gold-dark hover:underline break-all"
            >
              {storeEmail}
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-brand-forest/10 p-6 shadow-[0_10px_30px_rgba(16,44,36,0.06)] hover:-translate-y-1 transition-transform duration-300">
            <div className="w-11 h-11 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center mb-4">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-forest mb-1">
              {t("pages.contact.openingHours")}
            </h2>
            <p className="text-xs text-brand-muted/75 mb-3">
              {t("pages.contact.hoursDescription")}
            </p>
            <p className="text-sm font-bold text-brand-forest">{contactHours}</p>
          </div>
        </div>

        {/* Main 2-Column Section: Form + Location Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
          {/* Left: Send a Message / Reservation Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_12px_36px_rgba(16,44,36,0.05)]">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-forest">
                {t("pages.contact.sendTitle")}
              </h2>
              <p className="text-xs sm:text-sm text-brand-muted/80 mt-1">
                {t("pages.contact.sendDescription")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("pages.contact.fullName")} <span className="text-brand-gold-dark">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t("pages.contact.yourName")}
                    className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("pages.contact.email")} <span className="text-brand-gold-dark">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-forest mb-1.5">
                  {t("pages.contact.subject")} <span className="text-brand-gold-dark">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder={t("pages.contact.subjectPlaceholder")}
                  className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                />

                {/* Coffee Shop Quick Subject Pills */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {SUBJECT_SHORTCUTS.map((shortcut) => {
                    const translatedValue = t(`pages.contact.${shortcut.key}`);
                    const isSelected = formData.subject === translatedValue;
                    return (
                      <button
                        key={shortcut.key}
                        type="button"
                        onClick={() => handleShortcutClick(translatedValue)}
                        className={`rounded-full px-3.5 py-1 text-xs border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-brand-gold text-brand-forest border-brand-forest/60 font-semibold"
                            : "bg-brand-cream/70 text-brand-muted border-brand-forest/15 hover:bg-brand-cream"
                        }`}
                      >
                        {translatedValue}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-forest mb-1.5">
                  {t("pages.contact.message")} <span className="text-brand-gold-dark">*</span>
                </label>
                <textarea
                  name="message"
                  rows={4}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("pages.contact.messagePlaceholder")}
                  className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-8 py-4 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-95 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t("pages.contact.sending")}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{t("pages.contact.send")}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: Cafe Map & Address Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-brand-forest/10 overflow-hidden shadow-[0_12px_36px_rgba(16,44,36,0.05)] flex flex-col justify-between">
            <div className="relative h-[280px] sm:h-[320px] w-full bg-brand-cream-soft">
              <iframe
                title={t("pages.contact.cafeLocation")}
                src={mapSrc}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-forest">
                    {storeSettings?.store_name || t("pages.contact.cafeName")}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted/85 mt-1 leading-relaxed">
                    {fullAddress}
                  </p>
                  <a
                    href={mapExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-gold-dark hover:underline mt-2"
                  >
                    <span>{t("pages.contact.openMaps")}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-brand-forest/10 flex flex-wrap items-center justify-between gap-3">
                {whatsappNumber ? (
                  <a
                    href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1fb855] text-white px-4 py-2 text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t("pages.contact.whatsapp")}</span>
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-brand-muted/75">
                    {t("pages.contact.followCafe")}
                  </span>
                )}

                <div className="flex items-center gap-2.5">
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaFacebook className="h-4 w-4" />
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaInstagram className="h-4 w-4" />
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaYoutube className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
