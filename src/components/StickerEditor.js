'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { Sparkles, Trash2, ArrowRight, Type, Smile, RotateCw, Plus, Check } from 'lucide-react';

const PRESET_STICKERS = [
  { id: 'stk_brutal', text: 'PHOTOBRUT', bg: '#FFD000', color: '#000000' },
  { id: 'stk_approved', text: '★ APPROVED ★', bg: '#0336FF', color: '#FFFFFF' },
  { id: 'stk_100', text: '100% REAL', bg: '#FF003C', color: '#FFFFFF' },
  { id: 'stk_vip', text: 'VIP GUEST', bg: '#000000', color: '#FFD000' },
  { id: 'stk_super', text: 'SUPER SHOT', bg: '#00E676', color: '#000000' },
  { id: 'stk_cool', text: 'NO FILTER', bg: '#9C27B0', color: '#FFFFFF' },
];

export default function StickerEditor() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [customText, setCustomText] = useState('');
  const [selectedColor, setSelectedColor] = useState('#FFD000');
  const [stickers, setStickers] = useState([]);
  const canvasRef = useRef(null);

  const photos = currentSession.capturedImages && currentSession.capturedImages.length > 0
    ? currentSession.capturedImages
    : (currentSession.capturedImage ? [currentSession.capturedImage] : []);

  const activePhoto = photos[activePhotoIndex] || null;

  // Add sticker to canvas state
  const handleAddSticker = (preset) => {
    const textToUse = preset ? preset.text : (customText.trim() || 'PHOTOBRUT');
    const bgColor = preset ? preset.bg : selectedColor;
    const textColor = preset ? preset.color : (selectedColor === '#FFFFFF' || selectedColor === '#FFD000' ? '#000000' : '#FFFFFF');

    const newSticker = {
      id: Date.now().toString(),
      text: textToUse,
      bg: bgColor,
      color: textColor,
      x: 100 + (stickers.length * 20) % 200,
      y: 150 + (stickers.length * 30) % 200,
      rotation: (Math.random() - 0.5) * 20, // -10 to 10 deg
      scale: 1,
    };

    setStickers((prev) => [...prev, newSticker]);
    if (!preset) setCustomText('');
  };

  const handleClearStickers = () => {
    setStickers([]);
  };

  const handleProceed = () => {
    if (stickers.length === 0 || !activePhoto) {
      router.push('/proses');
      return;
    }

    // Bake stickers onto active canvas photo
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 1066;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        router.push('/proses');
        return;
      }

      // Draw base photo
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Scale factors from screen preview to full res image
      const previewWidth = 400;
      const previewHeight = 533;
      const scaleX = canvas.width / previewWidth;
      const scaleY = canvas.height / previewHeight;

      // Draw each sticker
      stickers.forEach((stk) => {
        ctx.save();
        const posX = stk.x * scaleX;
        const posY = stk.y * scaleY;

        ctx.translate(posX, posY);
        ctx.rotate((stk.rotation * Math.PI) / 180);

        ctx.font = 'bold 36px sans-serif';
        const textMetrics = ctx.measureText(stk.text);
        const paddingX = 24;
        const paddingY = 16;
        const boxWidth = textMetrics.width + paddingX * 2;
        const boxHeight = 54;

        // Background box with neo-brutalist border
        ctx.fillStyle = stk.bg;
        ctx.fillRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#000000';
        ctx.strokeRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);

        // Text
        ctx.fillStyle = stk.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stk.text, 0, 2);

        ctx.restore();
      });

      const decoratedPhoto = canvas.toDataURL('image/jpeg', 0.95);
      const updatedPhotos = [...photos];
      updatedPhotos[activePhotoIndex] = decoratedPhoto;

      setSessionData({
        capturedImages: updatedPhotos,
        capturedImage: updatedPhotos[0],
      });

      router.push('/proses');
    };
    img.src = activePhoto;
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col md:flex-row font-[family-name:var(--font-archivo)] overflow-hidden">
      
      {/* LEFT SIDEBAR: CONTROLS & STICKERS */}
      <div className="w-full md:w-[360px] lg:w-[400px] bg-brutal-grey border-b-4 md:border-b-0 md:border-r-4 border-brutal-black p-6 flex flex-col justify-between overflow-y-auto">
        <div>
          {/* Header */}
          <div className="bg-brutal-yellow border-3 border-brutal-black p-3 mb-6 shadow-[4px_4px_0_0_#000]">
            <h1 className="text-xl font-black uppercase text-brutal-black tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brutal-blue" />
              DEKORASI STIKER
            </h1>
            <p className="text-[11px] font-mono font-bold text-gray-700 mt-0.5">
              TAMBAHKAN CAP NEO-BRUTALIST SEBELUM DICETAK
            </p>
          </div>

          {/* Preset Stickers */}
          <div className="mb-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 mb-2">
              PILIH STIKER BRUTALIST
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_STICKERS.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => handleAddSticker(stk)}
                  style={{ backgroundColor: stk.bg, color: stk.color }}
                  className="p-2.5 text-xs font-black uppercase border-3 border-brutal-black shadow-[3px_3px_0_0_#000] hover:translate-y-0.5 active:translate-y-1 transition-all text-center cursor-pointer truncate"
                >
                  {stk.text}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Text Sticker */}
          <div className="mb-6 bg-white p-3 border-3 border-brutal-black shadow-[3px_3px_0_0_#000]">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 mb-2">
              BUAT TEKS CUSTOM
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Tulis kata di sini..."
                className="flex-1 p-2 text-xs font-bold border-2 border-brutal-black uppercase focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleAddSticker(null)}
                className="bg-brutal-blue text-white px-3 py-2 text-xs font-black border-2 border-brutal-black shadow-[2px_2px_0_0_#000] cursor-pointer hover:bg-blue-800"
              >
                + ADD
              </button>
            </div>

            {/* Color selector */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase">WARNA:</span>
              {['#FFD000', '#0336FF', '#FF003C', '#FFFFFF', '#00E676', '#000000'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 border-2 border-brutal-black cursor-pointer ${
                    selectedColor === c ? 'ring-2 ring-black scale-110' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Photos selector if multi-shot */}
          {photos.length > 1 && (
            <div className="mb-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 mb-2">
                PILIH FOTO UNTUK DIHIAS ({activePhotoIndex + 1}/{photos.length})
              </label>
              <div className="flex gap-2">
                {photos.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-14 h-16 border-2 border-brutal-black overflow-hidden relative ${
                      activePhotoIndex === idx ? 'ring-4 ring-brutal-yellow' : 'opacity-60'
                    }`}
                  >
                    <img src={img} alt={`Shot ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Clear & Action buttons */}
        <div className="pt-4 border-t-3 border-brutal-black flex flex-col gap-2">
          {stickers.length > 0 && (
            <button
              type="button"
              onClick={handleClearStickers}
              className="bg-red-100 text-red-700 p-2.5 text-xs font-bold uppercase border-2 border-brutal-black flex items-center justify-center gap-1.5 cursor-pointer hover:bg-red-200"
            >
              <Trash2 className="w-4 h-4" />
              <span>HAPUS SEMUA STIKER ({stickers.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleProceed}
            className="bg-[#FFD000] text-brutal-black p-4 text-sm font-black uppercase tracking-wider border-3 border-brutal-black shadow-[4px_4px_0_0_#000] hover:translate-y-0.5 active:translate-y-1 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>LANJUT PROSES CETAK</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* RIGHT PREVIEW WORKSPACE */}
      <div className="flex-1 bg-white p-6 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="text-center mb-4">
          <span className="terminal-badge shadow-[3px_3px_0_0_#000]">
            PRATINJAU STIKER INTERAKTIF
          </span>
        </div>

        {/* Interactive Canvas Box */}
        <div className="relative w-full max-w-[400px] h-[533px] border-4 border-brutal-black shadow-[8px_8px_0_0_#000] bg-black overflow-hidden select-none">
          {activePhoto ? (
            <img
              src={activePhoto}
              alt="Photo preview"
              className="w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white text-xs font-mono uppercase">
              NO PHOTO AVAILABLE
            </div>
          )}

          {/* Rendered Interactive Stickers Overlay */}
          {stickers.map((stk) => (
            <div
              key={stk.id}
              style={{
                top: `${stk.y}px`,
                left: `${stk.x}px`,
                backgroundColor: stk.bg,
                color: stk.color,
                transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
              }}
              className="absolute px-4 py-2 border-3 border-brutal-black font-black uppercase text-sm shadow-[3px_3px_0_0_#000] cursor-move z-30 flex items-center gap-1 group"
            >
              <span>{stk.text}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setStickers((prev) => prev.filter((s) => s.id !== stk.id));
                }}
                className="ml-1 opacity-0 group-hover:opacity-100 bg-black text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <p className="text-[11px] font-mono text-gray-500 uppercase mt-4 text-center">
          *Klik stiker di sidebar untuk menambahkan ke foto.
        </p>
      </div>
    </div>
  );
}
