'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function PilihFrameTemplate() {
  const router = useRouter();
  const frames = useAppStore((state) => state.frames);
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const activeCategory = currentSession.category || 'KARTUN 3D';

  // Active frames for the category
  const activeFrames = frames.filter(
    (f) => f.category === activeCategory && f.isActive === true
  );

  // Fallback demo frames if admin hasn't added custom frames yet
  const fallbackFrames = [
    { id: 'f-def-1', name: 'SINGLE FULL', category: activeCategory, cutCount: 1, layoutStyle: 'single', orientation: 'portrait', url: '', isActive: true },
    { id: 'f-def-2', name: 'DOUBLE SPLIT', category: activeCategory, cutCount: 2, layoutStyle: 'double-split', orientation: 'portrait', url: '', isActive: true },
    { id: 'f-def-3', name: 'TRIPLE STRIP', category: activeCategory, cutCount: 3, layoutStyle: 'triple-strip', orientation: 'portrait', url: '', isActive: true },
    { id: 'f-def-4', name: 'CLASSIC 4-CUT', category: activeCategory, cutCount: 4, layoutStyle: 'strip-4', orientation: 'portrait', url: '', isActive: true },
    { id: 'f-def-5', name: 'GRID 2X2', category: activeCategory, cutCount: 4, layoutStyle: 'grid-4', orientation: 'portrait', url: '', isActive: true },
    { id: 'f-def-6', name: 'DOUBLE STRIP 6', category: activeCategory, cutCount: 6, layoutStyle: 'double-strip-6', orientation: 'portrait', url: '', isActive: true },
  ];

  const displayFrames = activeFrames.length > 0 ? activeFrames : fallbackFrames;

  const defaultFrameId = displayFrames[0].id;
  const [selectedFrameId, setSelectedFrameId] = useState(defaultFrameId);

  const activeFrame = displayFrames.find((f) => f.id === selectedFrameId) || displayFrames[0];

  const handleSelectFrame = (frameItem) => {
    setSelectedFrameId(frameItem.id);
    const orient = frameItem.orientation || 'portrait';
    setSessionData({
      frameUrl: frameItem.url,
      cutCount: Number(frameItem.cutCount || 1),
      frameOrientation: orient,
    });
  };

  const handleProceed = () => {
    const chosenFrame = displayFrames.find((f) => f.id === selectedFrameId) || displayFrames[0];
    const orient = chosenFrame.orientation || 'portrait';
    setSessionData({
      frameUrl: chosenFrame.url,
      cutCount: Number(chosenFrame.cutCount || 1),
      frameOrientation: orient,
    });
    router.push('/identitas');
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
            PILIH TEMPLATE FRAME
          </h1>
        </div>
        <div className="absolute -top-4 right-[-30px] md:-top-5 md:right-[-50px] bg-brutal-yellow text-brutal-black text-xs md:text-sm font-bold uppercase px-4 py-1.5 border-4 border-brutal-black shadow-[4px_4px_0_0_#000] rotate-3 z-20">
          STEP 3 / 3
        </div>
      </div>

      {/* ===== MAIN WRAPPER ===== */}
      <div className="relative w-full max-w-6xl mx-auto my-auto bg-white border-4 md:border-8 border-brutal-black p-6 md:p-10 shadow-[12px_12px_0_0_#000] space-y-6">
        
        {/* Session Meta Header */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-brutal-black text-brutal-yellow text-xs md:text-sm font-bold uppercase px-4 py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_#000]">
            KATEGORI: {activeCategory}
          </div>
          <div className="bg-brutal-blue text-white text-xs md:text-sm font-bold uppercase px-4 py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_#000]">
            STYLE: {currentSession.theme || 'DEFAULT'}
          </div>
        </div>

        {/* ===== FRAME CARDS GRID ===== */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {displayFrames.map((frame) => {
            const isSelected = selectedFrameId === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => handleSelectFrame(frame)}
                className={`group relative bg-white border-4 border-brutal-black text-left cursor-pointer transition-all rounded-none flex flex-col justify-between p-3 ${
                  isSelected
                    ? 'bg-brutal-yellow text-brutal-black shadow-[8px_8px_0_0_#000] -translate-y-1'
                    : 'bg-white text-brutal-black shadow-[5px_5px_0_0_#000] hover:-translate-y-1 hover:shadow-[8px_8px_0_0_#000]'
                } active:translate-y-1 active:shadow-[2px_2px_0_0_#000]`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-brutal-black text-brutal-yellow text-[9px] font-bold px-2 py-0.5 uppercase z-20 shadow-[2px_2px_0_0_#FFD000]">
                    SELECTED ✓
                  </div>
                )}

                {/* Vertical Frame Container - aspect-[9/16] */}
                <div className="w-full aspect-[9/16] max-h-[340px] bg-gray-100 border-2 border-brutal-black overflow-hidden relative mb-3 flex items-center justify-center p-1">
                  {frame.url ? (
                    <img src={frame.url} alt={frame.name} className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gray-200">
                      <span className="text-[11px] font-bold uppercase text-gray-700">{frame.name}</span>
                      <span className="text-[9px] font-mono text-gray-500 mt-1">LAYOUT: {frame.layoutStyle || 'SINGLE'}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1 pt-1.5 border-t-2 border-brutal-black">
                  <span className="font-bold text-xs uppercase truncate">
                    {frame.name}
                  </span>
                  <span className="bg-brutal-blue text-white text-[9px] font-bold px-2 py-0.5 uppercase border border-brutal-black shrink-0">
                    {frame.cutCount || 1}-CUT
                  </span>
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
          LANJUT KETUK NAMA →
        </button>
      </div>

    </div>
  );
}
