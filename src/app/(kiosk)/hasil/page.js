'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Printer, Clock } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { QRCodeCanvas } from 'qrcode.react';  

export default function HasilPage() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const history = useAppStore((state) => state.history);
  const clearSession = useAppStore((state) => state.clearSession);

  const [autoResetTimer, setAutoResetTimer] = useState(60);
  const [sessionStorageImage, setSessionStorageImage] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('photobrut_last_result');
        if (stored) setSessionStorageImage(stored);
      } catch (e) {}

      const origin = window.location.origin;
      const recId = currentSession.recordId || sessionStorage.getItem('photobrut_last_record_id') || 'guest';
      setDownloadUrl(`${origin}/download/${recId}`);
    }
  }, [currentSession.recordId]);

  const resultImage =
    currentSession.finalResultImage ||
    sessionStorageImage ||
    currentSession.capturedImage ||
    (currentSession.capturedImages && currentSession.capturedImages[0]) ||
    (history.length > 0 ? history[0].imageUrl : null);

  const handleFinish = () => {
    clearSession();
    router.push('/');
  };

  // 60-Second Auto Reset Timer for Kiosk Idle Safety
  useEffect(() => {
    if (autoResetTimer > 0) {
      const timer = setTimeout(() => {
        setAutoResetTimer((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (autoResetTimer === 0) {
      handleFinish();
    }
  }, [autoResetTimer]);

  const handlePrint = () => {
    // 1. Programmatically trigger download of final result image or fallback graphic
    const imageToDownload =
      resultImage ||
      'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200"><rect width="800" height="1200" fill="%230336FF"/><text x="400" y="600" fill="white" font-size="48" font-family="sans-serif" text-anchor="middle">PHOTOBRUT AI RESULT</text></svg>';

    const downloadLink = document.createElement('a');
    downloadLink.href = imageToDownload;
    downloadLink.download = `photobrut-${(currentSession.visitorName || 'result').toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    // 2. Trigger browser print dialog for photobooth experience
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-brutal-grey flex flex-col items-center justify-center p-6 md:p-10">

      {/* ===== TOP AUTO-RESET TIMER BADGE ===== */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 bg-brutal-black text-white px-4 py-2 border-2 border-brutal-black shadow-[4px_4px_0_0_#FFD000] flex items-center gap-2 text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase font-bold z-50">
        <Clock className="w-4 h-4 text-brutal-yellow animate-pulse" />
        <span>AUTO-RESET: {autoResetTimer}S</span>
      </div>

      {/* ===== MAIN CONTENT - Side by Side ===== */}
      <div className="w-full max-w-6xl flex flex-col md:flex-row gap-6 md:gap-8 flex-1 items-stretch py-4">

        {/* ---- LEFT: Generated Image ---- */}
        <div className="flex-1 relative">
            {/* Yellow HASIL GENERATE Badge - overlapping top-left */}
          <div className="absolute -top-3 -left-2 md:-top-4 md:-left-3 bg-brutal-yellow text-brutal-black text-[10px] md:text-sm font-[family-name:var(--font-archivo)] uppercase px-3 py-1.5 md:px-4 md:py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] z-20">
              HASIL GENERATE: {currentSession.visitorName || 'PENGUNJUNG'}
            </div>

          {/* Image Container with layered borders */}
          <div className="relative bg-white border-4 border-brutal-black shadow-[10px_10px_0_0_rgba(0,0,0,1)] p-3 md:p-4 h-full flex flex-col">
            {/* Inner frame */}
            <div className="w-full h-full min-h-[350px] md:min-h-[450px] border-4 border-brutal-black bg-brutal-grey flex items-center justify-center relative overflow-hidden flex-1">
              {/* PHOTOBRUT watermark */}
              <div className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400 z-10">
                PHOTOBRUT // {currentSession.visitorName || 'GUEST'}
              </div>
              <div className="absolute bottom-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400 z-10">
                TEMA: {currentSession.theme || 'CUSTOM'}
              </div>

              {/* Final Composition Image or Fallback */}
                {resultImage ? (
                  <img
                    src={resultImage}
                    alt="Hasil Composition Visitor"
                  className="w-full h-full object-contain"
                  />
                ) : (
                <div className="relative w-4/5 h-4/5 flex items-center justify-center">
                  <div className="absolute w-40 h-40 bg-brutal-blue rotate-12 -top-4 -left-4 opacity-80" />
                  <div className="absolute w-32 h-32 bg-brutal-blue -rotate-6 bottom-8 right-4 opacity-70" />
                  <div className="absolute w-24 h-24 bg-brutal-blue rotate-45 top-12 right-12 opacity-60" />
                  <div className="absolute w-36 h-36 bg-brutal-black rounded-full bottom-4 left-8" />
                  <div className="absolute w-full h-1 bg-brutal-black rotate-[30deg] top-1/3" />
                  <div className="absolute w-full h-1.5 bg-brutal-black -rotate-[20deg] top-1/2" />
                  <div className="absolute w-3/4 h-0.5 bg-brutal-black rotate-[60deg] bottom-1/3" />
                  <div className="absolute top-2 right-2 w-20 h-20 opacity-20">
                    <div className="w-full h-full" style={{
                      backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)',
                      backgroundSize: '8px 8px'
                    }} />
                  </div>
                  <div className="absolute bottom-2 right-2 flex flex-col gap-0.5 opacity-40">
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                  </div>
                  </div>
                )}
              </div>

              {/* Sub-info banner */}
            <div className="mt-3 pt-2 border-t-2 border-brutal-black flex items-center justify-between text-xs font-[family-name:var(--font-archivo)] uppercase">
                <span>VISITOR: <strong className="text-brutal-blue">{currentSession.visitorName || 'PENGUNJUNG'}</strong></span>
                <span>MODE: <strong>{currentSession.faceMode === '3d' ? '3D TOTAL' : 'WAJAH ASLI'}</strong></span>
              </div>
            </div>
          </div>

        {/* ---- RIGHT: QR Code Section ---- */}
        <div className="w-full md:w-[40%] flex flex-col gap-6 justify-center">
          {/* PINDAI SEKARANG header */}
          <div className="bg-brutal-purple border-4 border-brutal-black px-6 py-5 text-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-[family-name:var(--font-archivo)] uppercase tracking-tight">
              PINDAI SEKARANG
            </h2>
          </div>

          {/* QR Code Box */}
          <div className="bg-white border-4 border-brutal-black p-6 md:p-8 flex flex-col items-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            {/* Mini window chrome */}
            <div className="w-full flex items-center gap-1 mb-3 pb-2 border-b-2 border-gray-200">
              <span className="text-[9px] font-mono uppercase tracking-wider text-gray-400">PHOTOBRUT</span>
              <div className="flex-1" />
              <div className="w-2 h-2 border border-gray-300" />
              <div className="w-2 h-2 border border-gray-300" />
              <div className="w-2 h-2 bg-brutal-black" />
            </div>

            {/* QR Code */}
            <div className="w-40 h-40 md:w-48 md:h-48 bg-white border-4 border-brutal-black flex items-center justify-center mb-4 relative p-2">
              <QRCodeCanvas 
                value={downloadUrl || 'https://photobrut-ai.com'}
                size={140}
                bgColor={"#ffffff"}
                fgColor={"#000000"}
              />

              {/* Corner markers */}
              <div className="absolute top-1 left-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-2 h-2 bg-brutal-black" />
              </div>
              <div className="absolute top-1 right-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-2 h-2 bg-brutal-black" />
              </div>
              <div className="absolute bottom-1 left-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-2 h-2 bg-brutal-black" />
              </div>
            </div>

            <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400 text-center">
              SCAN CODE FOR ASSET ACCESS
            </p>
          </div>

          {/* Scan to download label */}
          <div className="terminal-badge self-center shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            SCAN TO DOWNLOAD HD FILE
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ACTION ===== */}
      <div className="w-full flex flex-col sm:flex-row justify-center items-center gap-4 mt-6 mb-4">
        {/* CETAK FOTO Button */}
        <button
          type="button"
          onClick={handlePrint}
          className="bg-[#FFD000] text-brutal-black text-lg md:text-xl font-[family-name:var(--font-archivo)] font-black uppercase tracking-wide px-8 py-5 border-4 border-brutal-black shadow-[6px_6px_0_0_#000] hover:translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-2 active:shadow-[1px_1px_0_0_#000] transition-all rounded-none cursor-pointer flex items-center gap-3"
        >
          <Printer className="w-6 h-6" />
          <span>CETAK FOTO</span>
        </button>

        {/* SELESAI Button */}
        <button
          type="button"
          onClick={handleFinish}
          className="bg-brutal-black text-white text-lg md:text-xl font-[family-name:var(--font-archivo)] uppercase tracking-wide px-10 py-5 border-4 border-brutal-black shadow-[6px_6px_0_0_rgba(0,0,0,0.3)] hover:translate-y-1 hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.3)] active:translate-y-2 active:shadow-[1px_1px_0_0_rgba(0,0,0,0.3)] transition-all rounded-none cursor-pointer"
        >
          SELESAI KEMBALI KE AWAL →
        </button>
      </div>
    </div>
  );
}