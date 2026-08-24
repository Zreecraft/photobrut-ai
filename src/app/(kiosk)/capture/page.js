'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';
import { useAppStore } from '@/store/useAppStore';

export default function CapturePage() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const totalShots = Number(currentSession.cutCount) || 1;

  const webcamRef = useRef(null);
  const [mode, setMode] = useState(1);
  const [countdown, setCountdown] = useState(null);
  const [capturedList, setCapturedList] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);

  // Countdown timer logic for multi-shot capture
  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      // Capture base64 screenshot from webcam for current shot
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          const nextList = [...capturedList, imageSrc];
          setCapturedList(nextList);

          if (nextList.length < totalShots) {
            // Prepare next shot after brief pause
            setTimeout(() => {
              setCountdown(3);
            }, 1200);
          } else {
            // All shots completed! Save to store and proceed to process canvas
            setSessionData({
              capturedImages: nextList,
              capturedImage: nextList[0],
            });
            setTimeout(() => {
              router.push('/proses');
            }, 500);
          }
        }
      }
      setCountdown(null);
    }
  }, [countdown, capturedList, totalShots, router, setSessionData]);

  const handleStartCapture = () => {
    if (countdown !== null || isCapturing) return;
    setCapturedList([]);
    setIsCapturing(true);
    setCountdown(3);
  };

  return (
    <div className="relative min-h-screen w-full bg-white flex flex-col md:flex-row overflow-hidden pt-20 md:pt-0">

      {/* ===== BACK BUTTON ===== */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-4 left-4 md:top-6 md:left-6 bg-white border-4 border-brutal-black px-4 py-2 font-black text-lg md:text-xl shadow-[4px_4px_0_0_#000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all z-50 flex items-center gap-2 cursor-pointer font-[family-name:var(--font-archivo)]"
      >
        ← KEMBALI
      </button>

      {/* ===== LEFT SIDEBAR (30%) ===== */}
      <div className="w-full md:w-[30%] bg-white border-r-0 md:border-r-4 border-b-4 md:border-b-0 border-brutal-black p-6 md:p-8 flex flex-col justify-between pt-16 md:pt-20">
        <div>
          {/* Mini terminal line */}
          <div className="flex items-center gap-1 mb-4 opacity-40">
            <div className="w-2 h-2 bg-brutal-black" />
            <div className="w-6 h-0.5 bg-brutal-black" />
            <div className="w-4 h-0.5 bg-brutal-black" />
          </div>

          {/* Giant Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] uppercase tracking-tight leading-[0.95] mb-4">
            BERSIAP<br />LAH!
          </h1>

          {/* Multi-cut Status Banner */}
          <div className="bg-brutal-yellow border-4 border-brutal-black p-3 mb-6 shadow-[4px_4px_0_0_#000]">
            <p className="text-xs font-black uppercase text-brutal-black">
              FRAME LAYOUT: {totalShots} LUBANG FOTO ({totalShots}-CUT)
            </p>
            <p className="text-[11px] font-bold text-gray-700 mt-0.5 uppercase">
              {capturedList.length < totalShots
                ? `Jepretan ${capturedList.length + 1} dari ${totalShots}`
                : 'Selesai Mengambil Foto!'}
            </p>
          </div>

          {/* Divider */}
          <div className="w-full h-1 bg-brutal-black mb-6" />

          {/* PILIH MODE */}
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-brutal-black inline-block" />
              PILIH MODE
            </h3>

            <div className="flex flex-col gap-3">
              {/* MODE 1 ORANG */}
              <button
                type="button"
                onClick={() => setMode(1)}
                className={`flex items-center justify-between w-full px-5 py-4 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none
                  ${mode === 1
                    ? 'bg-brutal-blue text-white shadow-[5px_5px_0_0_rgba(0,0,0,1)]'
                    : 'bg-white text-brutal-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)]'
                  }
                  active:translate-y-1 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}
              >
                <span className="text-sm md:text-base font-[family-name:var(--font-archivo)] uppercase tracking-wide">
                  MODE 1 ORANG
                </span>
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 20v-1a7 7 0 0114 0v1" />
                </svg>
              </button>

              {/* MODE 2 ORANG */}
              <button
                type="button"
                onClick={() => setMode(2)}
                className={`flex items-center justify-between w-full px-5 py-4 border-4 border-brutal-black text-left transition-all cursor-pointer rounded-none
                  ${mode === 2
                    ? 'bg-brutal-blue text-white shadow-[5px_5px_0_0_rgba(0,0,0,1)]'
                    : 'bg-white text-brutal-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)]'
                  }
                  active:translate-y-1 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}
              >
                <span className="text-sm md:text-base font-[family-name:var(--font-archivo)] uppercase tracking-wide">
                  MODE 2 ORANG
                </span>
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="9" cy="8" r="3.5" />
                  <circle cx="17" cy="8" r="3.5" />
                  <path d="M2 20v-1a6 6 0 0112 0v1" />
                  <path d="M16 20v-1a4 4 0 014-4" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom divider lines */}
        <div className="space-y-2 mt-4">
          <div className="w-full h-0.5 bg-brutal-black" />
          <div className="w-3/4 h-0.5 bg-brutal-black" />
        </div>
      </div>

      {/* ===== RIGHT VIEWFINDER (70%) ===== */}
      <div className="flex-1 relative p-3 md:p-4 flex flex-col">

        {/* Top bar - REC and icons */}
        <div className="flex items-center justify-between gap-3 mb-2 md:mb-3">
          <div className="flex items-center gap-2">
            <span className="bg-brutal-black text-brutal-yellow font-black text-xs px-3 py-1 border-2 border-brutal-black uppercase">
              SHOT {capturedList.length + (countdown !== null ? 1 : 0)} / {totalShots}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-brutal-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="5" width="20" height="14" rx="0" />
              <circle cx="12" cy="12" r="3" />
              <path d="M2 5l3-3h4l2 3" />
            </svg>
            <div className="flex items-center gap-2 border-2 border-brutal-black px-3 py-1 bg-white">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse-dot" />
              <span className="text-xs font-bold uppercase tracking-wider">REC</span>
            </div>
          </div>
        </div>

        {/* Viewfinder Box */}
        <div className="relative flex-1 bg-brutal-black border-4 border-brutal-black min-h-[400px] md:min-h-[500px] overflow-hidden">

          {/* REAL WEBCAM COMPONENT */}
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            mirrored={true}
            videoConstraints={{ facingMode: 'user' }}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Corner L-shapes */}
          <div className="crosshair-corner crosshair-tl z-10" />
          <div className="crosshair-corner crosshair-tr z-10" />
          <div className="crosshair-corner crosshair-bl z-10" />
          <div className="crosshair-corner crosshair-br z-10" />

          {/* REC // Timestamp - Top Left */}
          <div className="absolute top-4 left-4 z-10">
            <span className="text-white/80 text-[11px] font-mono uppercase tracking-wider bg-black/40 px-2 py-1 border border-white/20">
              SHOT #{capturedList.length + 1} OF {totalShots}
            </span>
          </div>

          {/* LIVE Badge - Top Right */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white border-2 border-brutal-black px-3 py-1">
            <div className="w-2 h-2 bg-red-500" />
            <span className="text-brutal-black text-[11px] font-bold uppercase tracking-wider">LIVE</span>
          </div>

          {/* Face Tracking Bounding Box Overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="relative">
              {/* Dashed outer bounding box */}
              <div className="w-48 h-56 md:w-56 md:h-64 border-2 border-dashed border-brutal-blue/80" />

              {/* Solid inner detection box */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3 w-28 h-28 md:w-32 md:h-32 border-3 border-brutal-blue bg-brutal-blue/15">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="w-4 h-0.5 bg-white/70 absolute -translate-x-1/2" />
                  <div className="h-4 w-0.5 bg-white/70 absolute -translate-y-1/2" />
                </div>
              </div>

              <div className="absolute top-4 left-4 w-6 h-6 bg-brutal-blue border-2 border-brutal-blue" />
            </div>
          </div>

          {/* COUNTDOWN OVERLAY */}
          {countdown !== null && (
            <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-xs flex flex-col items-center justify-center gap-4">
              <div className="bg-white border-4 border-brutal-black px-4 py-2 font-black text-xl uppercase shadow-[4px_4px_0_0_#000]">
                FOTO KE-{capturedList.length + 1} DARI {totalShots}
              </div>
              <div className="bg-brutal-yellow text-brutal-black border-6 md:border-8 border-brutal-black px-8 py-6 md:px-12 md:py-8 text-7xl md:text-9xl font-[family-name:var(--font-archivo)] font-black shadow-[10px_10px_0_0_#000] animate-bounce select-none">
                {countdown > 0 ? countdown : '📸'}
              </div>
            </div>
          )}

          {/* AMBIL FOTO Button - Bottom Right */}
          <div className="absolute bottom-4 right-4 z-20">
            <button
              type="button"
              onClick={handleStartCapture}
              disabled={countdown !== null}
              className="flex items-center gap-3 bg-brutal-blue text-white text-sm md:text-base font-[family-name:var(--font-archivo)] uppercase tracking-wide px-5 py-3 md:px-6 md:py-4 border-4 border-brutal-black shadow-[5px_5px_0_0_rgba(0,0,0,1)] hover:translate-y-0.5 hover:shadow-[3px_3px_0_0_rgba(0,0,0,1)] active:translate-y-1 active:shadow-[1px_1px_0_0_rgba(0,0,0,1)] transition-all rounded-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>
                {countdown !== null
                  ? `MENGAMBIL FOTO ${capturedList.length + 1}/${totalShots}...`
                  : `AMBIL ${totalShots} FOTO (3.. 2.. 1..)`}
              </span>
              <svg className="w-5 h-5 md:w-6 md:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <line x1="12" y1="2" x2="12" y2="5" />
                <line x1="12" y1="19" x2="12" y2="22" />
                <line x1="2" y1="12" x2="5" y2="12" />
                <line x1="19" y1="12" x2="22" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

