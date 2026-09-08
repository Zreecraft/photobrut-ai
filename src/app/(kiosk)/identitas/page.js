'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function IdentitasPage() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const category = currentSession.category || 'KARTUN 3D';
  const catLower = category.toLowerCase();

  // Smart face mode: tentukan opsi berdasarkan kategori
  const isProfesi = catLower.includes('profesi');
  const isKartun = catLower.includes('kartun') || catLower.includes('3d');
  const isTeknologi = catLower.includes('teknologi');

  // Default face mode berdasarkan kategori
  const defaultFaceMode = isProfesi ? 'asli' : (isKartun || isTeknologi ? '3d' : 'asli');

  const [visitorName, setVisitorName] = useState(currentSession.visitorName || '');
  const [faceMode, setFaceMode] = useState(currentSession.faceMode || defaultFaceMode);
  const [filterMode, setFilterMode] = useState(currentSession.filterMode || 'normal');
  const [error, setError] = useState(false);

  const handleNext = () => {
    if (!visitorName.trim()) {
      setError(true);
      return;
    }
    setError(false);
    setSessionData({
      visitorName: visitorName.trim(),
      faceMode,
      filterMode,
    });
    router.push('/capture');
  };

  return (
    <div className="relative min-h-screen w-full bg-white p-6 md:p-10 flex flex-col items-center pt-20 md:pt-24">

      {/* ===== BACK BUTTON ===== */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-6 left-6 bg-white border-4 border-brutal-black px-4 py-2 font-black text-xl shadow-[4px_4px_0_0_#000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all z-50 flex items-center gap-2 cursor-pointer font-[family-name:var(--font-archivo)]"
      >
        ← KEMBALI
      </button>

      {/* ===== HEADER - Rotated Grey Box ===== */}
      <div className="relative mt-2 mb-10 md:mb-14">
        <div className="bg-brutal-grey border-4 border-brutal-black px-8 py-5 shadow-[8px_8px_0_0_rgba(0,0,0,1)] -rotate-1">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] uppercase tracking-tight leading-none text-center">
            IDENTITAS & RENDER
          </h1>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="w-full max-w-5xl flex-1 flex flex-col gap-8">

        {/* ---- NAME INPUT SECTION ---- */}
        <div className="relative">
          {/* Yellow MANDATORY badge - sticking out top-right */}
          <div className="absolute -top-4 right-4 md:right-8 bg-brutal-yellow text-brutal-black text-[10px] md:text-xs font-[family-name:var(--font-archivo)] uppercase px-3 py-1.5 border-2 border-brutal-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] z-10">
            MANDATORY
          </div>

          <div className={`bg-white border-4 border-brutal-black p-6 md:p-8 shadow-[6px_6px_0_0_rgba(0,0,0,1)] transition-colors ${
            error ? 'border-red-600 bg-red-50/20' : ''
          }`}>
            <label className="block text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase mb-4 tracking-wide">
              MASUKKAN NAMA
            </label>
            <input
              type="text"
              value={visitorName}
              onChange={(e) => {
                setVisitorName(e.target.value);
                if (error && e.target.value.trim()) {
                  setError(false);
                }
              }}
              placeholder="KETIK_NAMA_ANDA_DI_SINI..."
              className={`w-full text-lg md:text-2xl font-bold p-4 md:p-5 border-4 bg-white focus:outline-none uppercase tracking-wide font-[family-name:var(--font-archivo)] rounded-none placeholder:text-gray-300 transition-colors ${
                error
                  ? 'border-red-600 bg-red-50 focus:bg-red-100'
                  : 'border-brutal-black focus:bg-brutal-yellow/20'
              }`}
            />

            {/* Error badge */}
            {error && (
              <div className="mt-4 inline-flex items-center gap-2 bg-red-500 text-white border-4 border-brutal-black px-4 py-2 font-black shadow-[4px_4px_0_0_#000] animate-bounce font-[family-name:var(--font-archivo)] uppercase text-sm md:text-base">
                ⚠️ NAMA WAJIB DIISI!
              </div>
            )}
          </div>
        </div>

        {/* ---- MODE WAJAH SECTION ---- */}
        <div>
          <h2 className="text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase mb-4 tracking-wide flex items-center gap-3">
            <span className="w-1.5 h-6 bg-brutal-blue inline-block" />
            MODE WAJAH
          </h2>

          <div className={`grid gap-6 ${!isProfesi ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            {/* WAJAH ASLI Card — tampil untuk PROFESI dan semua kategori */}
            <button
              type="button"
              onClick={() => setFaceMode('asli')}
              className={`relative p-6 md:p-8 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none
                ${faceMode === 'asli'
                  ? 'bg-brutal-blue text-white shadow-[8px_8px_0_0_rgba(0,0,0,1)]'
                  : 'bg-white text-brutal-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_rgba(0,0,0,1)]'
                }
                active:translate-y-1 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}
            >
              {/* Icon */}
              <div className={`w-16 h-16 border-4 mb-4 flex items-center justify-center ${faceMode === 'asli' ? 'border-white' : 'border-brutal-black'}`}>
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="8" r="5" />
                  <path d="M3 21v-2a7 7 0 0114 0v2" />
                </svg>
              </div>
              <h3 className="text-2xl md:text-3xl font-[family-name:var(--font-archivo)] uppercase tracking-wide">
                WAJAH ASLI
              </h3>
              <p className={`text-sm mt-2 uppercase tracking-wider ${faceMode === 'asli' ? 'text-white/70' : 'text-gray-500'}`}>
                {isProfesi
                  ? 'Wajah dipertahankan untuk tampilan profesi yang realistis'
                  : 'Wajah asli dipertahankan, hanya gaya visual yang berubah'}
              </p>
              {faceMode === 'asli' && (
                <div className="absolute top-3 right-3 bg-white text-brutal-blue text-[10px] font-bold uppercase px-2 py-1 border-2 border-brutal-black">
                  ACTIVE ✓
                </div>
              )}
            </button>

            {/* 3D TOTAL Card — tampil untuk KARTUN 3D dan TEKNOLOGI, SEMBUNYI untuk PROFESI */}
            {!isProfesi && (
              <button
                type="button"
                onClick={() => setFaceMode('3d')}
                className={`relative p-6 md:p-8 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none
                  ${faceMode === '3d'
                    ? 'bg-brutal-blue text-white shadow-[8px_8px_0_0_rgba(0,0,0,1)]'
                    : 'bg-white text-brutal-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[10px_10px_0_0_rgba(0,0,0,1)]'
                  }
                  active:translate-y-1 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}
              >
                {/* Icon */}
                <div className={`w-16 h-16 border-4 mb-4 flex items-center justify-center ${faceMode === '3d' ? 'border-white' : 'border-brutal-black'}`}>
                  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <h3 className="text-2xl md:text-3xl font-[family-name:var(--font-archivo)] uppercase tracking-wide">
                  3D TOTAL
                </h3>
                <p className={`text-sm mt-2 uppercase tracking-wider ${faceMode === '3d' ? 'text-white/70' : 'text-gray-500'}`}>
                  {isKartun
                    ? 'Wajah diubah menjadi karakter 3D Pixar/Ghibli'
                    : 'Seluruh wajah diubah menjadi model 3D sepenuhnya'}
                </p>
                {faceMode === '3d' && (
                  <div className="absolute top-3 right-3 bg-white text-brutal-blue text-[10px] font-bold uppercase px-2 py-1 border-2 border-brutal-black">
                    ACTIVE ✓
                  </div>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ---- FILTER WARNA FOTO SECTION ---- */}
        <div>
          <h2 className="text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase mb-4 tracking-wide flex items-center gap-3">
            <span className="w-1.5 h-6 bg-brutal-yellow inline-block" />
            FILTER WARNA FOTO
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { id: 'normal', name: 'COLOR ASLI', desc: 'Full Color Standard' },
              { id: 'monochrome', name: 'HITAM PUTIH', desc: 'Classic B&W' },
              { id: 'sepia', name: 'SEPIA VINTAGE', desc: 'Warm Classic Tone' },
              { id: 'vintage', name: 'SOFT RETRO', desc: 'High Contrast Glow' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`p-4 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none relative flex flex-col justify-between ${
                  filterMode === f.id
                    ? 'bg-brutal-yellow text-brutal-black shadow-[6px_6px_0_0_#000] -translate-y-1'
                    : 'bg-white text-brutal-black shadow-[4px_4px_0_0_#000] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000]'
                }`}
              >
                {filterMode === f.id && (
                  <div className="absolute top-2 right-2 bg-brutal-black text-brutal-yellow text-[9px] font-black px-1.5 py-0.5 uppercase">
                    ACTIVE ✓
                  </div>
                )}
                <div>
                  <h4 className="font-black text-base md:text-lg font-[family-name:var(--font-archivo)] uppercase leading-tight">
                    {f.name}
                  </h4>
                  <p className="text-[11px] font-bold text-gray-600 uppercase mt-1">
                    {f.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ACTION ===== */}
      <div className="w-full max-w-5xl flex justify-center mt-8 mb-4">
        <button
          type="button"
          onClick={handleNext}
          className="bg-brutal-blue text-white text-lg md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide px-10 py-5 border-4 border-brutal-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[4px_4px_0_0_rgba(0,0,0,1)] active:translate-y-2 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all rounded-none cursor-pointer"
        >
          SIMPAN KONFIGURASI →
        </button>
      </div>
    </div>
  );
}
