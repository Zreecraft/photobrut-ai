'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { detectPngHoles } from '@/utils/frameDetector';
import { calculateCrop } from '@/utils/calculateCrop';

/**
 * Check if a URL is external (not a data: URL or local path).
 */
function isExternalUrl(src) {
  if (!src) return false;
  if (src.startsWith('data:')) return false;
  if (src.startsWith('/') || src.startsWith('./')) return false;
  try {
    const u = new URL(src);
    return u.hostname !== 'localhost' && u.hostname !== '127.0.0.1';
  } catch {
    return false;
  }
}

/**
 * Proxy an external image through the server-side API to avoid CORS/tainted canvas.
 * Returns a base64 data URL that is safe to use with canvas.drawImage().
 */
async function proxyExternalImage(src) {
  try {
    const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(src)}`);
    const data = await res.json();
    if (data?.dataUrl) return data.dataUrl;
    console.warn('[Proxy] No dataUrl returned:', data);
    return null;
  } catch (err) {
    console.warn('[Proxy] Failed to proxy image:', err);
    return null;
  }
}

/**
 * Load an image from a source URL.
 * External URLs are proxied through the server to avoid CORS tainted canvas.
 * Returns an HTMLImageElement or null on failure.
 */
async function loadImageSafe(src) {
  if (!src) return null;

  let loadSrc = src;
  if (isExternalUrl(src)) {
    const proxied = await proxyExternalImage(src);
    if (proxied) {
      loadSrc = proxied;
    } else {
      console.warn('[LoadImage] Proxy failed for:', src);
      return null;
    }
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.warn('[LoadImage] Failed to load:', loadSrc?.substring(0, 100));
      resolve(null);
    };
    img.src = loadSrc;
  });
}

/**
 * Draw a photo into a slot using center-crop (object-cover behavior).
 * Handles any source/destination aspect ratio mismatch without distortion.
 */
function drawPhotoCover(ctx, photo, dx, dy, dWidth, dHeight) {
  const pW = photo.naturalWidth || photo.width;
  const pH = photo.naturalHeight || photo.height;
  if (!pW || !pH) return;

  const crop = calculateCrop(pW, pH, dWidth, dHeight);
  ctx.drawImage(photo, crop.sx, crop.sy, crop.sWidth, crop.sHeight, dx, dy, dWidth, dHeight);
}

export default function ProsesPage() {
  const router = useRouter();
  const canvasRef = useRef(null);
  const setSessionData = useAppStore((state) => state.setSessionData);
  const addHistoryRecord = useAppStore((state) => state.addHistoryRecord);
  const currentSession = useAppStore((state) => state.currentSession);
  const [progress, setProgress] = useState(0);
  const compositionStarted = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (compositionStarted.current) return;
      setProgress((old) => {
        if (old >= 15) return 15;
        return old + 5;
      });
    }, 300);

    const timer = setTimeout(() => {
      compositionStarted.current = true;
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

    // -----------------------------------------------------------------------
    // STEP 0 — AI STYLE GENERATION (generate first photo only)
    // -----------------------------------------------------------------------
    const themePrompt = currentSession.themePrompt || '';
    const category = currentSession.category || 'KARTUN 3D';

    // Build prompt: pakai themePrompt kalau ada, fallback ke category style
    const finalPrompt = themePrompt || `${category} style, high quality portrait, detailed visual, masterpiece`;

    console.log('[Proses] finalPrompt:', finalPrompt.substring(0, 80) + '...');
    console.log('[Proses] faceMode:', currentSession.faceMode, '| filterMode:', currentSession.filterMode);

    const photoToTransform = rawPhotos[0];
    let aiGeneratedUrl = null;

    if (themePrompt && photoToTransform) {
      try {
        setProgress(20);
        const res = await fetch('/api/generate-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            category,
            imageBase64: photoToTransform,
            filterMode: currentSession.filterMode || 'normal',
            faceMode: currentSession.faceMode || 'asli',
            toolName: currentSession.toolName || 'smart_edit_wan27',
            targetWidth: currentSession.capturedWidth || 720,
            targetHeight: currentSession.capturedHeight || 1280,
          }),
        });
        const data = await res.json();
        if (data?.success && data?.imageUrl) {
          aiGeneratedUrl = data.imageUrl;
          setProgress(50);
          console.log('[Proses] AI generation OK.');
        } else {
          console.warn('[Proses] AI generation failed:', data?.error || 'unknown');
        }
      } catch (err) {
        console.warn('[Proses] AI generation error:', err.message);
      }
    }

    // Use AI result for the primary photo if available, keep originals as fallback
    const finalPhotos = [...rawPhotos];
    if (aiGeneratedUrl) {
      finalPhotos[0] = aiGeneratedUrl;
    }

    // Load photos for canvas composition
    setProgress(70);
    const photoImages = await Promise.all(finalPhotos.map((src) => loadImageSafe(src)));
    const validPhotos = photoImages.filter(Boolean);
    console.log(`[Composition] Loaded ${validPhotos.length}/${finalPhotos.length} photos`);

    // -----------------------------------------------------------------------
    // STEP 1 — CANVAS COMPOSITION (frame overlay + photos)
    // -----------------------------------------------------------------------
    // Default portrait 1080x1920, tapi kalau frame landscape → pakai dimensi asli frame
    let canvasWidth = 1080;
    let canvasHeight = 1920;

    // Load frame image dulu untuk deteksi orientasi
    let imgFrame = null;
    const activeFrameUrl = currentSession.frameUrl;
    if (activeFrameUrl) {
      imgFrame = await loadImageSafe(activeFrameUrl);
      console.log(`[Composition] Frame loaded:`, !!imgFrame, '| URL:', activeFrameUrl);

      // Baca orientasi dari metadata frame yang di-set admin
      const activeFrame = useAppStore.getState().frames.find((f) => f.url === activeFrameUrl);
      let frameOrientation = activeFrame?.orientation;

      // Kalau ga ditemukan di DB, deteksi dari natural dimensions
      if (!frameOrientation && imgFrame) {
        frameOrientation = imgFrame.naturalWidth > imgFrame.naturalHeight ? 'landscape' : 'portrait';
        console.log(`[Composition] Frame not in DB, detected from image: ${frameOrientation}`);
      }
      frameOrientation = frameOrientation || 'portrait';

      if (frameOrientation === 'landscape') {
        canvasWidth = imgFrame.naturalWidth || 1080;
        canvasHeight = imgFrame.naturalHeight || 720;
      } else {
        canvasWidth = 1080;
        canvasHeight = 1920;
      }
      console.log(`[Composition] Canvas: ${canvasWidth}x${canvasHeight} (orientation: ${frameOrientation})`);
    } else {
      console.log(`[Composition] No frame URL, using default 1080x1920`);
    }

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    console.log(`[Composition] FINAL canvas: ${canvasWidth}x${canvasHeight} (${canvasWidth > canvasHeight ? 'LANDSCAPE' : 'PORTRAIT'})`);

    // Detect transparent holes in the frame PNG (expanded to fill 90% canvas)
    let detectedHoles = [];
    if (imgFrame) {
      detectedHoles = detectPngHoles(imgFrame, canvasWidth, canvasHeight);
      console.log(`[Composition] Detected ${detectedHoles.length} holes (expanded):`, detectedHoles.map(h => `${h.width}x${h.height}`).join(', '));
    }

    // Fill white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Apply filter mode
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

    // Draw photos into the frame slots
    if (detectedHoles.length > 0) {
      console.log(`[Composition] Drawing ${detectedHoles.length} photos into holes`);
      detectedHoles.forEach((hole, index) => {
        const photo = validPhotos[index % validPhotos.length] || validPhotos[0];
        if (photo) {
          console.log(`[Composition] Hole ${index + 1}: x=${hole.x} y=${hole.y} w=${hole.width} h=${hole.height}`);
          drawPhotoCover(ctx, photo, hole.x, hole.y, hole.width, hole.height);
        }
      });
    } else {
      // Manual layout presets — center-crop each photo into its slot
      const activeFrame = useAppStore.getState().frames.find((f) => f.url === activeFrameUrl);
      const layoutStyle = activeFrame?.layoutStyle || (validPhotos.length === 4 ? 'strip-4' : validPhotos.length === 2 ? 'double-split' : 'single');
      const topM = activeFrame?.margin !== undefined ? activeFrame.margin : (layoutStyle === 'single' ? 0 : 30);
      const sideM = activeFrame?.marginSide !== undefined ? activeFrame.marginSide : topM;
      const gap = activeFrame?.gap !== undefined ? activeFrame.gap : 16;

      if (layoutStyle === 'polaroid' || (layoutStyle === 'single' && validPhotos.length === 1)) {
        const effectiveTop = topM || 36;
        const effectiveSide = sideM || 36;
        const bottomArea = layoutStyle === 'polaroid' ? 220 : effectiveTop;
        drawPhotoCover(ctx, validPhotos[0], effectiveSide, effectiveTop, canvasWidth - effectiveSide * 2, canvasHeight - effectiveTop - bottomArea);
      } else if (layoutStyle === 'double-split' || validPhotos.length === 2) {
        const subH = (canvasHeight - topM * 2 - gap) / 2;
        const subW = canvasWidth - sideM * 2;
        drawPhotoCover(ctx, validPhotos[0], sideM, topM, subW, subH);
        drawPhotoCover(ctx, validPhotos[1] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
      } else if (layoutStyle === 'triple-strip' || validPhotos.length === 3) {
        const subH = (canvasHeight - topM * 2 - gap * 2) / 3;
        const subW = canvasWidth - sideM * 2;
        drawPhotoCover(ctx, validPhotos[0], sideM, topM, subW, subH);
        drawPhotoCover(ctx, validPhotos[1] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
        drawPhotoCover(ctx, validPhotos[2] || validPhotos[0], sideM, topM + (subH + gap) * 2, subW, subH);
      } else if (layoutStyle === 'grid-4') {
        const colG = activeFrame?.gapX !== undefined ? activeFrame.gapX : gap;
        const subW = (canvasWidth - sideM * 2 - colG) / 2;
        const subH = (canvasHeight - topM * 2 - gap) / 2;
        drawPhotoCover(ctx, validPhotos[0], sideM, topM, subW, subH);
        drawPhotoCover(ctx, validPhotos[1] || validPhotos[0], sideM + subW + colG, topM, subW, subH);
        drawPhotoCover(ctx, validPhotos[2] || validPhotos[0], sideM, topM + subH + gap, subW, subH);
        drawPhotoCover(ctx, validPhotos[3] || validPhotos[0], sideM + subW + colG, topM + subH + gap, subW, subH);
      } else if (layoutStyle === 'double-strip-6' || layoutStyle === 'grid-6') {
        const rowG = gap;
        const colG = activeFrame?.gapX !== undefined ? activeFrame.gapX : 50;
        const subW = (canvasWidth - sideM * 2 - colG) / 2;
        const subH = (canvasHeight - topM * 2 - rowG * 2) / 3;

        if (layoutStyle === 'double-strip-6') {
          // 6 foto unik: 3 kiri (atas-tengah-bawah) + 3 kanan (atas-tengah-bawah)
          const leftPhotos = [validPhotos[0], validPhotos[1] || validPhotos[0], validPhotos[2] || validPhotos[0]];
          const rightPhotos = [validPhotos[3] || validPhotos[0], validPhotos[4] || validPhotos[0], validPhotos[5] || validPhotos[0]];
          const rightX = sideM + subW + colG;
          for (let r = 0; r < 3; r++) {
            drawPhotoCover(ctx, leftPhotos[r], sideM, topM + r * (subH + rowG), subW, subH);
            drawPhotoCover(ctx, rightPhotos[r], rightX, topM + r * (subH + rowG), subW, subH);
          }
        } else {
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
              const idx = r * 2 + c;
              const photoImg = validPhotos[idx] || validPhotos[0];
              drawPhotoCover(ctx, photoImg, sideM + c * (subW + colG), topM + r * (subH + rowG), subW, subH);
            }
          }
        }
      } else {
        const subH = (canvasHeight - topM * 2 - gap * 3) / 4;
        const subW = canvasWidth - sideM * 2;
        for (let i = 0; i < 4; i++) {
          const photoImg = validPhotos[i] || validPhotos[0];
          drawPhotoCover(ctx, photoImg, sideM, topM + i * (subH + gap), subW, subH);
        }
      }
    }

    // Reset filter before drawing frame overlay
    ctx.filter = 'none';
    setProgress(90);

    const finishProcess = async (finalImage) => {
      const latestSession = useAppStore.getState().currentSession;
      const recordId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

      setSessionData({
        finalResultImage: finalImage,
        recordId: recordId,
      });

      // Compress the final image before saving to reduce payload size
      let imageToSave = finalImage;
      try {
        const img = await loadImageSafe(finalImage);
        if (img) {
          const compCanvas = document.createElement('canvas');
          compCanvas.width = canvasWidth;
          compCanvas.height = canvasHeight;
          const compCtx = compCanvas.getContext('2d');
          compCtx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
          imageToSave = compCanvas.toDataURL('image/jpeg', 0.85);
        }
      } catch (e) {
        // Use original if compression fails
      }

      // Save to server database FIRST, then update store
      const record = {
        id: recordId,
        visitorName: latestSession.visitorName || 'Pengunjung Anonim',
        themeName: latestSession.theme || 'Default',
        category: latestSession.category || 'KARTUN 3D',
        timestamp: `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')} WIB`,
        imageUrl: imageToSave,
        createdAt: new Date().toISOString(),
      };

      try {
        const res = await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
        if (!res.ok) throw new Error(`History save failed: ${res.status}`);
        console.log('[History] Saved to database successfully:', recordId);
      } catch (err) {
        console.error('[History] FAILED to save to database:', err);
        // Fallback: save to localStorage so data survives page reload
        try {
          const existing = JSON.parse(localStorage.getItem('photobrut_offline_history') || '[]');
          existing.unshift(record);
          localStorage.setItem('photobrut_offline_history', JSON.stringify(existing));
          console.log('[History] Saved to localStorage fallback');
        } catch (e2) {
          console.error('[History] localStorage fallback also failed:', e2);
        }
      }

      // Update Zustand store
      addHistoryRecord({
        ...latestSession,
        finalResultImage: imageToSave,
        recordId: recordId,
      });

      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('photobrut_last_result', imageToSave);
          sessionStorage.setItem('photobrut_last_record_id', recordId);
        } catch (e) {}
      }

      setProgress(100);
      setTimeout(() => router.push('/hasil'), 500);
    };

    const drawFallbackBorderAndFinish = () => {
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

    // Draw frame overlay ON TOP of the photos
    if (imgFrame) {
      try {
        ctx.drawImage(imgFrame, 0, 0, canvasWidth, canvasHeight);
        const finalImage = canvas.toDataURL('image/jpeg', 0.9);
        finishProcess(finalImage);
      } catch (err) {
        console.warn('[Composition] Frame draw failed:', err);
        drawFallbackBorderAndFinish();
      }
    } else {
      drawFallbackBorderAndFinish();
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-white flex flex-col items-center justify-center overflow-hidden">
      <canvas ref={canvasRef} className="hidden" />

      <div className="text-center mb-8 md:mb-12">
        <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
          MEMPROSES
        </h1>
        <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
          DATA VISUAL
        </h1>
      </div>

      <div className="w-full max-w-xl h-0.5 bg-brutal-black mb-6" />

      <p className="text-center text-sm md:text-base text-gray-500 max-w-xl mb-10 md:mb-14 tracking-wide leading-relaxed">
        Please wait while the system constructs the high-fidelity geometry and applies structural styles. Do not disconnect the power source.
      </p>

      <div className="w-full max-w-2xl relative">
        <div className="flex justify-end mb-2 items-center gap-3">
          <span className="text-4xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] tracking-tighter">
            {progress}%
          </span>
          <div className="w-8 h-8 md:w-10 md:h-10 border-3 border-brutal-blue border-t-transparent rounded-full animate-spin" />
        </div>
        <div className="w-full h-14 md:h-16 border-4 border-brutal-black bg-white relative shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
          <div
            className="absolute top-0 left-0 h-full bg-brutal-blue transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
