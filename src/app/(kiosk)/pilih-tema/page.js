'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function PilihTemaVisual() {
  const router = useRouter();
  const themes = useAppStore((state) => state.themes);
  const frames = useAppStore((state) => state.frames);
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
  ];

  const displayThemes = filteredThemes.length > 0 ? filteredThemes : fallbackThemes;

  // Active frames for the category
  const activeFrames = frames.filter(
    (f) => f.category === activeCategory && f.isActive === true
  );

  const defaultThemeName = currentSession.theme || displayThemes[0].name;
  const [selectedThemeName, setSelectedThemeName] = useState(defaultThemeName);
  const [selectedFrameId, setSelectedFrameId] = useState(
    activeFrames.length > 0 ? activeFrames[0].id : null
  );

  const effectiveThemeName = selectedThemeName || displayThemes[0].name;
  const activeSelectedFrame = activeFrames.find((f) => f.id === selectedFrameId) || (activeFrames.length > 0 ? activeFrames[0] : null);

  const handleSelectTheme = (themeItem) => {
    setSelectedThemeName(themeItem.name);
    const frameAssetUrl = activeSelectedFrame ? activeSelectedFrame.url : (themeItem.url || '');
    const cutCount = activeSelectedFrame ? activeSelectedFrame.cutCount : (themeItem.cutCount || 1);

    setSessionData({
      theme: themeItem.name,
      frameUrl: frameAssetUrl,
      cutCount: Number(cutCount),
    });
  };

  const handleSelectFrame = (frameItem) => {
    setSelectedFrameId(frameItem.id);
    setSessionData({
      frameUrl: frameItem.url,
      cutCount: Number(frameItem.cutCount || 1),
    });
  };

  const handleProceed = () => {
    const activeItem = displayThemes.find((t) => t.name === effectiveThemeName) || displayThemes[0];
    const frameAssetUrl = activeSelectedFrame ? activeSelectedFrame.url : (activeItem?.url || '');
    const cutCount = activeSelectedFrame ? activeSelectedFrame.cutCount : (activeItem?.cutCount || 1);

    setSessionData({
      theme: activeItem ? activeItem.name : 'DEFAULT',
      frameUrl: frameAssetUrl,
      cutCount: Number(cutCount),
    });
    router.push('/identitas');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F9F9F9] p-6 md:p-10 flex flex-col justify-between pt-20 md:pt-24">
      
      {/* ===== BACK BUTTON ===== */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-6 left-6 bg-white border-4 border-brutal-black px-4 py-2 font-black text-xl shadow-[4px_4px_0_0_#000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all z-50 flex items-center gap-2 cursor-pointer font-[family-name:var(--font-archivo)]"
      >
        ← KEMBALI
      </button>

      {/* ===== HEADER ===== */}
      <div className="relative inline-flex items-start mb-8 self-start">
        <div className="bg-white border-4 md:border-8 border-brutal-black px-6 py-4 shadow-[8px_8px_0_0_#000] -rotate-1">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] uppercase tracking-tight leading-none text-brutal-black">
            PILIH TEMA & FRAME
          </h1>
        </div>
        <div className="absolute -top-4 right-[-30px] md:-top-5 md:right-[-50px] bg-brutal-yellow text-brutal-black text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase px-4 py-1.5 border-4 border-brutal-black shadow-[4px_4px_0_0_#000] rotate-3 z-20">
          SELECT LAYOUT
        </div>
      </div>

      {/* ===== MAIN WRAPPER WITH TAPE DECORATIONS ===== */}
      <div className="relative w-full max-w-6xl mx-auto my-auto bg-white border-4 md:border-8 border-brutal-black p-6 md:p-10 shadow-[12px_12px_0_0_#000] space-y-8">
        
        {/* Duct Tape Decorations */}
        <div className="absolute -top-5 -left-6 w-24 h-9 bg-brutal-black -rotate-45 opacity-90 pointer-events-none z-30 shadow-[2px_2px_0_0_rgba(0,0,0,0.2)]" />
        <div className="absolute -bottom-5 -right-6 w-24 h-9 bg-brutal-black -rotate-45 opacity-90 pointer-events-none z-30 shadow-[2px_2px_0_0_rgba(0,0,0,0.2)]" />

        {/* Inner Category Badge */}
        <div className="inline-block bg-brutal-black text-brutal-yellow text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase px-4 py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_#000]">
          KATEGORI: {activeCategory}
        </div>

        {/* ===== SECTION 1: PILIH FRAME TEMPLATE (JIKA ADA) ===== */}
        {activeFrames.length > 0 && (
          <div>
            <h2 className="text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide text-brutal-black mb-4 flex items-center gap-2">
              <span className="w-3 h-6 bg-brutal-yellow inline-block" />
              1. PILIH TEMPLATE FRAME (LUBANG FOTO)
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {activeFrames.map((frame) => {
                const isSelected = selectedFrameId === frame.id || (!selectedFrameId && activeFrames[0].id === frame.id);
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => handleSelectFrame(frame)}
                    className={`p-3 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none relative flex flex-col justify-between ${
                      isSelected
                        ? 'bg-brutal-yellow text-brutal-black shadow-[6px_6px_0_0_#000] -translate-y-1'
                        : 'bg-white text-brutal-black shadow-[4px_4px_0_0_#000] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000]'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-brutal-black text-brutal-yellow text-[9px] font-black px-1.5 py-0.5 uppercase z-10">
                        SELECTED ✓
                      </div>
                    )}
                    <div className="h-28 bg-gray-100 border-2 border-brutal-black overflow-hidden relative mb-2 flex items-center justify-center">
                      {frame.url ? (
                        <img src={frame.url} alt={frame.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[10px] font-bold uppercase text-gray-400">FRAME PREVIEW</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs font-[family-name:var(--font-archivo)] uppercase truncate">
                        {frame.name}
                      </span>
                      <span className="bg-brutal-blue text-white text-[9px] font-black px-1.5 py-0.5 uppercase border border-brutal-black">
                        {frame.cutCount || 1}-CUT
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== SECTION 2: PILIH STYLE VISUAL ===== */}
        <div>
          <h2 className="text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide text-brutal-black mb-4 flex items-center gap-2">
            <span className="w-3 h-6 bg-brutal-blue inline-block" />
            2. PILIH STYLE VISUAL AI
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {displayThemes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme)}
                className={`group relative bg-white border-4 border-brutal-black text-left cursor-pointer transition-all rounded-none flex flex-col ${
                  effectiveThemeName === theme.name
                    ? 'shadow-[8px_8px_0_0_#0336FF] border-brutal-blue -translate-y-1'
                    : 'shadow-[6px_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#000]'
                } active:translate-y-1 active:shadow-[2px_2px_0_0_#000]`}
              >
                {effectiveThemeName === theme.name && (
                  <div className="absolute top-2 right-2 bg-brutal-blue text-white text-[10px] font-[family-name:var(--font-archivo)] uppercase px-2 py-1 border-2 border-brutal-black z-10">
                    SELECTED ✓
                  </div>
                )}

                <div className="w-full h-44 md:h-52 bg-[#F0F0F0] relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 pattern-dots pointer-events-none" />
                  {theme.url ? (
                    <img src={theme.url} alt={theme.name} className="w-full h-full object-cover z-10" />
                  ) : (
                    <span className="text-gray-400 font-[family-name:var(--font-archivo)] uppercase text-sm md:text-lg tracking-widest px-4 text-center z-10">
                      [ PREVIEW {theme.name} ]
                    </span>
                  )}
                </div>

                <div className="border-t-4 border-brutal-black p-4 bg-white">
                  <h3 className="text-2xl md:text-3xl font-[family-name:var(--font-archivo)] uppercase tracking-tight text-brutal-black">
                    {theme.name}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* ===== ACTION BUTTON (BOTTOM RIGHT) ===== */}
      <div className="flex justify-end mt-8">
        <button
          type="button"
          onClick={handleProceed}
          className="bg-brutal-blue text-white text-lg md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide px-8 md:px-12 py-4 md:py-5 border-4 border-brutal-black shadow-[8px_8px_0_0_#000] hover:translate-y-1 hover:shadow-[4px_4px_0_0_#000] active:translate-y-2 active:shadow-[2px_2px_0_0_#000] transition-all rounded-none cursor-pointer"
        >
          LANJUTKAN →
        </button>
      </div>

    </div>
  );
}