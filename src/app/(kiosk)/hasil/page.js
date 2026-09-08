'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Printer, Clock, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { QRCodeCanvas } from 'qrcode.react';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';  

export default function HasilPage() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const history = useAppStore((state) => state.history);
  const clearSession = useAppStore((state) => state.clearSession);

  const [autoResetTimer, setAutoResetTimer] = useState(60);
  const [sessionStorageImage, setSessionStorageImage] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [isLandscape, setIsLandscape] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  // Foto original (sebelum AI generate)
  const originalImage = currentSession.capturedImage || (currentSession.capturedImages && currentSession.capturedImages[0]);

  const resultImage =
    currentSession.finalResultImage ||
    sessionStorageImage ||
    currentSession.capturedImage ||
    (currentSession.capturedImages && currentSession.capturedImages[0]) ||
    (history.length > 0 ? history[0].imageUrl : null);

  // Deteksi orientasi gambar dari session atau dari gambar itu sendiri
  useEffect(() => {
    // Cek dari session dulu
    if (currentSession.frameOrientation === 'landscape') {
      setIsLandscape(true);
      return;
    }

    // Kalau ga ada di session, deteksi dari gambar
    if (resultImage) {
      const img = new Image();
      img.onload = () => {
        setIsLandscape(img.naturalWidth > img.naturalHeight);
      };
      img.src = resultImage;
    }
  }, [currentSession.frameOrientation, resultImage]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('photobrut_last_result');
        if (stored) setSessionStorageImage(stored);
      } catch (e) {}

      // Detect IP address untuk QR code (supaya HP bisa akses)
      const hostname = window.location.hostname;
      let origin = window.location.origin;

      // Kalau localhost, detect IP via WebRTC
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        try {
          const pc = new RTCPeerConnection({ iceServers: [] });
          pc.createDataChannel('');
          pc.createOffer().then((offer) => pc.setLocalDescription(offer));
          pc.onicecandidate = (event) => {
            if (event.candidate) {
              const ip = event.candidate.candidate.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
              if (ip && !ip[1].startsWith('127.')) {
                origin = `http://${ip[1]}:3000`;
                console.log('[QR] Detected IP:', ip[1]);
              }
              pc.close();
            }
          };
          // Timeout fallback
          setTimeout(() => pc.close(), 2000);
        } catch (e) {
          console.log('[QR] WebRTC detection failed:', e.message);
        }
      }

      const recId = currentSession.recordId || sessionStorage.getItem('photobrut_last_record_id') || 'guest';
      setDownloadUrl(`${origin}/download/${recId}`);
    }
  }, [currentSession.recordId]);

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
    const imageToDownload =
      resultImage ||
      'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200"><rect width="800" height="1200" fill="%230336FF"/><text x="400" y="600" fill="white" font-size="48" font-family="sans-serif" text-anchor="middle">PHOTOBRUT AI RESULT</text></svg>';

    const downloadLink = document.createElement('a');
    downloadLink.href = imageToDownload;
    downloadLink.download = `photobrut-${(currentSession.visitorName || 'result').toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-brutal-grey flex flex-col items-center p-6 md:p-10">

      {/* ===== TOP AUTO-RESET TIMER BADGE ===== */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 bg-brutal-black text-white px-4 py-2 border-2 border-brutal-black shadow-[4px_4px_0_0_#FFD000] flex items-center gap-2 text-xs md:text-sm font-[family-name:var(--font-archivo)] uppercase font-bold z-50">
        <Clock className="w-4 h-4 text-brutal-yellow animate-pulse" />
        <span>AUTO-RESET: {autoResetTimer}S</span>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="w-full max-w-6xl flex-1 flex flex-col items-center justify-center gap-6 py-4">

        {/* ---- Generated Image ---- */}
        <div className="relative w-full">
          {/* Yellow HASIL GENERATE Badge */}
          <div className="absolute -top-3 -left-2 md:-top-4 md:-left-3 bg-brutal-yellow text-brutal-black text-[10px] md:text-sm font-[family-name:var(--font-archivo)] uppercase px-3 py-1.5 md:px-4 md:py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] z-20">
              HASIL GENERATE: {currentSession.visitorName || 'PENGUNJUNG'}
          </div>

          {/* Image Container */}
          <div className="relative bg-white border-4 border-brutal-black shadow-[10px_10px_0_0_rgba(0,0,0,1)] p-3 md:p-4">
            <div className={`w-full border-4 border-brutal-black bg-brutal-grey flex items-center justify-center relative overflow-hidden ${
              isLandscape ? 'aspect-video' : 'aspect-[3/4]'
            }`}>
              {/* Watermarks */}
              <div className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400 z-10">
                PHOTOBRUT // {currentSession.visitorName || 'GUEST'}
              </div>
              <div className="absolute bottom-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400 z-10">
                TEMA: {currentSession.theme || 'CUSTOM'}
              </div>

              {/* Final Image */}
              {resultImage ? (
                <img
                  src={resultImage}
                  alt="Hasil Composition Visitor"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <p className="text-sm font-bold">TIDAK ADA GAMBAR</p>
                </div>
              )}
            </div>

            {/* Sub-info banner */}
            <div className="mt-3 pt-2 border-t-2 border-brutal-black flex items-center justify-between text-xs font-[family-name:var(--font-archivo)] uppercase">
              <span>VISITOR: <strong className="text-brutal-blue">{currentSession.visitorName || 'PENGUNJUNG'}</strong></span>
              <span>MODE: <strong>{currentSession.faceMode === '3d' ? '3D TOTAL' : 'WAJAH ASLI'}</strong></span>
            </div>

            {/* Before/After Toggle */}
            {originalImage && resultImage && originalImage !== resultImage && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowComparison(!showComparison)}
                  className="w-full flex items-center justify-center gap-2 bg-brutal-black text-white py-2 text-xs font-bold uppercase border-2 border-brutal-black hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  {showComparison ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showComparison ? 'Sembunyikan Perbandingan' : 'Lihat Before / After'}
                </button>
              </div>
            )}

            {/* Before/After Slider */}
            {showComparison && originalImage && resultImage && (
              <div className="mt-3 border-4 border-brutal-black">
                <BeforeAfterSlider
                  beforeImage={originalImage}
                  afterImage={resultImage}
                  className="aspect-[3/4]"
                />
              </div>
            )}
          </div>
        </div>

        {/* ---- QR Code Section ---- */}
        <div className="w-full max-w-sm flex flex-col gap-4 items-center">
          {/* PINDAI SEKARANG header */}
          <div className="w-full bg-brutal-purple border-4 border-brutal-black px-6 py-4 text-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-archivo)] uppercase tracking-tight">
              PINDAI SEKARANG
            </h2>
          </div>

          {/* QR Code Box */}
          <div className="w-full bg-white border-4 border-brutal-black p-5 flex flex-col items-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            <div className="w-full flex items-center gap-1 mb-3 pb-2 border-b-2 border-gray-200">
              <span className="text-[9px] font-mono uppercase tracking-wider text-gray-400">PHOTOBRUT</span>
              <div className="flex-1" />
              <div className="w-2 h-2 border border-gray-300" />
              <div className="w-2 h-2 border border-gray-300" />
              <div className="w-2 h-2 bg-brutal-black" />
            </div>

            <div className="w-40 h-40 bg-white border-4 border-brutal-black flex items-center justify-center mb-3 relative p-2">
              <QRCodeCanvas 
                value={downloadUrl || 'https://photobrut-ai.com'}
                size={140}
                bgColor={"#ffffff"}
                fgColor={"#000000"}
                imageSettings={{
                  src: '/photobrut-logo.svg',
                  height: 24,
                  width: 24,
                  excavate: true,
                }}
              />
              <div className="absolute top-1 left-1 w-5 h-5 border-2 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 bg-brutal-black" />
              </div>
              <div className="absolute top-1 right-1 w-5 h-5 border-2 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 bg-brutal-black" />
              </div>
              <div className="absolute bottom-1 left-1 w-5 h-5 border-2 border-brutal-black bg-white flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 bg-brutal-black" />
              </div>
            </div>

            {/* Logo & Info */}
            <div className="text-center mb-2">
              <p className="text-sm font-bold text-gray-800 font-[family-name:var(--font-archivo)]">PHOTOBRUT <span className="text-[#0024C1]">AI</span></p>
              <p className="text-[10px] text-gray-400">Scan untuk lihat foto Anda</p>
            </div>

            {/* URL Display */}
            {downloadUrl && (
              <div className="w-full bg-gray-100 border border-gray-200 rounded px-2 py-1.5 text-center mb-2">
                <p className="text-[9px] font-mono text-gray-500 break-all">{downloadUrl}</p>
              </div>
            )}

            <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
              SCAN CODE FOR ASSET ACCESS
            </p>
          </div>

          <div className="terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            SCAN TO DOWNLOAD HD FILE
          </div>
        </div>
      </div>

      {/* ===== BOTTOM ACTION ===== */}
      <div className="w-full max-w-xl flex flex-col sm:flex-row justify-center items-center gap-4 mt-6 mb-4">
        <button
          type="button"
          onClick={handlePrint}
          className="bg-[#FFD000] text-brutal-black text-lg md:text-xl font-[family-name:var(--font-archivo)] font-black uppercase tracking-wide px-8 py-5 border-4 border-brutal-black shadow-[6px_6px_0_0_#000] hover:translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-2 active:shadow-[1px_1px_0_0_#000] transition-all rounded-none cursor-pointer flex items-center gap-3"
        >
          <Printer className="w-6 h-6" />
          <span>CETAK FOTO</span>
        </button>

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
