import React from "react";
import { GlassSurface } from "../ui/glass-surface";
import { buildList } from "../../data/portfolio";

// Formerly a stock ticker; now the build & ship list at a glance (same size and tint).
export default function GlassStocksWidget() {
  return (
    <div className="relative h-40 w-40 overflow-hidden rounded-3xl p-3.5 text-white select-none" data-widget="ship-list">
      <GlassSurface tint={0.1} tintColor="47,98,133" radius={24} blur={18} chroma={0.25} className="absolute inset-0 -z-10" />
      <div className="relative z-10 flex items-center justify-between text-[13px] font-semibold leading-none">
        <span className="flex items-center gap-1 text-white/85"><span className="text-[11px]">▲</span> SHIPPING</span>
        <span className="text-white/75">{buildList.length}</span>
      </div>
      <ul className="relative z-10 mt-2.5 space-y-1.5 text-[11px] leading-[1.2] text-white/85">
        {buildList.slice(0, 4).map((b) => (
          <li key={b.id} className="flex items-start gap-1.5">
            <span className="mt-[3px] w-1.5 h-1.5 rounded-full bg-[#FF9F0A] shrink-0" />
            <span className="line-clamp-1">{b.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
