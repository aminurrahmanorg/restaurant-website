"use client";

import { DynamicFavicon } from "@/components/DynamicFavIcon";
import { FacebookPixelProvider } from "@/components/FacebookPixelProvider";
import { RealtimeDataSync } from "@/components/RealtimeDataSync";
import { ScrollToTop } from "@/components/ScrollToTop";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { SiteSettingsProvider } from "@/contexts/SiteSettingsContext";
import { AuthProvider } from "@/hooks/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SiteSettingsProvider>
          <CartProvider>
            <LanguageProvider>
              <TooltipProvider>
                <Toaster />
                <RealtimeDataSync />
                <FacebookPixelProvider>
                  <ScrollToTop />
                  <DynamicFavicon />
                  {children}
                </FacebookPixelProvider>
              </TooltipProvider>
            </LanguageProvider>
          </CartProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
