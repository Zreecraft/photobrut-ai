'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function KategoriUtama() {
  const router = useRouter();
  const setSessionData = useAppStore((state) => state.setSessionData);
  const currentCategory = useAppStore((state) => state.currentSession.category);

  const [selectedCategory, setSelectedCategory] = useState(currentCategory || 'KARTUN 3D');

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setSessionData({ category: cat });
  };

  const handleProceed = () => {
    setSessionData({ category: selectedCategory });
    router.push('/pilih-tema');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F9F9F9] p-6 md:p-10 flex flex-col items-center justify-between">
      
      {/* ===== BACK BUTTON ===== */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-6 left-6 bg-white border-4 border-brutal-black px-4 py-2 font-black text-xl shadow-[4px_4px_0_0_#000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all z-50 flex items-center gap-2 cursor-pointer font-[family-name:var(--font-archivo)]"
      >
        ← KEMBALI
      </button>

      {/* ===== HEADER ===== */}
      <div className="flex flex-col items-center mt-4 mb-6 text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-[family-name:var(--font-archivo)] uppercase tracking-tight leading-none bg-white border-4 md:border-8 border-brutal-black px-6 md:px-10 py-4 shadow-[8px_8px_0_0_#000]">
          KATEGORI UTAMA
        </h1>
        {/* Large thick down-arrow */}
        <div className="text-4xl md:text-6xl font-[family-name:var(--font-archivo)] mt-4 animate-bounce select-none">
          ↓
        </div>
      </div>

      {/* ===== CONTENT: 2 MASSIVE CARDS SIDE-BY-SIDE ===== */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 my-auto px-2">
        
        {/* LEFT CARD: KARTUN 3D */}
        <button
          type="button"
          onClick={() => handleSelectCategory('KARTUN 3D')}
          className={`relative group bg-white border-4 md:border-8 border-brutal-black text-left cursor-pointer transition-all rounded-none overflow-visible flex flex-col ${
            selectedCategory === 'KARTUN 3D'
              ? 'shadow-[12px_12px_0_0_#0336FF] border-brutal-blue -translate-y-1'
              : 'shadow-[10px_10px_0_0_#000] hover:-translate-y-2 hover:shadow-[14px_14px_0_0_#000]'
          } active:translate-y-1 active:shadow-[4px_4px_0_0_#000]`}
        >
          {/* Rotated circular black sticker badge "VOL.1" on top-left */}
          <div className="absolute -top-6 -left-6 bg-brutal-black text-white text-sm md:text-base font-[family-name:var(--font-archivo)] uppercase w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-brutal-black flex items-center justify-center -rotate-12 shadow-[4px_4px_0_0_#000] z-20">
            VOL.1
          </div>

          {/* Kartun 3D Visual Graphic Thumbnail */}
          <div className="w-full h-64 md:h-80 bg-[#0336FF] relative flex flex-col items-center justify-center overflow-hidden p-6">
            <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
            <div className="w-24 h-24 md:w-32 md:h-32 bg-[#FFD000] border-4 border-brutal-black rounded-full flex items-center justify-center shadow-[6px_6px_0_0_#000] mb-3 group-hover:scale-105 transition-transform z-10">
              <svg className="w-14 h-14 text-brutal-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="8" r="5" fill="#FFF" />
                <path d="M20 21a8 8 0 1 0-16 0" />
                <path d="M12 13a4 4 0 0 0 4-4" />
              </svg>
            </div>
            <span className="bg-brutal-black text-[#FFD000] text-xs font-bold uppercase px-4 py-1.5 border-2 border-brutal-black shadow-[3px_3px_0_0_#FFF] z-10 tracking-wider font-[family-name:var(--font-archivo)]">
              GHIBLI • ANIME • 3D TOON
            </span>
          </div>

          {/* Bottom Section with Thick Black Line */}
          <div className="border-t-4 md:border-t-8 border-brutal-black p-6 bg-white flex items-center justify-between">
            <h2 className="text-3xl md:text-5xl font-[family-name:var(--font-archivo)] uppercase tracking-tight text-brutal-black">
              KARTUN 3D
            </h2>
            {selectedCategory === 'KARTUN 3D' && (
              <span className="bg-brutal-blue text-white text-xs font-[family-name:var(--font-archivo)] uppercase px-3 py-1 border-2 border-brutal-black">
                SELECTED ✓
              </span>
            )}
          </div>
        </button>

        {/* RIGHT CARD: PROFESI */}
        <button
          type="button"
          onClick={() => handleSelectCategory('PROFESI')}
          className={`relative group bg-white border-4 md:border-8 border-brutal-black text-left cursor-pointer transition-all rounded-none overflow-visible flex flex-col ${
            selectedCategory === 'PROFESI'
              ? 'shadow-[12px_12px_0_0_#0336FF] border-brutal-blue -translate-y-1'
              : 'shadow-[10px_10px_0_0_#000] hover:-translate-y-2 hover:shadow-[14px_14px_0_0_#000]'
          } active:translate-y-1 active:shadow-[4px_4px_0_0_#000]`}
        >
          {/* Yellow Star Icon Sticker on top-right */}
          <div className="absolute -top-6 -right-6 bg-[#FFD000] text-brutal-black p-3 border-4 border-brutal-black rotate-12 shadow-[4px_4px_0_0_#000] z-20">
            <svg className="w-8 h-8 md:w-10 md:h-10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
            </svg>
          </div>

          {/* Profesi Visual Graphic Thumbnail */}
          <div className="w-full h-64 md:h-80 bg-[#FFD000] relative flex flex-col items-center justify-center overflow-hidden p-6">
            <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
            <div className="w-24 h-24 md:w-32 md:h-32 bg-white border-4 border-brutal-black rounded-full flex items-center justify-center shadow-[6px_6px_0_0_#000] mb-3 group-hover:scale-105 transition-transform z-10">
              <svg className="w-14 h-14 text-brutal-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" fill="#0336FF" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="bg-brutal-black text-[#FFD000] text-xs font-bold uppercase px-4 py-1.5 border-2 border-brutal-black shadow-[3px_3px_0_0_#0336FF] z-10 tracking-wider font-[family-name:var(--font-archivo)]">
              PILOT • DOKTER • ASTRONAUT
            </span>
          </div>

          {/* Bottom Section with Thick Black Line */}
          <div className="border-t-4 md:border-t-8 border-brutal-black p-6 bg-white flex items-center justify-between">
            <h2 className="text-3xl md:text-5xl font-[family-name:var(--font-archivo)] uppercase tracking-tight text-brutal-black">
              PROFESI
            </h2>
            {selectedCategory === 'PROFESI' && (
              <span className="bg-brutal-blue text-white text-xs font-[family-name:var(--font-archivo)] uppercase px-3 py-1 border-2 border-brutal-black">
                SELECTED ✓
              </span>
            )}
          </div>
        </button>

      </div>

      {/* ===== ACTION BUTTON ===== */}
      <div className="w-full max-w-xl my-6 flex justify-center">
        <button
          type="button"
          onClick={handleProceed}
          className="block w-full text-center bg-brutal-blue text-white text-xl md:text-3xl font-[family-name:var(--font-archivo)] uppercase tracking-wide py-5 border-4 md:border-8 border-brutal-black shadow-[8px_8px_0_0_#000] hover:translate-y-1 hover:shadow-[4px_4px_0_0_#000] active:translate-y-2 active:shadow-[2px_2px_0_0_#000] transition-all rounded-none cursor-pointer"
        >
          LANJUTKAN KE TEMA →
        </button>
      </div>

    </div>
  );
}
