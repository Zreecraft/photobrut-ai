'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { Image as ImageIcon } from 'lucide-react';

const CATEGORY_STYLES = {
  'KARTUN 3D': {
    bg: 'bg-[#0336FF]',
    sticker: 'VOL.1',
    stickerBg: 'bg-brutal-black text-white',
    stickerRotate: '-rotate-12',
    stickerPos: '-top-6 -left-6',
  },
  'PROFESI': {
    bg: 'bg-[#FFD000]',
    sticker: '★',
    stickerBg: 'bg-[#FFD000] text-brutal-black',
    stickerRotate: 'rotate-12',
    stickerPos: '-top-6 -right-6',
  },
};

const FALLBACK_COLORS = [
  'bg-[#0336FF]',
  'bg-[#FFD000]',
  'bg-[#E53E3E]',
  'bg-[#38A169]',
  'bg-[#805AD5]',
  'bg-[#DD6B20]',
];

function getGridCols(count) {
  if (count <= 3) return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';
  if (count === 4) return 'grid-cols-1 sm:grid-cols-2';
  return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';
}

export default function KategoriUtama() {
  const router = useRouter();
  const categories = useAppStore((state) => state.categories);
  const setSessionData = useAppStore((state) => state.setSessionData);
  const currentCategory = useAppStore((state) => state.currentSession.category);

  const activeCategories = categories.filter((c) => c.isActive);
  const displayCategories = activeCategories.length > 0 ? activeCategories : [
    { id: 'cat_1', name: 'KARTUN 3D', imageUrl: '', isActive: true },
    { id: 'cat_2', name: 'PROFESI', imageUrl: '', isActive: true },
  ];

  const [selectedCategory, setSelectedCategory] = useState(currentCategory || displayCategories[0]?.name || 'KARTUN 3D');

  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    setSessionData({ category: catName });
  };

  const handleProceed = () => {
    setSessionData({ category: selectedCategory });
    router.push('/pilih-tema');
  };

  const gridCols = getGridCols(displayCategories.length);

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
        <div className="text-4xl md:text-6xl font-[family-name:var(--font-archivo)] mt-4 animate-bounce select-none">
          ↓
        </div>
      </div>

      {/* ===== CONTENT: CATEGORY CARDS ===== */}
      <div className={`w-full max-w-6xl grid ${gridCols} gap-6 md:gap-8 my-auto px-2`}>
        {displayCategories.map((cat, idx) => {
          const isSelected = selectedCategory === cat.name;
          const style = CATEGORY_STYLES[cat.name] || {
            bg: FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
            sticker: '',
            stickerBg: '',
            stickerRotate: '',
            stickerPos: '',
          };
          const hasImage = cat.imageUrl && cat.imageUrl.length > 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.name)}
              className={`relative group bg-white border-4 md:border-6 border-brutal-black text-left cursor-pointer transition-all rounded-none overflow-visible flex flex-col ${
                isSelected
                  ? 'shadow-[8px_8px_0_0_#0336FF] border-brutal-blue -translate-y-1'
                  : 'shadow-[6px_6px_0_0_#000] hover:-translate-y-2 hover:shadow-[10px_10px_0_0_#000]'
              } active:translate-y-1 active:shadow-[2px_2px_0_0_#000]`}
            >
              {/* Sticker Badge */}
              {style.sticker && (
                <div className={`absolute ${style.stickerPos} ${style.stickerBg} text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase w-14 h-14 md:w-16 md:h-16 rounded-full border-4 border-brutal-black flex items-center justify-center ${style.stickerRotate} shadow-[3px_3px_0_0_#000] z-20`}>
                  {style.sticker}
                </div>
              )}

              {/* Image Section with centered text */}
              <div className={`w-full aspect-[4/5] relative flex items-center justify-center overflow-hidden ${hasImage ? '' : style.bg}`}>
                <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
                
                {hasImage && (
                  <>
                    <img src={cat.imageUrl} alt={cat.name} className="absolute inset-0 w-full h-full object-cover" />
                  </>
                )}
              </div>

              {/* Bottom Section */}
              <div className="border-t-4 md:border-t-6 border-brutal-black p-3 md:p-4 bg-white flex items-center justify-between">
                <h3 className="text-lg md:text-xl font-[family-name:var(--font-archivo)] uppercase tracking-tight text-brutal-black truncate">
                  {cat.name}
                </h3>
                {isSelected && (
                  <span className="bg-brutal-blue text-white text-[10px] md:text-xs font-[family-name:var(--font-archivo)] uppercase px-2 py-0.5 border-2 border-brutal-black shrink-0 ml-2">
                    SELECTED ✓
                  </span>
                )}
              </div>
            </button>
          );
        })}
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
