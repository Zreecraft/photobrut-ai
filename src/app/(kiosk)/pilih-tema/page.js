'use client';

import Link from 'next/link';
import { useState } from 'react';

const themeCards = [
  { id: 'ghibli', name: 'GHIBLI', desc: 'Studio Ghibli aesthetic style' },
  { id: 'komik', name: 'KOMIK', desc: 'Monochrome comic book style' },
  { id: 'pixar', name: 'PIXAR', desc: '3D animation movie render' },
  { id: 'pixel', name: 'PIXEL', desc: '8-bit retro gaming arcade' },
];

export default function PilihTemaVisual() {
  const [selectedTheme, setSelectedTheme] = useState('ghibli');

  return (
    <div className="relative min-h-screen w-full bg-[#F9F9F9] p-6 md:p-10 flex flex-col justify-between">
      
      {/* ===== HEADER ===== */}
      <div className="relative inline-flex items-start mb-8 self-start">
        {/* Main Title Box */}
        <div className="bg-white border-4 md:border-8 border-brutal-black px-6 py-4 shadow-[8px_8px_0_0_#000] -rotate-1">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] uppercase tracking-tight leading-none text-brutal-black">
            PILIH TEMA VISUAL
          </h1>
        </div>
        {/* Yellow WARNING Badge - overlapping rotated */}
        <div className="absolute -top-4 right-[-30px] md:-top-5 md:right-[-50px] bg-brutal-yellow text-brutal-black text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase px-4 py-1.5 border-4 border-brutal-black shadow-[4px_4px_0_0_#000] rotate-3 z-20">
          WARNING: OVERRIDE
        </div>
      </div>

      {/* ===== MAIN WRAPPER WITH TAPE DECORATIONS ===== */}
      <div className="relative w-full max-w-6xl mx-auto my-auto bg-white border-4 md:border-8 border-brutal-black p-6 md:p-10 shadow-[12px_12px_0_0_#000]">
        
        {/* Duct Tape Decoration - Top Left Corner */}
        <div className="absolute -top-5 -left-6 w-24 h-9 bg-brutal-black -rotate-45 opacity-90 pointer-events-none z-30 shadow-[2px_2px_0_0_rgba(0,0,0,0.2)]" />

        {/* Duct Tape Decoration - Bottom Right Corner */}
        <div className="absolute -bottom-5 -right-6 w-24 h-9 bg-brutal-black -rotate-45 opacity-90 pointer-events-none z-30 shadow-[2px_2px_0_0_rgba(0,0,0,0.2)]" />

        {/* Inner Category Badge (Top Left) */}
        <div className="inline-block mb-6 bg-brutal-black text-brutal-yellow text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase px-4 py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_#000]">
          KATEGORI: KARTUN 3D
        </div>

        {/* ===== 2x2 GRID CONTENT ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
          {themeCards.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setSelectedTheme(theme.id)}
              className={`group relative bg-white border-4 border-brutal-black text-left cursor-pointer transition-all rounded-none flex flex-col ${
                selectedTheme === theme.id
                  ? 'shadow-[8px_8px_0_0_#0336FF] border-brutal-blue -translate-y-1'
                  : 'shadow-[6px_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#000]'
              } active:translate-y-1 active:shadow-[2px_2px_0_0_#000]`}
            >
              {/* Active Badge */}
              {selectedTheme === theme.id && (
                <div className="absolute top-2 right-2 bg-brutal-blue text-white text-[10px] font-[family-name:var(--font-archivo)] uppercase px-2 py-1 border-2 border-brutal-black z-10">
                  SELECTED ✓
                </div>
              )}

              {/* Image Placeholder */}
              <div className="w-full h-44 md:h-56 bg-[#F0F0F0] relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 pattern-dots pointer-events-none" />
                <span className="text-gray-400 font-[family-name:var(--font-archivo)] uppercase text-sm md:text-lg tracking-widest px-4 text-center z-10">
                  [ PREVIEW {theme.name} ]
                </span>
              </div>

              {/* Thick Black Separator Line & Title */}
              <div className="border-t-4 border-brutal-black p-4 md:p-5 bg-white">
                <h3 className="text-2xl md:text-4xl font-[family-name:var(--font-archivo)] uppercase tracking-tight text-brutal-black">
                  {theme.name}
                </h3>
              </div>
            </button>
          ))}
        </div>

      </div>

      {/* ===== ACTION BUTTON (BOTTOM RIGHT) ===== */}
      <div className="flex justify-end mt-8">
        <Link
          href="/identitas"
          className="bg-brutal-blue text-white text-lg md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide px-8 md:px-12 py-4 md:py-5 border-4 border-brutal-black shadow-[8px_8px_0_0_#000] hover:translate-y-1 hover:shadow-[4px_4px_0_0_#000] active:translate-y-2 active:shadow-[2px_2px_0_0_#000] transition-all rounded-none"
        >
          LANJUTKAN →
        </Link>
      </div>

    </div>
  );
}