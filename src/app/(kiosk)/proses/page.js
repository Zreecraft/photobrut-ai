'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { detectPngHoles } from '@/utils/frameDetector';
import { uploadResultImage, saveSessionRecord } from '@/app/lib/supabase';

export default function ProsesPage() {
  const router = useRouter();
  const canvasRef = useRef(null);
  const setSessionData = useAppStore((state) => state.setSessionData);
  const addHistoryRecord = useAppStore((state) => state.addHistoryRecord);
  const currentSession = useAppStore((state) => state.currentSession);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // 1. Progress Bar Animation
    const interval = setInterval(() => {
      setProgress((old) => {
        if (old >= 90) return 90;
        return old + 15;
      });
    }, 300);

    // 2. Perform HTML5 Canvas image composition
    const timer = setTimeout(() => {
      processComposition();
    }, 1200);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  const processComposition = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let rawPhotos = (currentSession.capturedImages && currentSession.capturedImages.length > 0)
      ? currentSession.capturedImages
      : (currentSession.capturedImage ? [currentSession.capturedImage] : []);

    // If no captured photos exist (e.g. camera permission issue or direct navigation), generate high quality photo assets
    if (rawPhotos.length === 0) {
      const createSamplePhoto = (text, bgHex) => {
        const c = document.createElement('canvas');
        c.width = 600;
        c.height = 800;
        const sCtx = c.getContext('2d');
        sCtx.fillStyle = bgHex;
        sCtx.fillRect(0, 0, 600, 800);
        sCtx.fillStyle = '#FFFFFF';
        sCtx.font = 'bold 36px sans-serif';
        sCtx.textAlign = 'center';
        sCtx.fillText('FOTO PENGUNJUNG', 300, 380);
        sCtx.font = 'bold 28px sans-serif';
        sCtx.fillText(text, 300, 430);
        return c.toDataURL('image/jpeg', 0.9);
      };

      const shotCount = currentSession.cutCount || 3;
      const palette = ['#1E40AF', '#3B82F6', '#60A5FA', '#1D4ED8', '#2563EB', '#93C5FD'];
      const demoPhotos = Array.from({ length: shotCount }, (_, i) =>
        createSamplePhoto(`SHOT #${i + 1}`, palette[i % palette.length])
      );
      rawPhotos = demoPhotos;
      setSessionData({ capturedImages: demoPhotos, capturedImage: demoPhotos[0] });
    }

    const canvasWidth = 1080;
    const canvasHeight = 1920;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Helper to load HTMLImageElement asynchronously
    const loadImage = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    // 1. Load all captured photo images
    const photoImages = await Promise.all(rawPhotos.map((src) => loadImage(src)));
    const validPhotos = photoImages.filter(Boolean);

    // 2. Load PNG Frame Overlay Image & Auto-detect transparent cutout holes
    let imgFrame = null;
    const activeFrameUrl = currentSession.frameUrl;
    if (activeFrameUrl) {
      imgFrame = await loadImage(activeFrameUrl);
    }

    let detectedHoles = [];
    if (imgFrame) {
      detectedHoles = detectPngHoles(imgFrame, canvasWidth, canvasHeight);
    }

    // 3. LAYER 1 (Background): Fill canvas & apply filter mode
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const filterMode = currentSession.filterMode || 'normal';
    if (filterMode === 'monochrome') {
      ctx.filter = 'grayscale(100%) contrast(115%)';
    } else if (filterMode === 'sepia') {
      ctx.filter = 'sepia(90%) contrast(105%)';
    } else if (filterMode === 'vintage') {
      ctx.filter = 'contrast(125%) brightness(95%) sepia(35%)';
    } else {
      ctx.filter = 'none';
    }

    if (detectedHoles.length > 0) {
      // AUTO-DETECTED TRANSPARENT HOLES MODE: Draw photo inside each detected hole box
      detectedHoles.forEach((hole, index) => {
        const photo = validPhotos[index % validPhotos.length] || validPhotos[0];
        if (photo) {
          const pW = photo.naturalWidth || photo.width || 600;
          const pH = photo.naturalHeight || photo.height || 800;
          const scale = Math.max(hole.width / pW, hole.height / pH);
          const srcW = hole.width / scale;
          const srcH = hole.height / scale;
          const srcX = (pW - srcW) / 2;
          const srcY = (pH - srcH) / 2;

          ctx.drawImage(photo, srcX, srcY, srcW, srcH, hole.x, hole.y, hole.width, hole.height);
        }
      });
    } else {
      // Manual Presets Fallback
      const activeFrame = useAppStore.getState().frames.find((f) => f.url === activeFrameUrl);
      const layoutStyle = activeFrame?.layoutStyle || (validPhotos.length === 4 ? 'strip-4' : validPhotos.length === 2 ? 'double-split' : 'single');
      const topM = activeFrame?.margin !== undefined ? activeFrame.margin : (layoutStyle === 'single' ? 0 : 30);
      const sideM = activeFrame?.marginSide !== undefined ? activeFrame.marginSide : topM;
      const gap = activeFrame?.gap !== undefined ? activeFrame.gap : 16;

      if (layoutStyle === 'polaroid' || (layoutStyle === 'single' && validPhotos.length === 1)) {
        const effectiveTop = topM || 36;
        const effectiveSide = sideM || 36;
        const bottomArea = layoutStyle === 'polaroid' ? 220 : effectiveTop;
        ctx.drawImage(validPhotos[0], effectiveSide, effectiveTop, canvasWidth - effectiveSide * 2, canvasHeight - effectiveTop - bottomArea);
      } else if (layoutStyle === 'double-split' || validPhotos.length === 2) {
        const subH = (canvasHeight - topM * 2 - gap) / 2;
        const subW = canvasWidth - sideM * 2;
        ctx.drawImage(validPhotos[0], sideM, topM, subW, subH);
        ctx.drawImage(validPhotos[1] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
      } else if (layoutStyle === 'triple-strip' || validPhotos.length === 3) {
        const subH = (canvasHeight - topM * 2 - gap * 2) / 3;
        const subW = canvasWidth - sideM * 2;
        ctx.drawImage(validPhotos[0], sideM, topM, subW, subH);
        ctx.drawImage(validPhotos[1] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
        ctx.drawImage(validPhotos[2] || validPhotos[0], sideM, topM + (subH + gap) * 2, subW, subH);
      } else if (layoutStyle === 'grid-4') {
        const colG = activeFrame?.gapX !== undefined ? activeFrame.gapX : gap;
        const subW = (canvasWidth - sideM * 2 - colG) / 2;
        const subH = (canvasHeight - topM * 2 - gap) / 2;
        ctx.drawImage(validPhotos[0], sideM, topM, subW, subH);
        ctx.drawImage(validPhotos[1] || validPhotos[0], sideM + subW + colG, topM, subW, subH);
        ctx.drawImage(validPhotos[2] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
        ctx.drawImage(validPhotos[3] || validPhotos[0], sideM + subW + colG, topM + subH + gap, subW, subH);
      } else if (layoutStyle === 'double-strip-6' || layoutStyle === 'grid-6') {
        const rowG = gap;
        const colG = activeFrame?.gapX !== undefined ? activeFrame.gapX : 50;
        const subW = (canvasWidth - sideM * 2 - colG) / 2;
        const subH = (canvasHeight - topM * 2 - rowG * 2) / 3;

        if (layoutStyle === 'double-strip-6') {
          const p0 = validPhotos[0];
          const p1 = validPhotos[1] || validPhotos[0];
          const p2 = validPhotos[2] || validPhotos[0];
          ctx.drawImage(p0, sideM, topM, subW, subH);
          ctx.drawImage(p1, sideM, topM + subH + rowG, subW, subH);
          ctx.drawImage(p2, sideM, topM + (subH + rowG) * 2, subW, subH);
          const rightX = sideM + subW + colG;
          ctx.drawImage(p0, rightX, topM, subW, subH);
          ctx.drawImage(p1, rightX, topM + subH + rowG, subW, subH);
          ctx.drawImage(p2, rightX, topM + (subH + rowG) * 2, subW, subH);
        } else {
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
              const idx = r * 2 + c;
              const photoImg = validPhotos[idx] || validPhotos[0];
              const x = sideM + c * (subW + colG);
              const y = topM + r * (subH + rowG);
              ctx.drawImage(photoImg, x, y, subW, subH);
            }
          }
        }
      } else {
        const subH = (canvasHeight - topM * 2 - gap * 3) / 4;
        const subW = canvasWidth - sideM * 2;
        for (let i = 0; i < 4; i++) {
          const photoImg = validPhotos[i] || validPhotos[0];
          ctx.drawImage(photoImg, sideM, topM + i * (subH + gap), subW, subH);
        }
      }
    }

    // Reset filter for frame overlay layer
    ctx.filter = 'none';

    const finishProcess = async (finalImage) => {
      const latestSession = useAppStore.getState().currentSession;
        
      // Upload to Supabase Storage bucket (if available)
          const uploadedUrl = await uploadResultImage(finalImage, latestSession.visitorName);
      const activeImageUrl = uploadedUrl || finalImage;

      // Save database record and get record ID for QR code
      const recordId = await saveSessionRecord({
            ...latestSession,
            finalResultImage: activeImageUrl,
          });

        const updatedSession = {
          ...latestSession,
          finalResultImage: activeImageUrl,
        recordId: recordId,
        };

        setSessionData({
          finalResultImage: activeImageUrl,
        recordId: recordId,
        });

          addHistoryRecord(updatedSession);

        if (typeof window !== 'undefined') {
          try {
            sessionStorage.setItem('photobrut_last_result', activeImageUrl);
          sessionStorage.setItem('photobrut_last_record_id', recordId);
          } catch (e) {}
        }

        setProgress(100);
      setTimeout(() => router.push('/hasil'), 500);
    };

    const drawFallbackBorderAndFinish = () => {
      // Draw Neo-Brutalist frame border fallback
      const strokeW = 32;
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = '#0336FF';
      ctx.strokeRect(strokeW / 2, strokeW / 2, canvasWidth - strokeW, canvasHeight - strokeW);

      ctx.lineWidth = 8;
      ctx.strokeStyle = '#000000';
      ctx.strokeRect(4, 4, canvasWidth - 8, canvasHeight - 8);

      const badgeW = 340;
      const badgeH = 75;
      ctx.fillStyle = '#FFD000';
      ctx.fillRect(20, 20, badgeW, badgeH);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.strokeRect(20, 20, badgeW, badgeH);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('PHOTOBRUT AI', 35, 68);

      const finalImage = canvas.toDataURL('image/jpeg', 0.9);
      finishProcess(finalImage);
    };

    // 4. LAYER 2 (Foreground Overlay): Draw PNG frame transparent overlay
    if (imgFrame) {
      try {
        ctx.drawImage(imgFrame, 0, 0, canvasWidth, canvasHeight);
        const finalImage = canvas.toDataURL('image/jpeg', 0.9);
        finishProcess(finalImage);
      } catch {
        drawFallbackBorderAndFinish();
      }
    } else {
      drawFallbackBorderAndFinish();
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-white flex overflow-hidden">
      {/* Hidden Canvas for Composition */}
      <canvas ref={canvasRef} className="hidden" />

      {/* ===== LEFT ACCENT SIDEBAR ===== */}
      <div className="hidden md:flex w-16 lg:w-20 bg-brutal-grey border-r-4 border-brutal-black flex-col items-center justify-center relative">
        <div className="w-8 h-8 bg-gray-400 rotate-45 border-2 border-brutal-black" />
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 md:px-12 py-8 relative">

        {/* ---- CORNER TERMINAL BADGES ---- */}
        <div className="absolute top-4 left-4 md:top-6 md:left-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          SYS_STATUS: RENDERING MESH...
        </div>

        <div className="absolute top-4 right-4 md:top-6 md:right-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          LATENCY: 12MS
        </div>

        <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          MEM: 4.2GB / 8.0GB
        </div>

        <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          APPLYING_STYLE: {progress}%
        </div>

        {/* ---- CENTERPIECE TEXT ---- */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
            MEMPROSES
          </h1>
          <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
            DATA VISUAL
          </h1>
        </div>

        {/* Divider Line */}
        <div className="w-full max-w-xl h-0.5 bg-brutal-black mb-6" />

        {/* Description Text */}
        <p className="text-center text-sm md:text-base text-gray-500 max-w-xl mb-10 md:mb-14 tracking-wide leading-relaxed">
          Please wait while the system constructs the high-fidelity geometry and applies structural styles. Do not disconnect the power source.
        </p>

        {/* ---- PROGRESS BAR ---- */}
        <div className="w-full max-w-2xl relative">
          {/* Percentage Label */}
          <div className="flex justify-end mb-2 items-center gap-3">
            <span className="text-4xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] tracking-tighter">
              {progress}%
            </span>
            <div className="w-8 h-8 md:w-10 md:h-10 border-3 border-brutal-blue border-t-transparent rounded-full animate-spin" />
          </div>

          {/* Bar */}
          <div className="w-full h-14 md:h-16 border-4 border-brutal-black bg-white relative shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            <div
              className="absolute top-0 left-0 h-full bg-brutal-blue transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}