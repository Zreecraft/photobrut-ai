'use client';

import { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Save, Image as ImageIcon, Loader2, Upload, UploadCloud, Wand2,
  CheckCircle2, XCircle, ChevronDown, AlertTriangle, ChevronRight,
  Camera, RotateCcw, Video, VideoOff,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import Toast from '@/components/Toast';
import { closestAspectRatio, mapToTensorArtResolution } from '@/utils/resolutionMapper';

const CATEGORY_PROMPT_PRESETS = {
  'KARTUN 3D': [
    { label: '🎬 3D Pixar Masterpiece', prompt: '3D Pixar Animation style, ultra-detailed 3D character portrait, soft cinematic studio lighting, smooth clay toon skin, vibrant eye catchlights, Octane Render 8K, Disney Pixar movie poster quality' },
    { label: '🎨 Studio Ghibli Anime', prompt: 'Studio Ghibli anime aesthetic, masterpiece digital painting, clean hand-drawn ink line art, lush vibrant colors, dreamy ambient lighting, Hayao Miyazaki anime style, 8k resolution' },
    { label: '🦸 Marvel Comic Style', prompt: 'Marvel Comics illustration style, bold dynamic ink outlines, cel shading with vivid color palette, dramatic superhero lighting, high-detail comic book panel art, halftone dot textures, cinematic comic cover quality' },
    { label: '🌸 Kyoto Animation (KyoAni)', prompt: 'Kyoto Animation style, soft pastel color palette, delicate gradient shading, expressive large eyes with detailed highlights, clean line art, warm ambient lighting, high-quality Japanese anime aesthetic, 8K detail' },
    { label: '📼 90s Vintage Anime', prompt: '1990s retro anime aesthetic, VHS grain texture overlay, muted warm color palette, soft cel shading, classic hand-drawn look, nostalgic anime screencap style, CRT scanline undertones, retro Japanese animation quality' },
    { label: '🕷️ Spider-Verse Style', prompt: 'Spider-Verse animation style, mixed media collage aesthetic, Ben-Day halftone dots, chromatic aberration, glitch art elements, bold graphic novel linework, vibrant neon color splashes, offset misaligned layers, cutting-edge stylized 3D render' },
  ],
  'PROFESI': [
    { label: '👮 Polisi / Police Officer', prompt: 'Wearing professional police uniform with detailed metallic badge, formal law enforcement attire, crisp navy blue uniform with insignia, police cap, authoritative yet friendly portrait, studio lighting, photorealistic 8K' },
    { label: '🩺 Dokter / Doctor', prompt: 'Wearing professional white doctor lab coat with stethoscope, medical professional attire, clean clinical look, hospital background bokeh, warm trustworthy portrait lighting, photorealistic 8K medical portrait' },
    { label: '🧑‍🚒 Pemadam Kebakaran / Firefighter', prompt: 'Wearing professional firefighter turnout gear, reflective safety stripes, fire helmet, protective breathing apparatus visible, bold heroic stance, dramatic warm lighting, photorealistic 8K portrait' },
    { label: '🧑‍✈️ Pilot Penerbangan', prompt: 'Wearing professional airline pilot uniform, navy blazer with gold epaulets, pilot cap with wings insignia, aviator sunglasses, confident aviation professional portrait, airport bokeh background, photorealistic 8K' },
    { label: '🧑‍🚀 Astronot / Astronaut', prompt: 'Wearing detailed NASA-style space suit, reflective visor helmet, mission patches and American flag badge, cosmic starfield background, dramatic rim lighting from Earth glow, photorealistic 8K space portrait' },
    { label: '👨‍🍳 Chef / Master Cook', prompt: 'Wearing professional white chef uniform with tall toque blanche hat, double-breasted chef jacket, kitchen background with warm ambient light, confident culinary master portrait, photorealistic 8K' },
  ],
};

const MODEL_OPTIONS = [
  { value: 'smart_edit_wan27', label: 'Wan 2.7', badge: '11 credits', badgeTone: 'green' },
  { value: 'smart_edit_wan27_pro', label: 'Wan 2.7 Pro', badge: '28 credits', badgeTone: 'amber' },
  { value: 'smart_edit_nano_banana2', label: 'Nano Banana 2', badge: '54 credits', badgeTone: 'blue' },
];

function ModelBadge({ tone, children }) {
  const tones = {
    blue: 'bg-blue-50 text-[#0024C1] border-blue-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${tones[tone] || tones.blue}`}>
      {children}
    </span>
  );
}

function ModelDropdown({ model, setModel }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selected = MODEL_OPTIONS.find((o) => o.value === model) || MODEL_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
          isOpen ? 'border-[#0024C1] bg-blue-50/40' : 'border-gray-200 hover:bg-gray-50'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 rounded-full border-2 border-[#0024C1] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#0024C1]" />
          </div>
          <span className="text-xs font-semibold text-gray-800">{selected.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <ModelBadge tone={selected.badgeTone}>{selected.badge}</ModelBadge>
          <ChevronRight
            size={14}
            className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          {MODEL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setModel(opt.value);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                model === opt.value
                  ? 'bg-blue-50 border-l-2 border-l-[#0024C1]'
                  : 'hover:bg-gray-50 border-l-2 border-l-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                  model === opt.value ? 'border-[#0024C1]' : 'border-gray-300'
                }`}>
                  {model === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-[#0024C1]" />}
                </div>
                <span className="text-xs font-semibold text-gray-800">{opt.label}</span>
              </div>
              <ModelBadge tone={opt.badgeTone}>{opt.badge}</ModelBadge>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// WEBCAM CAPTURE PANEL — preserves original aspect ratio (no square crop)
// =========================================================================
function WebcamCapturePanel({ onCapture, capturedPhoto, onRetake, onDimensionsMeasured }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOn(false);
    setIsVideoReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError('');
    setIsStarting(true);
    setIsVideoReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;

      // PENTING: video element sekarang SELALU ter-mount di DOM (lihat return
      // di bawah), jadi videoRef.current sudah pasti ada di titik ini —
      // beda dari versi sebelumnya yang baru me-render <video> setelah
      // isCameraOn jadi true (state itu belum berubah saat baris ini jalan),
      // sehingga stream gagal terpasang dan layar tetap hitam.
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraOn(true);
    } catch (err) {
      console.warn('Camera error:', err);
      if (err.name === 'NotAllowedError') {
        setCameraError('Izin kamera ditolak. Klik ikon kamera di address bar browser untuk mengizinkan akses, lalu coba lagi.');
      } else if (err.name === 'NotFoundError') {
        setCameraError('Tidak ada kamera terdeteksi di perangkat ini.');
      } else if (err.name === 'NotReadableError') {
        setCameraError('Kamera sedang dipakai aplikasi lain. Tutup aplikasi/tab lain yang memakai kamera, lalu coba lagi.');
      } else {
        setCameraError(`Gagal mengakses kamera: ${err.message}`);
      }
    } finally {
      setIsStarting(false);
    }
  }, []);

  useEffect(() => {
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setCameraError('Video kamera belum siap. Tunggu sebentar sampai preview muncul, lalu coba jepret lagi.');
      return;
    }

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    // Capture full frame — preserve original aspect ratio, no square crop
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');

    // Mirror horizontal biar natural kayak cermin
    ctx.save();
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, vw, vh);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onCapture(dataUrl);

    if (onDimensionsMeasured) {
      onDimensionsMeasured(vw, vh);
    }

    stopCamera();
  };

  const handleRetake = () => {
    onRetake();
    startCamera();
  };

  const showLiveView = isCameraOn && !capturedPhoto;

  return (
    <div className="space-y-2.5">
      {/* Video SELALU dirender (tidak pernah di-unmount) supaya stream kamera
          bisa langsung terpasang begitu getUserMedia berhasil. Kita cuma
          sembunyikan/tampilkan pakai class, bukan conditional return. */}
      <div className="relative rounded-lg overflow-hidden bg-gray-950 border-2 border-[#0024C1]"
           style={!showLiveView && capturedPhoto ? {} : { aspectRatio: '9/16' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={() => setIsVideoReady(true)}
          className={`w-full h-full object-cover -scale-x-100 ${showLiveView ? 'block' : 'hidden'}`}
        />

        {showLiveView && (
          <>
            {!isVideoReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
                <Loader2 size={24} className="animate-spin text-blue-400" />
              </div>
            )}
            <span className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
            </span>
          </>
        )}

        {capturedPhoto && (
          <>
            <img src={capturedPhoto} alt="Foto hasil jepretan" className="absolute inset-0 w-full h-full object-cover" />
            <span className="absolute bottom-2 left-2 bg-emerald-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded border border-white/20 flex items-center gap-1">
              <CheckCircle2 size={11} /> FOTO SIAP
            </span>
          </>
        )}

        {!isCameraOn && !capturedPhoto && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-center px-4">
            {cameraError ? (
              <>
                <VideoOff size={28} className="text-red-400" />
                <p className="text-[11px] text-red-300 leading-relaxed">{cameraError}</p>
              </>
            ) : (
              <>
                <Video size={28} className="text-gray-500" />
                <p className="text-[11px] text-gray-400">Nyalakan kamera untuk ambil foto tes</p>
              </>
            )}
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {capturedPhoto ? (
        <button
          type="button"
          onClick={handleRetake}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-[#0024C1] border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-lg py-2 transition-colors cursor-pointer"
        >
          <RotateCcw size={13} /> Ambil Ulang Foto
        </button>
      ) : showLiveView ? (
        <button
          type="button"
          onClick={handleCapture}
          disabled={!isVideoReady}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-black text-brutal-black bg-brutal-yellow hover:bg-yellow-400 rounded-lg py-2.5 transition-colors cursor-pointer border border-brutal-black uppercase disabled:opacity-50"
        >
          <Camera size={15} /> Jepret Foto
        </button>
      ) : (
        <button
          type="button"
          onClick={startCamera}
          disabled={isStarting}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#0024C1] hover:bg-blue-800 rounded-lg py-2.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isStarting ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
          {isStarting ? 'Membuka kamera...' : 'Nyalakan Kamera'}
        </button>
      )}
    </div>
  );
}

function WorkshopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addTheme = useAppStore((state) => state.addTheme);
  const categories = useAppStore((state) => state.categories);
  const aiPresets = useAppStore((state) => state.aiPresets);

  const initialCategory = searchParams.get('category') || 'KARTUN 3D';
  const initialName = searchParams.get('name') || '';
  const initialPrompt = searchParams.get('prompt') || '';
  const initialToolName = searchParams.get('toolName') || 'smart_edit_wan27';
  const initialImageUrl = searchParams.get('imageUrl') || '';

  const [category, setCategory] = useState(initialCategory);
  const [themeName, setThemeName] = useState(initialName);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [model, setModel] = useState(initialToolName);
  const [capturedPhoto, setCapturedPhoto] = useState(initialImageUrl);

  // Aspect ratio tracking — preserves source photo dimensions for AI generation
  const [capturedWidth, setCapturedWidth] = useState(0);
  const [capturedHeight, setCapturedHeight] = useState(0);
  const [detectedAspectRatio, setDetectedAspectRatio] = useState('9:16');
  const [targetWidth, setTargetWidth] = useState(576);
  const [targetHeight, setTargetHeight] = useState(1024);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [lastError, setLastError] = useState('');
  const [lastProvider, setLastProvider] = useState('');
  const [attemptLog, setAttemptLog] = useState([]);
  const [showDebug, setShowDebug] = useState(false);

  // Load image from URL if coming from Style Library — convert to base64
  useEffect(() => {
    if (initialImageUrl) {
      const loadImage = async (url) => {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
          });
          // Convert to base64 via canvas
          const cvs = document.createElement('canvas');
          cvs.width = img.naturalWidth;
          cvs.height = img.naturalHeight;
          const ctx = cvs.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = cvs.toDataURL('image/jpeg', 0.92);
          setCapturedPhoto(dataUrl);
          handleDimensionsMeasured(img.naturalWidth, img.naturalHeight);
        } catch (err) {
          // Fallback: try via proxy
          console.warn('Direct load failed, trying proxy:', err.message);
          try {
            const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
            const data = await res.json();
            if (data?.dataUrl) {
              setCapturedPhoto(data.dataUrl);
              const img2 = new Image();
              img2.onload = () => handleDimensionsMeasured(img2.naturalWidth, img2.naturalHeight);
              img2.src = data.dataUrl;
            }
          } catch (e2) {
            console.warn('Proxy load also failed:', e2.message);
          }
        }
      };
      loadImage(initialImageUrl);
    }
  }, []);

  // Dynamic presets — load from database first, fallback to hardcoded
  const dbPresets = aiPresets
    .filter((p) => p.category === category && p.isActive)
    .map((p) => ({ label: p.label, prompt: p.prompt }));
  const currentPresets = dbPresets.length > 0
    ? dbPresets
    : (CATEGORY_PROMPT_PRESETS[category] || CATEGORY_PROMPT_PRESETS['KARTUN 3D']);

  const handleAddPresetTag = (presetPrompt) => {
    setPrompt((prev) => (prev ? `${prev}, ${presetPrompt}` : presetPrompt));
  };

  const handleDimensionsMeasured = (width, height) => {
    setCapturedWidth(width);
    setCapturedHeight(height);
    setDetectedAspectRatio(closestAspectRatio(width, height));
    // Map to Tensor.art-compatible resolution (multiples of 8)
    const mapped = mapToTensorArtResolution(width, height);
    setTargetWidth(mapped.width);
    setTargetHeight(mapped.height);
    setDetectedAspectRatio(mapped.aspectRatio);
  };

  const handleCapture = (dataUrl) => {
    setCapturedPhoto(dataUrl);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
      setToastMessage('Format tidak didukung. Gunakan file PNG atau JPG.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setCapturedPhoto(dataUrl);

      const img = new Image();
      img.onload = () => {
        handleDimensionsMeasured(img.naturalWidth, img.naturalHeight);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);

    e.target.value = '';
  };

  const handleRetake = () => {
    setCapturedPhoto('');
    setCapturedWidth(0);
    setCapturedHeight(0);
    setDetectedAspectRatio('9:16');
    setTargetWidth(576);
    setTargetHeight(1024);
    setPreviewUrl('');
    setLastError('');
    setLastProvider('');
    setAttemptLog([]);
  };

  const handleGenerate = async () => {
    if (!capturedPhoto) {
      setToastMessage('Ambil foto dari kamera atau upload file terlebih dahulu.');
      return;
    }

    setIsGenerating(true);
    setGenProgress(15);
    setLastError('');
    setLastProvider('');
    setAttemptLog([]);

    const interval = setInterval(() => {
      setGenProgress((prev) => (prev >= 88 ? 90 : prev + 5));
    }, 500);

    try {
      const res = await fetch('/api/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          category,
          toolName: model,
          imageBase64: capturedPhoto,
          aspectRatio: detectedAspectRatio,
          targetWidth,
          targetHeight,
        }),
      });
      const data = await res.json();
      setAttemptLog(data?.attemptLog || []);

      if (data?.success && data?.imageUrl) {
        setPreviewUrl(data.imageUrl);
        setLastProvider(data.provider || '');
        setToastMessage(`Berhasil digenerate via ${data.provider || 'AI Engine'}`);
      } else {
        throw new Error(data?.error || 'Gagal merender dari server AI.');
      }
    } catch (e) {
      console.warn('AI Generation error:', e);
      setLastError(e.message || 'Generasi AI gagal.');
      setToastMessage('Generate gagal. Coba lagi atau pilih provider lain.');
    } finally {
      clearInterval(interval);
      setGenProgress(100);
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (isSubmitting || (!previewUrl && !capturedPhoto)) return;
    setIsSubmitting(true);

    addTheme({
      category,
      name: themeName.trim() ? themeName.trim().toUpperCase() : 'STYLE AI BARU',
      prompt: prompt.trim() || 'Custom AI Visual Style',
      url: previewUrl || capturedPhoto,
      toolName: model,
      aspectRatio: detectedAspectRatio,
      sourceWidth: capturedWidth,
      sourceHeight: capturedHeight,
      isActive: true,
    });

    setToastMessage('Style berhasil disimpan ke Library!');
    setTimeout(() => router.push('/admin/photo-ai'), 1000);
  };

  // Compute CSS aspect ratio for preview panels — matches captured photo dimensions
  const previewAspectRatio = (capturedWidth && capturedHeight)
    ? `${capturedWidth} / ${capturedHeight}`
    : '3 / 4';

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="bg-[#0024C1] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Studio Uji Style AI</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight mt-1">
          Creation Workshop & AI Style Tester
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Ambil foto dari kamera atau upload file, atur style & prompt AI, lalu uji coba sebelum disimpan ke Style Library Kiosk.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* ================= LEFT COLUMN: CAMERA + CONFIG (7 cols) ================= */}
        <div className="xl:col-span-7 space-y-5">

          {/* STEP 1 — AMBIL FOTO DARI KAMERA */}
          <section className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-4.5 py-3 border-b border-gray-100 bg-gray-50/60">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0024C1] text-white flex items-center justify-center text-[10px]">1</span>
                Ambil Foto Tes
              </h2>
              <span className="text-[10px] text-gray-400 font-medium">Foto acuan uji style AI</span>
            </div>

            <div className="p-4.5">
              <div className="max-w-[280px] mx-auto">
                <WebcamCapturePanel
                  capturedPhoto={capturedPhoto}
                  onCapture={handleCapture}
                  onRetake={handleRetake}
                  onDimensionsMeasured={handleDimensionsMeasured}
                />

                {/* Separator & Upload Button */}
                {!capturedPhoto && (
                  <>
                    <div className="flex items-center gap-3 my-3">
                      <div className="flex-1 h-px bg-gray-200" />
                      <span className="text-[10px] text-gray-400 font-medium">atau</span>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                    <label className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-gray-600 border border-gray-200 bg-gray-50 hover:bg-gray-100 rounded-lg py-2 transition-colors cursor-pointer">
                      <UploadCloud size={14} />
                      <span>Tambah Foto dari File</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                    <p className="text-[9px] text-gray-400 text-center mt-1.5">
                      Format: PNG atau JPG saja
                    </p>
                  </>
                )}
              </div>

              {/* Aspect Ratio Info Badge */}
              {capturedPhoto && capturedWidth > 0 && (
                <div className="mt-3 flex items-center justify-center gap-3 text-[10px] font-mono text-gray-500 flex-wrap">
                  <span className="bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                    Source: {capturedWidth}x{capturedHeight}
                  </span>
                  <span className="bg-blue-50 text-[#0024C1] px-2 py-0.5 rounded border border-blue-200 font-bold">
                    {detectedAspectRatio}
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                    Target: {targetWidth}x{targetHeight}
                  </span>
                </div>
              )}
            </div>

            {!capturedPhoto && (
              <div className="mx-4.5 mb-4.5 flex items-start gap-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-2">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span>Ambil foto dari kamera atau upload file PNG/JPG terlebih dahulu sebelum generate AI.</span>
              </div>
            )}
          </section>

          {/* STEP 2 — KONFIGURASI STYLE & PROMPT */}
          <section className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-4.5 py-3 border-b border-gray-100 bg-gray-50/60">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0024C1] text-white flex items-center justify-center text-[10px]">2</span>
                Konfigurasi Style & Prompt AI
              </h2>
              <span className="text-[10px] text-gray-400 font-medium">Pengaturan instruksi visual</span>
            </div>

            <div className="p-4.5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">Nama Style AI</label>
                  <input
                    type="text"
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                    placeholder="Contoh: Cyberpunk Samurai"
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] uppercase font-bold text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-600 mb-1">Kategori Kiosk</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 text-xs font-bold border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:border-[#0024C1] text-gray-800 cursor-pointer"
                  >
                    {categories.filter((c) => c.isActive).map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                    {categories.filter((c) => c.isActive).length === 0 && (
                      <>
                        <option value="KARTUN 3D">KARTUN 3D</option>
                        <option value="PROFESI">PROFESI</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* MODEL SELECT — dropdown expand saat diklik */}
              <div>
                <label className="block text-[11px] font-medium text-gray-600 mb-1.5">Model Engine AI (Provider)</label>
                <ModelDropdown model={model} setModel={setModel} />
                <p className="text-[10px] text-gray-400 mt-1.5">
                  Model AI yang digunakan untuk generate style ini. Setiap theme bisa pakai model berbeda.
                </p>
              </div>

              {/* DYNAMIC PRESET STYLE MODIFIERS — changes with category */}
              <div>
                <label className="block text-[11px] font-medium text-gray-600 mb-1.5">
                  Preset Style Modifiers <span className="font-normal text-gray-400">(klik untuk menambahkan ke prompt)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {currentPresets.map((p, idx) => (
                    <button
                      key={`${category}-${idx}`}
                      type="button"
                      onClick={() => handleAddPresetTag(p.prompt)}
                      className="bg-blue-50 hover:bg-blue-100 text-[#0024C1] border border-blue-200 text-[10px] font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      + {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-gray-600 mb-1">Prompt Deskripsi Visual AI</label>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ketik instruksi tambahan (opsional). Contoh: bright colorful background, smiling expression..."
                  className="w-full p-2.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] transition-colors resize-none leading-relaxed font-mono"
                />
              </div>
            </div>
          </section>
        </div>

        {/* ================= RIGHT COLUMN: PREVIEW & ACTIONS (5 cols) ================= */}
        <div className="xl:col-span-5">
          <div className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden xl:sticky xl:top-4">
            <div className="flex items-center justify-between px-4.5 py-3 border-b border-gray-100 bg-gray-50/60">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0024C1] text-white flex items-center justify-center text-[10px]">3</span>
                Test & Simpan ke Library
              </h2>
              {lastProvider ? (
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200 max-w-[140px] truncate" title={lastProvider}>
                  {lastProvider}
                </span>
              ) : (
                <span className="bg-gray-50 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded border border-gray-200">
                  Belum digenerate
                </span>
              )}
            </div>

            <div className="p-4.5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-950 border-2 border-gray-800 rounded-xl relative flex items-center justify-center overflow-hidden p-1.5 shadow-inner"
                     style={{ aspectRatio: previewAspectRatio }}>
                  {capturedPhoto ? (
                    <img src={capturedPhoto} alt="Foto Acuan" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <div className="text-center text-gray-500 flex flex-col items-center gap-1.5">
                      <ImageIcon size={28} />
                      <span className="text-[10px] font-bold uppercase">Belum ada foto</span>
                    </div>
                  )}
                  <span className="absolute bottom-2 left-2 bg-black/80 text-white text-[9px] font-extrabold px-2 py-0.5 rounded border border-white/20">
                    FOTO ACUAN
                  </span>
                </div>

                <div className="bg-gray-950 border-2 border-blue-900/60 rounded-xl relative flex items-center justify-center overflow-hidden p-1.5 shadow-inner"
                     style={{ aspectRatio: previewAspectRatio }}>
                  {isGenerating ? (
                    <div className="text-center flex flex-col items-center justify-center text-white space-y-2.5 px-3">
                      <Loader2 size={30} className="animate-spin text-blue-500" />
                      <p className="text-xs font-bold uppercase text-gray-200 tracking-wider">{genProgress}%</p>
                      <span className="text-[9px] text-gray-400 font-mono text-center">Mencoba provider AI...</span>
                    </div>
                  ) : previewUrl ? (
                    <img src={previewUrl} alt="Hasil Render AI" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <div className="text-center flex flex-col items-center text-gray-400 px-3">
                      <Wand2 size={28} className="text-blue-500 mb-1.5" />
                      <span className="text-[10px] font-bold uppercase text-gray-200 tracking-wider">Hasil AI</span>
                      <p className="text-[9px] text-gray-500 mt-0.5">Tekan Generate</p>
                    </div>
                  )}
                  <span className="absolute bottom-2 left-2 bg-[#0024C1] text-white text-[9px] font-extrabold px-2 py-0.5 rounded border border-blue-400/30">
                    HASIL AI
                  </span>
                </div>
              </div>

              {/* ERROR PANEL */}
              {lastError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start gap-2">
                  <XCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-red-700 leading-relaxed">{lastError}</div>
                </div>
              )}

              {/* DEBUG TRAIL — nunjukin provider mana yang dicoba & kenapa gagal */}
              {attemptLog.length > 0 && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowDebug((s) => !s)}
                    className="w-full flex items-center justify-between px-2.5 py-2 bg-gray-50 text-[10px] font-bold text-gray-600 cursor-pointer"
                  >
                    <span>Riwayat Percobaan Provider ({attemptLog.length})</span>
                    <ChevronDown size={13} className={`transition-transform ${showDebug ? 'rotate-180' : ''}`} />
                  </button>
                  {showDebug && (
                    <div className="divide-y divide-gray-100">
                      {attemptLog.map((a, idx) => (
                        <div key={idx} className="px-2.5 py-1.5 flex items-start gap-2 text-[10px]">
                          {a.status === 'success' ? (
                            <CheckCircle2 size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle size={12} className="text-red-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-mono font-bold text-gray-700">{a.provider}</span>
                            {a.message && <p className="text-gray-500 mt-0.5">{a.message}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-[11px] text-gray-600 font-medium">
                <span className="font-bold text-gray-900">Petunjuk:</span> Jepret foto dari kamera atau upload file PNG/JPG. Foto upload bisa langsung disimpan. Untuk foto kamera, tekan <strong className="text-amber-600">&quot;Generate AI Test&quot;</strong> dulu untuk menghasilkan preview style, lalu tekan <strong className="text-[#0024C1]">&quot;Simpan ke Style Library&quot;</strong>.
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating || !capturedPhoto}
                  className="w-full bg-brutal-yellow text-brutal-black py-3 text-xs md:text-sm font-black rounded-lg shadow-2xs hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-brutal-black font-[family-name:var(--font-archivo)] uppercase"
                >
                  {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                  <span>{previewUrl ? 'Re-Generate Test AI ⚡' : 'Generate AI Test ⚡'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isGenerating || isSubmitting || (!previewUrl && !capturedPhoto)}
                  className="w-full bg-[#0024C1] text-white py-3 text-xs md:text-sm font-bold rounded-lg shadow-2xs hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-[family-name:var(--font-archivo)] uppercase"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Simpan ke Style Library 💾</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}

export default function CreationWorkshop() {
  return (
    <Suspense fallback={
      <div className="p-8 text-center flex flex-col items-center justify-center space-y-3">
        <Loader2 size={32} className="animate-spin text-[#0024C1]" />
        <p className="text-xs font-bold text-gray-600 uppercase">Memuat Studio Workshop AI...</p>
      </div>
    }>
      <WorkshopContent />
    </Suspense>
  );
}