"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import {
  useCheckoutLeadCapture,
  useConvertLead,
} from "@/hooks/useCheckoutLeads";
import { Coupon, useIncrementCouponUsage } from "@/hooks/useCoupons";
import { useCreateOrder } from "@/hooks/useOrders";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { useShippingMethods } from "@/hooks/useShippingMethods";
import { trackInitiateCheckout } from "@/lib/facebook-pixel";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  Coffee,
  CreditCard,
  Home,
  Lock,
  MapPin,
  Minus,
  Phone,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CouponInput } from "./CouponInput";

const TIME_SLOTS = [
  "10:00 AM",
  "12:30 PM",
  "03:00 PM",
  "05:30 PM",
  "07:30 PM",
  "09:00 PM",
];

const GUEST_OPTIONS = [
  { value: "1 Guest", translationKey: "checkout.oneGuest" },
  { value: "2 Guests", translationKey: "checkout.twoGuests" },
  { value: "3–4 Guests", translationKey: "checkout.threeToFourGuests" },
  { value: "5–6 Guests", translationKey: "checkout.fiveToSixGuests" },
  { value: "7+ Guests", translationKey: "checkout.sevenPlusGuests" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const { formatCurrency, settings, t } = useSiteSettings();
  const createOrder = useCreateOrder();
  const incrementCouponUsage = useIncrementCouponUsage();
  const { data: shippingMethods = [], isLoading: isLoadingMethods } =
    useShippingMethods(true);
  const { data: paymentMethods = [], isLoading: isLoadingPayments } =
    usePaymentMethods(true);
  const { debouncedSave, saveImmediately, clearLeadStorage } =
    useCheckoutLeadCapture();
  const convertLead = useConvertLead();

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [transactionId, setTransactionId] = useState("");

  const [bookingDate, setBookingDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [bookingTime, setBookingTime] = useState("05:30 PM");
  const [guestCount, setGuestCount] = useState("2 Guests");
  const [specialNote, setSpecialNote] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    shippingMethodId: "",
    paymentMethodId: "",
  });

  useEffect(() => {
    if (shippingMethods.length > 0 && !formData.shippingMethodId) {
      setFormData((prev) => ({
        ...prev,
        shippingMethodId: shippingMethods[0].id,
      }));
    }
  }, [shippingMethods]);

  useEffect(() => {
    if (paymentMethods.length > 0 && !formData.paymentMethodId) {
      setFormData((prev) => ({
        ...prev,
        paymentMethodId: paymentMethods[0].id,
      }));
    }
  }, [paymentMethods]);

  const selectedShipping = shippingMethods.find(
    (m) => m.id === formData.shippingMethodId
  );
  const shippingCost = selectedShipping?.base_rate || 0;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const selectedPayment = paymentMethods.find(
    (m) => m.id === formData.paymentMethodId
  );

  const hasPartial = selectedPayment?.allow_partial_delivery_payment || false;
  let advanceAmount = 0;
  let dueOnDelivery = total;

  if (hasPartial && selectedPayment) {
    if (selectedPayment.partial_type === "delivery_charge") {
      advanceAmount = shippingCost;
    } else if (selectedPayment.partial_type === "fixed_amount") {
      advanceAmount = Math.min(
        selectedPayment.fixed_partial_amount || 0,
        total
      );
    }
    dueOnDelivery = total - advanceAmount;
  }

  const requiresTrxId = selectedPayment?.require_transaction_id || false;

  const bookingSummary = [
    `${t("checkout.dateLabel")}: ${bookingDate}`,
    `${t("checkout.timeLabel")}: ${bookingTime}`,
    `${t("checkout.guestsLabel")}: ${t(
      GUEST_OPTIONS.find((option) => option.value === guestCount)?.translationKey ||
        "checkout.twoGuests",
    )}`,
    specialNote.trim()
      ? `${t("checkout.noteLabel")}: ${specialNote.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const buildLeadData = useCallback(
    () => ({
      customer_name: formData.fullName,
      phone: formData.phone,
      email: "",
      address: formData.address || t("checkout.dineInReservation"),
      city: "",
      country: settings.default_country_name,
      notes: bookingSummary,
      items: items.map((item) => ({
        product_id: item.productId || item.id,
        product_name: item.name,
        unit_price: item.salePrice ?? item.price,
        quantity: item.quantity,
        line_total: (item.salePrice ?? item.price) * item.quantity,
      })),
      subtotal,
      shipping_fee: shippingCost,
      total,
      currency_code: settings.currency_code,
    }),
    [
      formData,
      bookingSummary,
      items,
      subtotal,
      shippingCost,
      total,
      settings.currency_code,
      settings.default_country_name,
      t,
    ]
  );

  useEffect(() => {
    if (formData.phone && items.length > 0) {
      debouncedSave(buildLeadData());
    }
  }, [formData, bookingDate, bookingTime, guestCount, items.length, buildLeadData, debouncedSave]);

  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout({
        value: total,
        currency: settings.currency_code,
        numItems: items.reduce((acc, i) => acc + i.quantity, 0),
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.phone.trim()) {
      toast.error(t("checkout.invalidNamePhone"));
      return;
    }

    if (items.length === 0) {
      toast.error(t("checkout.emptyCoffeeOrder"));
      return;
    }

    if (requiresTrxId && !transactionId.trim()) {
      toast.error(t("checkout.transactionIdRequired"));
      return;
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
    const partialSnapshot =
      hasPartial && selectedPayment
        ? {
            partial_type: selectedPayment.partial_type,
            fixed_partial_amount: selectedPayment.fixed_partial_amount,
            advance_amount: advanceAmount,
            due_on_delivery: dueOnDelivery,
          }
        : null;

    try {
      await saveImmediately();
      const orderResult = await createOrder.mutateAsync({
        order: {
          order_number: orderNumber,
          user_id: user?.id || null,
          customer_name: formData.fullName.trim(),
          customer_phone: formData.phone.trim(),
          customer_email: null,
          shipping_address:
            formData.address.trim() || t("checkout.dineInReservation"),
          shipping_city: "-",
          shipping_method: selectedShipping?.name || t("checkout.tableBookingOrder"),
          shipping_cost: shippingCost,
          payment_method: selectedPayment?.code || "cod",
          subtotal,
          total,
          status: "pending",
          notes: bookingSummary,
          payment_method_id: selectedPayment?.id || null,
          payment_method_name: selectedPayment?.name || t("checkout.paymentMethod"),
          payment_status: hasPartial ? "partial_paid" : "unpaid",
          paid_amount: advanceAmount,
          due_amount: dueOnDelivery,
          transaction_id: transactionId.trim() || null,
          partial_rule_snapshot: partialSnapshot,
        },
        items: items.map((item) => {
          const productId =
            item.productId ||
            (item.id.includes("-") && item.variantId
              ? item.id.replace(`-${item.variantId}`, "")
              : item.id);
          return {
            product_id: productId,
            product_name: item.name,
            product_image: item.image,
            quantity: item.quantity,
            price: item.salePrice ?? item.price,
            variant_id: item.variantId || null,
            variant_info: item.variantInfo
              ? JSON.parse(JSON.stringify(item.variantInfo))
              : null,
          };
        }),
      });

      if (orderResult?.id) {
        convertLead.mutate(orderResult.id);
      }
      clearLeadStorage();

      if (appliedCoupon) {
        incrementCouponUsage.mutate(appliedCoupon.id);
      }

      clearCart();
      router.push(`/order-success?orderId=${orderNumber}`);
    } catch {
      // Handled by mutation toast
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] bg-brand-cream pt-28 pb-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-brand-forest/10 p-8 sm:p-10 text-center shadow-[0_14px_40px_rgba(16,44,36,0.06)]">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-brand-cream text-brand-forest flex items-center justify-center">
            <Coffee className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-brand-forest mb-2">
            {t("checkout.noCoffeeSelected")}
          </h1>
          <p className="text-sm text-brand-muted/80 mb-7 leading-relaxed">
            {t("checkout.browseCoffeeDescription")}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-8 py-3.5 text-sm font-semibold transition-all duration-300 shadow-md"
          >
            <span>{t("checkout.exploreMenu")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream text-brand-forest pb-24">
      {/* Cream Header Banner */}
      <section className="w-full bg-brand-cream border-b border-brand-forest/10 pt-28 pb-10 md:pt-32 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-brand-muted/75 mb-3">
            <Link
              href="/"
              className="hover:text-brand-forest flex items-center gap-1 transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{t("nav.home")}</span>
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/shop" className="hover:text-brand-forest transition-colors">
              {t("coffee.menu.title")}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-brand-forest font-semibold">
              {t("checkout.tableBookingOrder")}
            </span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-bold text-brand-forest tracking-tight">
            {t("checkout.reserveAndOrder")}
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted/80 mt-1.5">
            {t("checkout.checkoutDescription")}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Booking & Guest Details */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Table Booking Time & Guests */}
              <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_8px_28px_rgba(16,44,36,0.04)] space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-brand-forest">
                      {t("checkout.arrivalTimeGuests")}
                    </h2>
                    <p className="text-xs text-brand-muted/75">
                      {t("checkout.arrivalInstruction")}
                    </p>
                  </div>
                </div>

                {/* Date & Custom Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-1.5">
                      <Calendar className="h-3.5 w-3.5 text-brand-gold-dark" />
                      <span>{t("checkout.bookingDate")}</span>
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-2.5 text-sm text-brand-forest focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand-gold-dark" />
                      <span>{t("checkout.preferredTime")}</span>
                    </label>
                    <input
                      type="text"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      placeholder={t("checkout.exampleTime")}
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-2.5 text-sm text-brand-forest focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>
                </div>

                {/* Quick Time Slots */}
                <div>
                  <span className="block text-xs font-semibold text-brand-muted/80 mb-2">
                    {t("checkout.quickTimeSlots")}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const active = bookingTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBookingTime(slot)}
                          className={`rounded-full px-4 py-1.5 text-xs border transition-all cursor-pointer ${
                            active
                              ? "bg-brand-gold text-brand-forest border-brand-forest/60 font-semibold shadow-xs"
                              : "bg-brand-cream/60 text-brand-muted border-brand-forest/15 hover:bg-brand-cream"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Number of Guests */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-2">
                    <Users className="h-3.5 w-3.5 text-brand-gold-dark" />
                    <span>{t("checkout.numberOfGuests")}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GUEST_OPTIONS.map((option) => {
                      const active = guestCount === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setGuestCount(option.value)}
                          className={`rounded-full px-4 py-2 text-xs border transition-all cursor-pointer ${
                            active
                              ? "bg-brand-forest text-brand-gold border-brand-forest font-semibold shadow-xs"
                              : "bg-white text-brand-forest/80 border-brand-forest/15 hover:border-brand-forest/40"
                          }`}
                        >
                          {t(option.translationKey)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 2: Guest Contact & Table / Delivery Preference */}
              <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_8px_28px_rgba(16,44,36,0.04)] space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-brand-forest">
                      {t("checkout.yourDetails")}
                    </h2>
                    <p className="text-xs text-brand-muted/75">
                      {t("checkout.detailsInstruction")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-forest mb-1.5">
                      {t("checkout.fullName")} <span className="text-brand-gold-dark">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      placeholder={t("checkout.fullName")}
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-1.5">
                      <Phone className="h-3.5 w-3.5 text-brand-gold-dark" />
                      <span>
                        {t("checkout.phone")} <span className="text-brand-gold-dark">*</span>
                      </span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+966 5X XXX XXXX"
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-1.5">
                    <MapPin className="h-3.5 w-3.5 text-brand-gold-dark" />
                    <span>{t("checkout.tableDeliveryPreference")}</span>
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder={t("checkout.tableDeliveryPlaceholder")}
                    className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("checkout.specialRequest")}
                  </label>
                  <textarea
                    rows={2}
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    placeholder={t("checkout.specialRequestPlaceholder")}
                    className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-2.5 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50 resize-none"
                  />
                </div>
              </div>

              {/* Step 3: Payment & Service Method */}
              {!isLoadingPayments && paymentMethods.length > 0 && (
                <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_8px_28px_rgba(16,44,36,0.04)] space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-brand-forest">
                        Payment Method
                      </h2>
                      <p className="text-xs text-brand-muted/75">
                        {t("checkout.paymentInstruction")}
                      </p>
                    </div>
                  </div>

                  {!isLoadingMethods && shippingMethods.length > 0 && (
                    <div className="flex flex-wrap gap-2 pb-2">
                      {shippingMethods.map((method) => {
                        const active = formData.shippingMethodId === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                shippingMethodId: method.id,
                              })
                            }
                            className={`rounded-full px-4 py-2 text-xs border transition-all cursor-pointer ${
                              active
                                ? "bg-brand-gold text-brand-forest border-brand-forest/60 font-semibold"
                                : "bg-brand-cream text-brand-muted border-brand-forest/15 hover:bg-brand-cream"
                            }`}
                          >
                            {method.name}
                            {method.base_rate > 0
                              ? ` (+${formatCurrency(method.base_rate)})`
                              : ` (${t("checkout.free")})`}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {paymentMethods.map((method) => {
                      const active = formData.paymentMethodId === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              paymentMethodId: method.id,
                            })
                          }
                          className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                            active
                              ? "border-brand-forest bg-brand-cream shadow-xs"
                              : "border-brand-forest/15 bg-brand-cream hover:border-brand-forest/40"
                          }`}
                        >
                          <p className="text-sm font-bold text-brand-forest">
                            {method.name}
                          </p>
                          {method.instructions && (
                            <p className="text-xs text-brand-muted/80 mt-1 line-clamp-2">
                              {method.instructions}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {requiresTrxId && (
                    <div>
                      <label className="block text-xs font-bold text-brand-forest mb-1.5">
                        {t("checkout.transactionId")} <span className="text-brand-gold-dark">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder={t("checkout.transactionIdPlaceholder")}
                        className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest focus:outline-none focus:border-brand-forest/50"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Coffee Order Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-7 shadow-[0_12px_36px_rgba(16,44,36,0.06)] space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-brand-forest/10">
                  <h2 className="text-xl font-bold text-brand-forest">
                    {t("checkout.yourCoffeeOrder")}
                  </h2>
                  <Link
                    href="/shop"
                    className="text-xs font-semibold text-brand-gold-dark hover:underline"
                  >
                    {t("checkout.addMoreCoffee")}
                  </Link>
                </div>

                {/* Coffee Items with Quantity Controls */}
                <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
                  {items.map((item) => {
                    const unitPrice = item.salePrice ?? item.price;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3.5 pb-3.5 border-b border-brand-forest/8 last:border-0 last:pb-0"
                      >
                        <img
                          src={item.image || "/placeholder.png"}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover bg-brand-cream-soft shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-brand-forest truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-brand-gold-dark font-semibold mt-0.5">
                            {formatCurrency(unitPrice)} {t("checkout.each")}
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <div className="inline-flex items-center rounded-full border border-brand-forest/15 bg-brand-cream">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                aria-label={t("checkout.decreaseCoffeeQuantity")}
                                className="w-6 h-6 flex items-center justify-center text-brand-forest hover:bg-brand-cream rounded-full cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-brand-forest">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label={t("checkout.increaseCoffeeQuantity")}
                                className="w-6 h-6 flex items-center justify-center text-brand-forest hover:bg-brand-cream rounded-full cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={t("cart.removeItem")}
                              className="text-brand-muted/50 hover:text-destructive transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold text-brand-forest">
                            {formatCurrency(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Booking Summary Pill */}
                <div className="rounded-2xl bg-brand-cream border border-brand-forest/10 p-3.5 text-xs text-brand-forest space-y-1">
                  <p className="font-bold text-brand-gold-dark uppercase tracking-wider text-[10px]">
                    {t("checkout.tableBookingSummary")}
                  </p>
                  <p className="font-medium">
                    {bookingDate} &bull; {bookingTime} &bull;{" "}
                    {t(
                      GUEST_OPTIONS.find((option) => option.value === guestCount)
                        ?.translationKey || "checkout.twoGuests",
                    )}
                  </p>
                </div>

                {/* Coupon */}
                <CouponInput
                  subtotal={subtotal}
                  appliedCoupon={appliedCoupon}
                  discountAmount={discountAmount}
                  onApply={(coupon, discount) => {
                    setAppliedCoupon(coupon);
                    setDiscountAmount(discount);
                  }}
                  onRemove={() => {
                    setAppliedCoupon(null);
                    setDiscountAmount(0);
                  }}
                />

                {/* Totals */}
                <div className="space-y-2 pt-3 border-t border-brand-forest/10 text-sm">
                  <div className="flex justify-between text-brand-muted">
                    <span>{t("cart.subtotal")}</span>
                    <span className="font-semibold text-brand-forest">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>{t("checkout.couponDiscount")}</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-brand-muted">
                    <span>{t("checkout.serviceDelivery")}</span>
                    <span className="font-semibold text-brand-forest">
                      {shippingCost > 0 ? formatCurrency(shippingCost) : t("checkout.free")}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-brand-forest pt-2 border-t border-brand-forest/10">
                    <span>{t("cart.total")}</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={createOrder.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-6 py-4 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <span>
                    {createOrder.isPending
                      ? t("checkout.confirmingOrder")
                      : t("checkout.confirmBookingAndOrder")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-brand-muted/70">
                  <Lock className="h-3 w-3" />
                  <span>{t("checkout.secureConfirmation")}</span>
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
