"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { ADMIN_NAVIGATION } from "@/config/admin-nav";
import { useAuth } from "@/hooks/useAuth";
import { getSidebarItems } from "@/lib/permission";
import { ChevronRight, Coffee, LogOut, Store } from "lucide-react";

const allItems = ADMIN_NAVIGATION;

interface Props {
  mobile?: boolean;
  closeSidebar?: () => void;
}

export function AdminSidebar({ mobile, closeSidebar }: Props) {
  const pathname = usePathname();
  const { user, signOut, userRole, isAdmin } = useAuth();
  const router = useRouter();

  // const sidebarItems = allItems.filter((item) =>
  //   item.roles.includes(userRole || ""),
  // );
  const sidebarItems = getSidebarItems("admin");
  console.log("sidebar", sidebarItems);

  const sections = ["Main", "Store", "System"] as const;
  const handleLogout = async () => {
    await signOut();
    router.push("/admin/login");
  };

  return (
    <aside
      className={`
      w-[280px]
      h-screen
      border-r border-white/10
      bg-brand-forest
      flex
      flex-col
      text-white
    `}
    >
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gold text-brand-forest">
          <Coffee className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-sm font-bold tracking-[0.12em] text-white">STORE ADMIN</h2>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-brand-gold-light/75">
            Coffee house
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none p-4">
        {sections.map((section) => {
          const items = sidebarItems.filter((i) => i.section === section);
          if (items.length === 0) return null;
          return (
            <div key={section}>
              <p className="mb-3 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light/65 first:mt-2">
                {section}
              </p>

              <nav className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => closeSidebar?.()}
                      className={`
                        flex
                        items-center
                        gap-3
                        px-4
                        py-2.5
                        rounded-xl
                        text-sm
                        font-medium
                        transition-all

                        ${
                          active
                            ? "bg-brand-gold text-brand-forest shadow-sm"
                            : "text-white/75 hover:bg-white/[0.08] hover:text-white"
                        }
                      `}
                    >
                      <Icon className="h-[18px] w-[18px]" />

                      <span>{item.name}</span>

                      {active && <ChevronRight className="ml-auto h-4 w-4" />}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          className="
  flex
  items-center
  gap-3
  px-4
  py-2.5
  rounded-xl
  text-sm
  font-medium
  text-white/75
  transition-colors
  hover:bg-white/[0.08]
  hover:text-white
"
        >
          <Store className="h-[18px] w-[18px]" />
          <span>Back to Store</span>
        </Link>
        <button
          className="
            flex
            items-center
            gap-3
            text-red-200
            w-full
            px-4
            py-2.5
            rounded-xl
            text-sm
            font-medium
            transition-colors
            hover:bg-red-500/10
            hover:text-red-100
          "
          onClick={handleLogout}
        >
          <LogOut className="h-[18px] w-[18px]" />
          Logout
        </button>
      </div>
    </aside>
  );
}
