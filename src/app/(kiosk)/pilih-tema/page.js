'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function PilihStyleVisual() {
  const router = useRouter();
  const themes = useAppStore((state) => state.themes);
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const activeCategory = currentSession.category || 'KARTUN 3D';

  // Filter active themes strictly by activeCategory and isActive === true
  const filteredThemes = themes.filter(
    (item) => item.category === activeCategory && item.isActive === true
  );

  // Fallback themes if admin has not added any custom themes yet
  const fallbackThemes = [
    { id: 'def-1', category: activeCategory, name: activeCategory === 'KARTUN 3D' ? 'GHIBLI 3D' : 'ASTRONAUT', url: '', isActive: true },
    { id: 'def-2', category: activeCategory, name: activeCategory === 'KARTUN 3D' ? 'KOMIK MONOCHROME' : 'DOKTER LAB', url: '', isActive: true },
    { id: 'def-3', category: activeCategory, name: activeCategory === 'KARTUN 3D' ? 'CYBERPUNK RENDER' : 'PILOT JET', url: '', isActive: true },
    { id: 'def-4', category: activeCategory, name: activeCategory === 'KARTUN 3D' ? 'DISNEY TOON' : 'PEMADAM KEBAKARAN', url: '', isActive: true },
  ];

  const displayThemes = filteredThemes.length > 0 ? filteredThemes : fallbackThemes;

  const defaultThemeName = currentSession.theme || displayThemes[0].name;
  const [selectedThemeName, setSelectedThemeName] = useState(defaultThemeName);

  const handleSelectTheme = (themeItem) => {
    setSelectedThemeName(themeItem.name);
    setSessionData({
      theme: themeItem.name,
      themePrompt: themeItem.prompt || '',
      toolName: themeItem.toolName || 'smart_edit_wan27',
    });
  };

  const handleProceed = () => {
    const activeItem = displayThemes.find((t) => t.name === selectedThemeName) || displayThemes[0];
    setSessionData({
      theme: activeItem.name,
      themePrompt: activeItem.prompt || '',
      toolName: activeItem.toolName || 'smart_edit_wan27',
    });
    router.push('/pilih-frame');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F9F9F9] p-6 md:p-10 flex flex-col justify-between pt-20 md:pt-24 font-[family-name:var(--font-archivo)]">
      
      {/* ===== BACK BUTTON ===== */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-6 left-6 bg-white border-4 border-brutal-black px-4 py-2 font-bold text-xl shadow-[4px_4px_0_0_#000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all z-50 flex items-center gap-2 cursor-pointer"
      >
        ← KEMBALI
      </button>

      {/* ===== HEADER ===== */}
      <div className="relative inline-flex items-start mb-8 self-start">
        <div className="bg-white border-4 md:border-8 border-brutal-black px-6 py-4 shadow-[8px_8px_0_0_#000] -rotate-1">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-none text-brutal-black">
            PILIH STYLE VISUAL AI
          </h1>
        </div>
        <div className="absolute -top-4 right-[-30px] md:-top-5 md:right-[-50px] bg-brutal-yellow text-brutal-black text-xs md:text-sm font-bold uppercase px-4 py-1.5 border-4 border-brutal-black shadow-[4px_4px_0_0_#000] rotate-3 z-20">
          STEP 2 / 3
        </div>
      </div>

      {/* ===== MAIN WRAPPER ===== */}
      <div className="relative w-full max-w-6xl mx-auto my-auto bg-white border-4 md:border-8 border-brutal-black p-6 md:p-10 shadow-[12px_12px_0_0_#000] space-y-6">
        
        {/* Category Badge */}
        <div className="inline-block bg-brutal-black text-brutal-yellow text-xs md:text-sm font-bold uppercase px-4 py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_#000]">
          KATEGORI TERPILIH: {activeCategory}
        </div>

        {/* ===== STYLE CARDS GRID ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayThemes.map((theme) => {
            const isSelected = selectedThemeName === theme.name;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme)}
                className={`group relative bg-white border-4 border-brutal-black text-left cursor-pointer transition-all rounded-none flex flex-col justify-between ${
                  isSelected
                    ? 'shadow-[8px_8px_0_0_#0336FF] border-brutal-blue -translate-y-1'
                    : 'shadow-[6px_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#000]'
                } active:translate-y-1 active:shadow-[2px_2px_0_0_#000]`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-brutal-blue text-white text-[10px] font-bold uppercase px-2.5 py-1 border-2 border-brutal-black z-20 shadow-[2px_2px_0_0_#000]">
                    SELECTED ✓
                  </div>
                )}

                <div className="w-full h-48 md:h-56 bg-[#F0F0F0] relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 pattern-dots pointer-events-none" />
                  {theme.url ? (
                    <img src={theme.url} alt={theme.name} className="w-full h-full object-cover z-10" />
                  ) : (
                    <span className="text-gray-400 font-bold uppercase text-sm md:text-base tracking-wider px-4 text-center z-10">
                      [ PREVIEW {theme.name} ]
                    </span>
                  )}
                </div>

                <div className="border-t-4 border-brutal-black p-4 bg-white">
                  <h2 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-brutal-black truncate">
                    {theme.name}
                  </h2>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== ACTION BUTTON ===== */}
      <div className="flex justify-end mt-8">
        <button
          type="button"
          onClick={handleProceed}
          className="bg-brutal-blue text-white text-lg md:text-2xl font-bold uppercase tracking-wide px-8 md:px-12 py-4 md:py-5 border-4 border-brutal-black shadow-[8px_8px_0_0_#000] hover:translate-y-1 hover:shadow-[4px_4px_0_0_#000] active:translate-y-2 active:shadow-[2px_2px_0_0_#000] transition-all rounded-none cursor-pointer"
        >
          LANJUT KE PILIH FRAME →
        </button>
      </div>

    </div>
  );
}