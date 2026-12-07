"use client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Menu", href: "/shop" },
  { name: "Services", href: "/contact" },
  { name: "Contact", href: "/contact" },
];

export function Header() {
  const { user, isAdmin, isStaff, signOut } = useAuth();
  const { data: storeSettings, isLoading } = useStoreSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const storeName = storeSettings?.store_name || "Restaurant";
  const storeLogo = storeSettings?.store_logo || "";

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[min(96vw,1200px)] -translate-x-1/2">
      <div className="flex h-16 items-center justify-between gap-6 rounded-full border border-black/5 bg-[#f4f1ea] px-6 shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
        {/* Left */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          {isLoading ? (
            <div className="h-8 w-24 animate-pulse rounded-full bg-black/5" />
          ) : storeLogo ? (
            <Image src={storeLogo} alt={storeName} width={120} height={32} style={{ width: "auto" }} className="h-8 w-auto object-contain" />
          ) : (
            <span className="text-lg font-bold tracking-tight text-[#1a1a1a]">{storeName}</span>
          )}
        </Link>

        {/* Center */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className="relative flex flex-col items-center text-sm font-medium text-[#1a1a1a] transition-colors hover:text-black"
              >
                {link.name}
                {active && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#f5a623]" />}
              </Link>
            );
          })}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              {(isAdmin || isStaff) && (
                <Link href="/admin" className="text-sm font-medium text-[#1a1a1a] hover:text-black">Admin</Link>
              )}
              <Button variant="ghost" size="sm" onClick={() => signOut()} className="rounded-full text-sm font-medium text-[#1a1a1a]">
                Logout
              </Button>
            </>
          ) : (
            <Link href="/admin/login" className="text-sm font-medium text-[#1a1a1a] hover:text-black">
              Login
            </Link>
          )}
          <Link
            href="/shop"
            className="flex items-center gap-2 rounded-full bg-[#1a1a1a] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02]"
          >
            Get the App
          </Link>
        </div>

        {/* Mobile */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Open menu">
                <Menu className="h-5 w-5 text-[#1a1a1a]" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs bg-[#f4f1ea]">
              <div className="flex flex-col gap-4 pt-6">
                {NAV_LINKS.map((link) => (
                  <SheetClose asChild key={link.name}>
                    <Link href={link.href} className="text-base font-medium text-[#1a1a1a]">
                      {link.name}
                    </Link>
                  </SheetClose>
                ))}
                <div className="mt-4 flex flex-col gap-3">
                  {user ? (
                    <Button variant="ghost" onClick={() => signOut()} className="justify-start rounded-full">
                      Logout
                    </Button>
                  ) : (
                    <SheetClose asChild>
                      <Link href="/admin/login" className="text-base font-medium text-[#1a1a1a]">
                        Login
                      </Link>
                    </SheetClose>
                  )}
                  <SheetClose asChild>
                    <Link href="/shop" className="rounded-full bg-[#1a1a1a] px-4 py-2 text-center text-sm font-semibold text-white">
                      Get the App
                    </Link>
                  </SheetClose>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
