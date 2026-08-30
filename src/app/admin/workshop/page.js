'use client';

import { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Save, Image as ImageIcon, Loader2, Upload, Wand2,
  CheckCircle2, XCircle, ChevronDown, AlertTriangle, ChevronRight,
  Camera, RotateCcw, Video, VideoOff,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import Toast from '@/components/Toast';

const PROMPT_PRESETS = [
  { label: '🎬 3D Pixar Masterpiece', prompt: '3D Pixar Animation style, ultra-detailed 3D character portrait, soft cinematic studio lighting, smooth clay toon skin, vibrant eye catchlights, Octane Render 8K, Disney Pixar movie poster quality' },
  { label: '🎨 Studio Ghibli Anime', prompt: 'Studio Ghibli anime aesthetic, masterpiece digital painting, clean hand-drawn ink line art, lush vibrant colors, dreamy ambient lighting, Hayao Miyazaki anime style, 8k resolution' },
  { label: '⚡ Cyberpunk Neon', prompt: 'Epic Cyberpunk aesthetic, glowing neon cyan and magenta rim lights, high-tech futuristic suit with glowing accents, dramatic cinematic portrait, volumetric haze, hyper-realistic 8k render' },
  { label: '🏆 Heroic Studio Portrait', prompt: 'Heroic professional studio portrait, dramatic dual-tone rim lighting, gold and deep blue studio backdrop, sharp focus, metallic reflections, ultra-detailed 8k photography' },
  { label: '💥 Neo-Brutalist Pop Art', prompt: 'Bold Neo-Brutalist Pop Art illustration, high contrast duotone poster art, vintage 90s street art aesthetic, sharp halftone dot textures, vibrant electric colors' },
];

const MODEL_OPTIONS = [
  { value: 'photomaker', label: 'PhotoMaker — Face Style Transfer', badge: 'Image-to-Image', badgeTone: 'blue' },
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
// WEBCAM CAPTURE PANEL
// Menggantikan tombol "Sampel Pria/Wanita" — testing sekarang pakai foto
// real-time dari kamera, persis alur yang bakal dipakai pengunjung di kiosk.
// =========================================================================
function WebcamCapturePanel({ onCapture, capturedPhoto, onRetake }) {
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
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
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

    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Crop tengah jadi square, mirror horizontal biar natural kayak cermin
    const offsetX = (video.videoWidth - size) / 2;
    const offsetY = (video.videoHeight - size) / 2;
    ctx.save();
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, offsetX, offsetY, size, size, 0, 0, size, size);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onCapture(dataUrl);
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
      <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-950 border-2 border-[#0024C1]">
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

  const initialCategory = searchParams.get('category') || 'KARTUN 3D';
  const initialName = searchParams.get('name') || '';
  const initialPrompt = searchParams.get('prompt') || '';

  const [category, setCategory] = useState(initialCategory);
  const [themeName, setThemeName] = useState(initialName);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [model, setModel] = useState('photomaker');
  const [capturedPhoto, setCapturedPhoto] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [lastError, setLastError] = useState('');
  const [lastProvider, setLastProvider] = useState('');
  const [attemptLog, setAttemptLog] = useState([]);
  const [showDebug, setShowDebug] = useState(false);

  const handleAddPresetTag = (presetPrompt) => {
    setPrompt((prev) => (prev ? `${prev}, ${presetPrompt}` : presetPrompt));
  };

  const handleGenerate = async () => {
    if (!capturedPhoto) {
      setToastMessage('Ambil foto lewat kamera terlebih dahulu.');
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
        body: JSON.stringify({ prompt, category, model, imageBase64: capturedPhoto }),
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
    if (isSubmitting || !previewUrl) return;
    setIsSubmitting(true);

    addTheme({
      category,
      name: themeName.trim() ? themeName.trim().toUpperCase() : 'STYLE AI BARU',
      prompt: prompt.trim() || 'Custom AI Visual Style',
      url: previewUrl,
      isActive: true,
    });

    setToastMessage('Style berhasil disimpan ke Library!');
    setTimeout(() => router.push('/admin/photo-ai'), 1000);
  };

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
          Ambil foto lewat kamera, atur style & prompt AI, lalu uji coba sebelum disimpan ke Style Library Kiosk.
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
                  onCapture={setCapturedPhoto}
                  onRetake={() => setCapturedPhoto('')}
                />
              </div>
            </div>

            {!capturedPhoto && (
              <div className="mx-4.5 mb-4.5 flex items-start gap-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-2">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span>Nyalakan kamera dan jepret foto terlebih dahulu sebelum generate AI.</span>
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
                    <option value="KARTUN 3D">KARTUN 3D</option>
                    <option value="PROFESI">PROFESI</option>
                  </select>
                </div>
              </div>

              {/* MODEL SELECT — dropdown expand saat diklik */}
              <div>
                <label className="block text-[11px] font-medium text-gray-600 mb-1.5">Model Engine AI (Provider)</label>
                <ModelDropdown model={model} setModel={setModel} />
                <p className="text-[10px] text-gray-400 mt-1.5">
                  Kalau provider pilihan gagal (kuota habis / error), sistem otomatis coba provider lain sebagai fallback.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-gray-600 mb-1.5">
                  Preset Style Modifiers <span className="font-normal text-gray-400">(klik untuk menambahkan ke prompt)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PROMPT_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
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
                <div className="bg-gray-950 border-2 border-gray-800 rounded-xl h-56 sm:h-64 relative flex items-center justify-center overflow-hidden p-1.5 shadow-inner">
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

                <div className="bg-gray-950 border-2 border-blue-900/60 rounded-xl h-56 sm:h-64 relative flex items-center justify-center overflow-hidden p-1.5 shadow-inner">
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
                <span className="font-bold text-gray-900">Petunjuk:</span> Jepret foto lewat kamera di Langkah 1, atur style di Langkah 2, lalu tekan <strong className="text-amber-600">&quot;Generate AI Test&quot;</strong>. Setelah hasil memuaskan, tekan <strong className="text-[#0024C1]">&quot;Simpan ke Style Library&quot;</strong>.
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
                  disabled={isGenerating || isSubmitting || !previewUrl}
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