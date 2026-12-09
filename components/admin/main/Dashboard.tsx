"use client";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useOrders } from "@/hooks/useOrders";
import { useCategories, useProducts } from "@/hooks/useShopData";
import { useAuth } from "@/hooks/useAuth";
import CustomerDashboard from "./CustomerDashboard";
import { format } from "date-fns";
import {
  Banknote,
  Coffee,
  FolderOpen,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { isAdmin, isStaff } = useAuth();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: orders = [], isLoading } = useOrders();
  const { formatCurrency } = useSiteSettings();

  if (!isAdmin && !isStaff) {
    return <CustomerDashboard />;
  }

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total), 0);

  // Get unique customers by phone
  const uniqueCustomers = new Set(orders.map((o) => o.customer_phone)).size;

  const recentOrders = orders.slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-brand-gold/25 text-brand-forest";
      case "processing":
        return "bg-brand-forest/10 text-brand-forest";
      case "shipped":
        return "bg-brand-cream-soft text-brand-muted";
      case "delivered":
        return "bg-brand-forest text-white";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-brand-cream-soft text-brand-muted";
    }
  };

  return (
    <div className="space-y-7">
      <section className="relative isolate overflow-hidden rounded-3xl bg-brand-forest px-6 py-7 text-white shadow-[0_16px_40px_rgba(16,44,36,0.12)] md:px-8 md:py-8">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full border-[28px] border-white/[0.04]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 right-32 -z-10 h-40 w-40 rounded-full bg-brand-gold/10 blur-2xl"
        />
        <p className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold-light sm:text-xs">
          <Coffee className="h-4 w-4" />
          Store overview
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
          A quick look at your products, orders, and store performance.
        </p>
      </section>

      <section
        aria-label="Store statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 2xl:grid-cols-6"
      >
        <Link
          href="/admin/products"
          className="group rounded-2xl border border-brand-forest/10 bg-white p-4 shadow-[0_4px_18px_rgba(16,44,36,0.04)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
        >
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cream text-brand-forest transition-colors group-hover:bg-brand-gold/30">
            <Package className="h-5 w-5" />
          </span>
          <p className="truncate text-2xl font-semibold tracking-tight text-brand-forest">{products.length}</p>
          <p className="mt-1 text-xs font-medium text-brand-muted">Products</p>
        </Link>
        <Link
          href="/admin/categories"
          className="group rounded-2xl border border-brand-forest/10 bg-white p-4 shadow-[0_4px_18px_rgba(16,44,36,0.04)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
        >
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cream text-brand-forest transition-colors group-hover:bg-brand-gold/30">
            <FolderOpen className="h-5 w-5" />
          </span>
          <p className="truncate text-2xl font-semibold tracking-tight text-brand-forest">{categories.length}</p>
          <p className="mt-1 text-xs font-medium text-brand-muted">Categories</p>
        </Link>
        <Link
          href="/admin/orders"
          className="group rounded-2xl border border-brand-forest/10 bg-white p-4 shadow-[0_4px_18px_rgba(16,44,36,0.04)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
        >
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cream text-brand-forest transition-colors group-hover:bg-brand-gold/30">
            <ShoppingCart className="h-5 w-5" />
          </span>
          <p className="truncate text-2xl font-semibold tracking-tight text-brand-forest">{orders.length}</p>
          <p className="mt-1 text-xs font-medium text-brand-muted">Orders</p>
        </Link>
        <div className="rounded-2xl border border-brand-forest/10 bg-white p-4 shadow-[0_4px_18px_rgba(16,44,36,0.04)]">
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gold/25 text-brand-gold-dark">
            <TrendingUp className="h-5 w-5" />
          </span>
          <p className="truncate text-2xl font-semibold tracking-tight text-brand-forest">{pendingOrders}</p>
          <p className="mt-1 text-xs font-medium text-brand-muted">Pending</p>
        </div>
        <div className="rounded-2xl border border-brand-forest bg-brand-forest p-4 shadow-[0_8px_24px_rgba(16,44,36,0.14)]">
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold-light">
            <Banknote className="h-5 w-5" />
          </span>
          <p className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">{formatCurrency(revenue)}</p>
          <p className="mt-1 text-xs font-medium text-white/65">Revenue</p>
        </div>
        <div className="rounded-2xl border border-brand-forest/10 bg-white p-4 shadow-[0_4px_18px_rgba(16,44,36,0.04)]">
          <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
            <Users className="h-5 w-5" />
          </span>
          <p className="truncate text-2xl font-semibold tracking-tight text-brand-forest">{uniqueCustomers}</p>
          <p className="mt-1 text-xs font-medium text-brand-muted">Customers</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-forest/10 bg-white shadow-[0_8px_28px_rgba(16,44,36,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-forest/10 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-brand-forest">Recent orders</h2>
            <p className="mt-1 text-xs text-brand-muted">The latest activity from your store</p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full border border-brand-forest/15 px-4 py-2 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-forest hover:bg-brand-forest hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
          >
            View all <span aria-hidden="true">→</span>
          </Link>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-forest/15 border-t-brand-gold-dark" />
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <h3 className="font-semibold text-brand-forest">No orders yet</h3>
            <p className="mt-1 text-sm text-brand-muted">
              Orders from your store will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-brand-cream/75">
                <tr>
                  <th className="px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted sm:px-6">
                    Order ID
                  </th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted sm:px-6">
                    Customer
                  </th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted sm:px-6">
                    Amount
                  </th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted sm:px-6">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted sm:px-6">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-forest/[0.07]">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-brand-cream/45"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-brand-forest sm:px-6">
                      {order.order_number}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-brand-muted sm:px-6">
                      {order.customer_name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-brand-forest sm:px-6">
                      {formatCurrency(Number(order.total))}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${getStatusColor(order.status)}`}
                      >
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-brand-muted sm:px-6">
                      {format(new Date(order.created_at), "MMM dd, yyyy")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
