"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { getSidebarItems } from "@/lib/permission";
import { ChevronRight, Coffee } from "lucide-react";

interface Props {
  closeSidebar?: () => void;
}

export function AdminSidebar({ closeSidebar }: Props) {
  const pathname = usePathname();
  const sidebarItems = getSidebarItems("admin");

  const sections = ["Main", "Store", "System"] as const;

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

    </aside>
  );
}
