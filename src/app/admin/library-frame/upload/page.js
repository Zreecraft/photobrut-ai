'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, UploadCloud, Image as ImageIcon, Layers } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function UploadFrameWorkspace() {
  const router = useRouter();
  const addFrame = useAppStore((state) => state.addFrame);
  const categories = useAppStore((state) => state.categories);
  const [frameName, setFrameName] = useState('');
  const [category, setCategory] = useState('KARTUN 3D');
  const [cutCount, setCutCount] = useState(1);
  const [layoutPreset, setLayoutPreset] = useState('single');
  const [margin, setMargin] = useState(0);
  const [marginSide, setMarginSide] = useState(0);
  const [gap, setGap] = useState(0);
  const [gapX, setGapX] = useState(0);
  const [resolution, setResolution] = useState('1080x1920');
  const [orientation, setOrientation] = useState('portrait');
  const [frameUrl, setFrameUrl] = useState('');
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const rawDataUrl = event.target?.result || '';
        const img = new Image();
        img.onload = () => {
          // Compress PNG dimensions to max 1080px to save storage quota
          const maxDim = 1080;
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          
          // Auto-detect orientation from PNG dimensions
          if (width > height) {
            setOrientation('landscape');
          } else {
            setOrientation('portrait');
          }
          
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/png');
          setFrameUrl(compressedDataUrl);
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    addFrame({
      name: frameName.trim() || 'Frame Template Baru',
      url: frameUrl || '',
      category: category,
      cutCount: Number(cutCount) || 1,
      layoutStyle: layoutPreset,
      resolution: resolution,
      orientation: orientation,
      margin: Number(margin) || 0,
      marginSide: Number(marginSide) || 0,
      gap: Number(gap) || 0,
      gapX: Number(gapX) || 0,
      isActive: true,
    });
      router.push('/admin/library-frame');
  };

  return (
    <div>
      {/* PAGE HEADER */}
      <div className="mb-6 pb-4 border-b border-gray-200/80">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          Upload Frame Workspace
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Unggah overlay PNG baru, atur konfigurasi resolusi, dan pratinjau sebelum disimpan ke Library Frames.
        </p>
      </div>

      {/* COMPACT SPLIT-PANE WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* LEFT PANEL: CONTROLS (~300px) */}
        <div className="w-full lg:w-[300px] shrink-0 bg-white p-4 rounded-lg border border-gray-200 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Layers size={16} className="text-[#0024C1]" />
              Frame Configuration
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">Detail dan file overlay</p>
          </div>

          {/* SECTION 1: FRAME NAME */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nama Frame
            </label>
            <input
              type="text"
              value={frameName}
              onChange={(e) => setFrameName(e.target.value)}
              placeholder="Contoh: Frame Birthday Special 2026"
              className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] transition-colors"
            />
          </div>

          {/* SECTION 2: CATEGORY */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Kategori Frame
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2 text-xs font-semibold text-gray-800 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer"
            >
              {categories.filter((c) => c.isActive).map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* ORIENTATION SELECTOR */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Orientasi Frame
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`flex-1 p-2 text-xs font-bold border-2 rounded-lg transition-all cursor-pointer ${
                  orientation === 'portrait'
                    ? 'border-[#0024C1] bg-blue-50 text-[#0024C1]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                📱 Portrait (1080×1920)
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`flex-1 p-2 text-xs font-bold border-2 rounded-lg transition-all cursor-pointer ${
                  orientation === 'landscape'
                    ? 'border-[#0024C1] bg-blue-50 text-[#0024C1]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                🖥️ Landscape (1920×1080)
              </button>
            </div>
          </div>

          {/* SECTION 3: TIPE LAYOUT & JUMLAH LUBANG */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Presisi Layout Lubang Frame
            </label>
            <select
              value={layoutPreset}
              onChange={(e) => {
                const val = e.target.value;
                setLayoutPreset(val);
                if (val === 'single') { setCutCount(1); setMargin(0); setMarginSide(0); setGap(0); setGapX(0); }
                else if (val === 'polaroid') { setCutCount(1); setMargin(40); setMarginSide(40); setGap(0); setGapX(0); }
                else if (val === 'double-split') { setCutCount(2); setMargin(30); setMarginSide(30); setGap(20); setGapX(0); }
                else if (val === 'triple-strip') { setCutCount(3); setMargin(30); setMarginSide(30); setGap(16); setGapX(0); }
                else if (val === 'strip-4') { setCutCount(4); setMargin(24); setMarginSide(24); setGap(16); setGapX(0); }
                else if (val === 'grid-4') { setCutCount(4); setMargin(30); setMarginSide(30); setGap(20); setGapX(20); }
                else if (val === 'double-strip-6') { setCutCount(6); setMargin(210); setMarginSide(60); setGap(40); setGapX(70); }
                else if (val === 'grid-6') { setCutCount(6); setMargin(210); setMarginSide(60); setGap(40); setGapX(70); }
              }}
              className="w-full p-2 text-xs font-semibold text-gray-800 border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer"
            >
              <option value="single">1 Lubang - Fullscreen Single (Margin 0px)</option>
              <option value="polaroid">1 Lubang - Style Polaroid (Margin 40px)</option>
              <option value="double-split">2 Lubang - Split Top-Bottom Grid</option>
              <option value="triple-strip">3 Lubang - Strip Vertikal 3-Cut</option>
              <option value="strip-4">4 Lubang - Strip Vertikal Classic 4-Cut</option>
              <option value="grid-4">4 Lubang - Grid 2x2 Square</option>
              <option value="double-strip-6">6 Lubang - Double Strip (2 Kolom x 3 Baris Polaroid)</option>
              <option value="grid-6">6 Lubang - Grid 2x3 (6 Foto Berbeda)</option>
            </select>
          </div>

          {/* SECTION 3B: FINE-TUNE POSISI LUBANG FOTO */}
          <div className="bg-gray-50/80 border border-gray-200 rounded-lg p-3 space-y-3">
            <p className="text-[10px] font-bold uppercase text-gray-500 tracking-wider">
              ⚙ Fine-Tune Posisi Foto (px)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Margin Atas/Bawah: {margin}px</label>
                <input type="range" min={0} max={400} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Margin Kiri/Kanan: {marginSide}px</label>
                <input type="range" min={0} max={300} value={marginSide} onChange={(e) => setMarginSide(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Gap Vertikal (Antar Baris): {gap}px</label>
                <input type="range" min={0} max={200} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Gap Horizontal (Antar Kolom): {gapX}px</label>
                <input type="range" min={0} max={200} value={gapX} onChange={(e) => setGapX(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
              </div>
            </div>
          </div>

          {/* SECTION 4: RESOLUTION / ASPECT RATIO */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Resolusi / Aspect Ratio
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="w-full p-2 text-xs font-normal border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer"
            >
              <option value="1080x1920">1080 x 1920 px (9:16 Kiosk Vertical)</option>
              <option value="1920x1080">1920 x 1080 px (16:9 Horizontal)</option>
              <option value="1080x1080">1080 x 1080 px (1:1 Square)</option>
            </select>
          </div>

          {/* SECTION 4: FILE DROPZONE */}
          <div className="pt-3 border-t border-gray-100">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              File Overlay PNG
            </label>
            <label
              htmlFor="upload-frame-file"
              className="border border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50/50 hover:bg-blue-50/40 hover:border-[#0024C1] transition-colors cursor-pointer flex flex-col items-center justify-center group"
            >
              <UploadCloud size={28} className="text-[#0024C1] mb-1.5 group-hover:scale-105 transition-transform" />
              <p className="text-xs font-medium text-gray-700 mb-0.5">
                {fileName ? fileName : 'Klik atau seret file PNG ke sini'}
              </p>
              <p className="text-[10px] text-gray-400 font-normal">
                Transparan PNG • Max 10MB
              </p>
              <input
                id="upload-frame-file"
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            {/* Orientation Preview */}
            {fileName && (
              <div className="mt-3 flex items-center justify-center gap-3 text-[10px] font-mono text-gray-500 flex-wrap">
                <span className={`px-2 py-0.5 rounded border font-bold ${
                  orientation === 'landscape'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {orientation === 'landscape' ? '🖥️ LANDSCAPE' : '📱 PORTRAIT'}
                </span>
                <span className="bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                  {fileName}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: PREVIEW & SAVE (FLEX-1) */}
        <div className="flex-1 bg-white p-4 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <ImageIcon size={16} className="text-[#0024C1]" />
                Frame Preview
              </h2>
              <div className="flex items-center gap-2">
                <span className="bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded">
                  {resolution}
                </span>
                <span className="bg-blue-50 text-[#0024C1] text-[10px] font-medium px-2 py-0.5 rounded">
                  PNG Transparent
                </span>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-gray-50 border border-gray-200/80 rounded-lg h-[52vh] relative flex items-center justify-center overflow-hidden mb-3 p-4">
              {frameUrl ? (
                <img
                  src={frameUrl}
                  alt="Frame Preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="text-center p-6 flex flex-col items-center">
                  <ImageIcon size={40} className="text-gray-300 mb-2" />
                  <span className="text-xs text-gray-400 font-medium">
                    [ Frame Overlay Preview ]
                  </span>
                </div>
              )}

              {/* Absolute Badge */}
              <div className="absolute bottom-2.5 left-2.5 bg-gray-900/80 text-white text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-2xs">
                {frameUrl ? 'File Loaded' : 'Preview Ready'}
              </div>
            </div>
          </div>

          {/* Action Button: Directly below preview box */}
          <button
            type="button"
            onClick={handleSave}
            className="w-full bg-[#0024C1] text-white py-2.5 text-xs md:text-sm font-semibold rounded-lg shadow-2xs hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
                <Save size={16} />
                <span>Simpan Frame</span>
          </button>
        </div>

      </div>
    </div>
  );
}

