"use client";

import Link from "next/link";
import { useState } from "react";
import { kids, profileSlug } from "@/app/kids/data";

export default function KidsList() {
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLowerCase();
  const visibleKids = kids.filter((kid) =>
    kid.name.toLowerCase().includes(normalizedSearch),
  );

  return (
    <>
      <div className="mb-[22px] flex items-center gap-[11px] rounded-[14px] border border-[#ECE0D0] bg-[#FFFDF9] px-[16px] py-[12px]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#B0A290"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar niño…"
          aria-label="Buscar niño"
          className="flex-1 border-none bg-transparent px-[2px] py-[1px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
        />
      </div>

      <div className="mb-[14px] flex items-center gap-[12px]">
        <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#3F362E]">
          SALA SOLES
        </span>
        <span className="text-[13px] text-[#A89A8B]">{kids.length} niños</span>
        <span className="h-[1px] flex-1 bg-[#E7DAC8]" />
      </div>

      <div className="grid grid-cols-2 gap-[14px]">
        {visibleKids.length === 0 ? (
          <div className="col-span-2 rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] px-[16px] py-[32px] text-center text-[14px] text-[#A89A8B]">
            Sin resultados
          </div>
        ) : (
          visibleKids.map((kid) => (
            <Link
              key={kid.id}
              href={`/kids/${profileSlug}`}
              className="flex min-w-0 items-center gap-[14px] rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] p-[16px] shadow-[0_4px_14px_-12px_rgba(120,90,60,.5)] transition-[border-color,transform] duration-150 hover:-translate-y-[2px] hover:border-[#F2A78E]"
            >
              <div
                style={{ backgroundColor: kid.avatarBg, color: kid.avatarColor }}
                className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[50%] font-['Fredoka'] text-[19px] font-semibold"
              >
                {kid.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-['Fredoka'] text-[16px] font-semibold text-[#3F362E]">
                  {kid.name}
                </div>
                <div className="text-[13px] text-[#A89A8B]">{kid.detail}</div>
              </div>
              {kid.badge ? (
                <span
                  style={{
                    backgroundColor: kid.badge.bg,
                    color: kid.badge.color,
                  }}
                  className="shrink-0 rounded-[999px] px-[9px] py-[5px] text-[11px] font-extrabold"
                >
                  {kid.badge.label}
                </span>
              ) : (
                <svg
                  className="shrink-0"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#CBB89F"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              )}
            </Link>
          ))
        )}
      </div>
    </>
  );
}
