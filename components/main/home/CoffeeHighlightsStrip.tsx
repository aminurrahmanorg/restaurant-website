"use client";

import { CalendarCheck, Coffee, Flame, Wifi } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Coffee,
    title: "100% Arabica Beans",
    subtitle: "Ethically sourced single-origin",
  },
  {
    icon: Flame,
    title: "Freshly Roasted Daily",
    subtitle: "Small-batch artisanal roast",
  },
  {
    icon: Wifi,
    title: "Cozy Wi-Fi & Workspace",
    subtitle: "Warm ambiance to relax or work",
  },
  {
    icon: CalendarCheck,
    title: "Easy Table Booking",
    subtitle: "Reserve your spot in seconds",
  },
];

export function CoffeeHighlightsStrip() {
  return (
    <section className="w-full bg-[#FFF9E8] border-y border-[#2c1810]/10 py-6 md:py-7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#2c1810] text-[#f5d042] flex items-center justify-center shrink-0 shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#2c1810] leading-tight truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5c473e]/80 mt-0.5 truncate">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
