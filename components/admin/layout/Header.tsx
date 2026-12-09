"use client";

import { Bell, ChevronDown, Coffee, Search } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

export type UserRole = "admin" | "manager" | "order_handler";
export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  manager: "Manager",
  order_handler: "Order Handler",
};
export function AdminHeader() {
  const { user, userRole } = useAuth();
  return (
    <header
      className="
      hidden
      lg:flex
      sticky
      top-0
      z-40
      h-16
      border-b border-brand-forest/10
      bg-white/90
      items-center
      justify-between
      px-6
      backdrop-blur-md
    "
    >
      <div className="relative w-full max-w-md">
        <Search
          className="
          absolute
          left-3
          top-1/2
          -translate-y-1/2
          h-4
          w-4
            text-brand-muted/70
        "
        />

          <Input
            placeholder="Search..."
            className="h-10 rounded-xl border-brand-forest/10 bg-brand-cream/55 pl-10 text-sm placeholder:text-brand-muted/60 focus-visible:ring-brand-gold-dark/35"
          />
      </div>

      <div className="flex items-center gap-5">
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-brand-cream hover:text-brand-forest"
          >
            <Bell className="h-[18px] w-[18px]" />

          <span
            className="
            absolute
              right-2
              top-2
              h-2.5
              w-2.5
            rounded-full
              border-2
              border-white
              bg-brand-gold-dark
          "
          />
        </button>

        {user && (
            <div className="flex items-center gap-3 border-l border-brand-forest/10 pl-5">
              <Avatar className="h-9 w-9 border border-brand-gold/50">
                <AvatarFallback className="bg-brand-forest text-xs font-semibold text-brand-gold-light">
                  <Coffee className="h-4 w-4" />
                </AvatarFallback>
            </Avatar>

            <div className="hidden md:block">
                <p className="max-w-52 truncate text-sm font-semibold text-brand-forest">
                  {user?.email}
                </p>
              {userRole && (
                  <p className="mt-0.5 text-[11px] font-medium capitalize text-brand-muted">
                  {userRole in ROLE_LABELS
                    ? ROLE_LABELS[userRole as UserRole]
                    : userRole}
                </p>
              )}
            </div>

            <ChevronDown className="h-4 w-4 text-brand-muted" />
          </div>
        )}
      </div>
    </header>
  );
}
