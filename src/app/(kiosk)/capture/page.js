'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';
import { useAppStore } from '@/store/useAppStore';
import { playBeep, playShutter } from '@/utils/audioEffects';

export default function CapturePage() {
  const router = useRouter();
  const currentSession = useAppStore((state) => state.currentSession);
  const setSessionData = useAppStore((state) => state.setSessionData);

  const totalShots = Number(currentSession.cutCount) || 1;

  const webcamRef = useRef(null);
  const [countdown, setCountdown] = useState(null);
  const [capturedList, setCapturedList] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      playBeep(880, 0.12);
      const timer = setTimeout(() => {
        setCountdown((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      playShutter();
      setShowFlash(true);
      setTimeout(() => setShowFlash(false), 200);

      if (webcamRef.current) {
        const rawSrc = webcamRef.current.getScreenshot();
        if (rawSrc) {
          const isLandscapeFrame = currentSession.frameOrientation === 'landscape';
          const targetW = isLandscapeFrame ? 960 : 720;
          const targetH = isLandscapeFrame ? 720 : 960;
          const img = new Image();
          img.onload = () => {
            const cvs = document.createElement('canvas');
            cvs.width = targetW;
            cvs.height = targetH;
            const ctx = cvs.getContext('2d');
            const srcRatio = img.width / img.height;
            const tgtRatio = targetW / targetH;
            let sx, sy, sw, sh;
            if (srcRatio > tgtRatio) {
              sh = img.height;
              sw = img.height * tgtRatio;
              sx = (img.width - sw) / 2;
              sy = 0;
            } else {
              sw = img.width;
              sh = img.width / tgtRatio;
              sx = 0;
              sy = (img.height - sh) / 2;
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
            const resizedSrc = cvs.toDataURL('image/jpeg', 0.92);

            setSessionData({ capturedWidth: targetW, capturedHeight: targetH });

            const nextList = [...capturedList, resizedSrc];
            setCapturedList(nextList);

            if (nextList.length < totalShots) {
              setTimeout(() => setCountdown(3), 1200);
            } else {
              setSessionData({
                capturedImages: nextList,
                capturedImage: nextList[0],
                capturedWidth: targetW,
                capturedHeight: targetH,
              });
              setTimeout(() => router.push('/proses'), 500);
            }
          };
          img.onerror = () => {
            const nextList = [...capturedList, rawSrc];
            setCapturedList(nextList);
            if (nextList.length < totalShots) {
              setTimeout(() => setCountdown(3), 1200);
            } else {
              setSessionData({ capturedImages: nextList, capturedImage: nextList[0] });
              setTimeout(() => router.push('/proses'), 500);
            }
          };
          img.src = rawSrc;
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
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* FULL-SCREEN WEBCAM */}
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        screenshotQuality={0.92}
        mirrored={true}
        videoConstraints={{
          facingMode: 'user',
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* FLASH OVERLAY */}
      {showFlash && (
        <div className="absolute inset-0 bg-white z-50 pointer-events-none" />
      )}

      {/* SHOT COUNTER - TOP LEFT */}
      <div className="absolute top-4 left-4 z-20">
        <span className="bg-black/60 text-white text-sm font-bold px-3 py-1.5 border border-white/20 backdrop-blur-sm">
          SHOT {capturedList.length + (countdown !== null ? 1 : 0)} / {totalShots}
        </span>
      </div>

      {/* BACK BUTTON - TOP RIGHT */}
      <button
        type="button"
        onClick={() => router.back()}
        className="absolute top-4 right-4 z-20 bg-black/60 text-white text-sm font-bold px-3 py-1.5 border border-white/20 backdrop-blur-sm cursor-pointer hover:bg-black/80 transition"
      >
        ← KEMBALI
      </button>

      {/* COUNTDOWN OVERLAY */}
      {countdown !== null && (
        <div className="absolute inset-0 z-30 bg-black/50 flex flex-col items-center justify-center gap-4">
          <div className="bg-white border-4 border-brutal-black px-4 py-2 font-black text-xl uppercase shadow-[4px_4px_0_0_#000]">
            FOTO KE-{capturedList.length + 1} DARI {totalShots}
          </div>
          <div className="bg-brutal-yellow text-brutal-black border-6 md:border-8 border-brutal-black px-8 py-6 md:px-12 md:py-8 text-7xl md:text-9xl font-[family-name:var(--font-archivo)] font-black shadow-[10px_10px_0_0_#000] animate-bounce select-none">
            {countdown > 0 ? countdown : '📸'}
          </div>
        </div>
      )}

      {/* CAPTURE BUTTON - BOTTOM CENTER */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
        <button
          type="button"
          onClick={handleStartCapture}
          disabled={countdown !== null}
          className="flex items-center gap-3 bg-brutal-blue text-white text-lg font-[family-name:var(--font-archivo)] uppercase tracking-wide px-8 py-4 border-4 border-brutal-black shadow-[5px_5px_0_0_rgba(0,0,0,1)] hover:translate-y-0.5 hover:shadow-[3px_3px_0_0_rgba(0,0,0,1)] active:translate-y-1 active:shadow-[1px_1px_0_0_rgba(0,0,0,1)] transition-all rounded-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>
            {countdown !== null
              ? `MENGAMBIL FOTO ${capturedList.length + 1}/${totalShots}...`
              : `AMBIL ${totalShots} FOTO (3.. 2.. 1..)`}
          </span>
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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
  );
}
