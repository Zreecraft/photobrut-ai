'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Sliders, Sparkles, Image as ImageIcon, Loader2, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function CreationWorkshop() {
  const router = useRouter();
  const addTheme = useAppStore((state) => state.addTheme);

  const [category, setCategory] = useState('KARTUN 3D');
  const [themeName, setThemeName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('photobrut-v1');
  const [creativity, setCreativity] = useState(0.75);
  const [steps, setSteps] = useState(30);
  const [denoiser, setDenoiser] = useState(0.5);

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenProgress(10);

    const interval = setInterval(() => {
      setGenProgress((prev) => {
        if (prev >= 80) return 85;
        return prev + 25;
      });
    }, 200);

    try {
      await fetch('/api/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, category, model }),
      });
    } catch (e) {
      console.warn('API Route call warning:', e);
    }

    setTimeout(() => {
      clearInterval(interval);
      setGenProgress(100);

      // Procedurally generate a high-res AI preview canvas
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Gradient background based on category
        const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
        if (category === 'KARTUN 3D') {
          grad.addColorStop(0, '#0336FF');
          grad.addColorStop(0.5, '#7000FF');
          grad.addColorStop(1, '#FF007A');
        } else {
          grad.addColorStop(0, '#0024C1');
          grad.addColorStop(0.5, '#FFD000');
          grad.addColorStop(1, '#111827');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 1024);

        // Pattern overlays
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        for (let i = 0; i < 1024; i += 64) {
          for (let j = 0; j < 1024; j += 64) {
            if ((i + j) % 128 === 0) {
              ctx.beginPath();
              ctx.arc(i + 32, j + 32, 16, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Neo-brutalist center badge
        ctx.fillStyle = '#FFD000';
        ctx.fillRect(112, 380, 800, 264);
        ctx.lineWidth = 12;
        ctx.strokeStyle = '#000000';
        ctx.strokeRect(112, 380, 800, 264);

        ctx.fillStyle = '#000000';
        ctx.font = 'black 54px sans-serif';
        const titleText = (themeName || category).toUpperCase();
        ctx.fillText(titleText, 150, 480);

        ctx.font = 'bold 28px monospace';
        const pText = prompt ? `PROMPT: ${prompt.slice(0, 45)}...` : `MODEL: ${model.toUpperCase()}`;
        ctx.fillText(pText, 150, 560);

        const generatedData = canvas.toDataURL('image/png');
        setPreviewUrl(generatedData);
      }

      setIsGenerating(false);
    }, 1500);
  };

  const handleSave = () => {
    addTheme({
      category: category,
      name: themeName.trim() ? themeName.trim().toUpperCase() : 'STYLE AI BARU',
      prompt: prompt.trim() || 'Custom AI Visual Style',
      url: previewUrl,
      isActive: true,
    });
    router.push('/admin/photo-ai');
  };

  return (
    <div>
      {/* PAGE HEADER */}
      <div className="mb-6 pb-4 border-b border-gray-200/80">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          Creation Workshop
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Eksperimen prompt AI, atur parameter visual, dan render pratinjau sebelum disimpan ke Style Library.
        </p>
      </div>

      {/* COMPACT SPLIT-PANE WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* LEFT PANEL: CONTROLS (~300px) */}
        <div className="w-full lg:w-[300px] shrink-0 bg-white p-4 rounded-lg border border-gray-200 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Sliders size={16} className="text-[#0024C1]" />
              Parameters
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">Konfigurasi generator AI</p>
          </div>

          {/* SECTION: CATEGORY SELECTION */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Kategori Tema
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer font-semibold text-gray-800"
            >
              <option value="KARTUN 3D">KARTUN 3D</option>
              <option value="PROFESI">PROFESI</option>
            </select>
          </div>

          {/* SECTION: THEME NAME */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nama Tema / Style
            </label>
            <input
              type="text"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value)}
              placeholder="Contoh: CYBERPUNK, SUPERHERO..."
              className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] transition-colors uppercase font-medium"
            />
          </div>

          {/* SECTION 1: MODEL SELECTION */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Model Selection
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer"
            >
              <option value="photobrut-v1">PHOTOBRUT AI v1.0 (XL SDXL)</option>
              <option value="anime-ghibli">GHIBLI TOON v2.4</option>
              <option value="3d-comic">3D COMIC RENDER v3.1</option>
              <option value="cyber-futurist">CYBER FUTURIST v1.8</option>
            </select>
          </div>

          {/* SECTION 2: PROMPT INPUT */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Prompt Input
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ketik prompt visual di sini... (e.g. masterpiece, high-tech armor, vibrant colors)"
              className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] transition-colors resize-none"
            />
          </div>

          {/* SECTION 3: FINE CONTROLS SLIDERS */}
          <div className="pt-3 border-t border-gray-100 space-y-3.5">
            {/* Slider 1: Creativity */}
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                <span>Creativity</span>
                <span className="text-[#0024C1] font-semibold">{creativity}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={creativity}
                onChange={(e) => setCreativity(parseFloat(e.target.value))}
                className="w-full accent-[#0024C1] h-1.5 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 2: Steps */}
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                <span>Steps</span>
                <span className="text-[#0024C1] font-semibold">{steps}</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                step="1"
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value, 10))}
                className="w-full accent-[#0024C1] h-1.5 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 3: Denoiser */}
            <div>
              <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                <span>Denoiser</span>
                <span className="text-[#0024C1] font-semibold">{denoiser}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={denoiser}
                onChange={(e) => setDenoiser(parseFloat(e.target.value))}
                className="w-full accent-[#0024C1] h-1.5 bg-gray-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: PREVIEW & SAVE (FLEX-1) */}
        <div className="flex-1 bg-white p-4 rounded-lg border border-gray-200 shadow-2xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-gray-100">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Sparkles size={16} className="text-[#0024C1]" />
                Test Preview Workspace
              </h2>
              <div className="flex items-center gap-2">
                <span className="bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded">
                  1024x1024
                </span>
                <span className="bg-blue-50 text-[#0024C1] text-[10px] font-medium px-2 py-0.5 rounded font-mono">
                  {model}
                </span>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-gray-900 border border-gray-200/80 rounded-lg h-[48vh] relative flex items-center justify-center overflow-hidden mb-3 p-4">
              {isGenerating ? (
                <div className="text-center p-6 flex flex-col items-center justify-center text-white space-y-3">
                  <Loader2 size={36} className="animate-spin text-[#0024C1]" />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Generative AI Rendering... {genProgress}%
                  </p>
                  <div className="w-48 h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-yellow-400 transition-all duration-200"
                      style={{ width: `${genProgress}%` }}
                    />
                  </div>
                </div>
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Generated AI Preview"
                  className="max-h-full max-w-full object-contain rounded"
                />
              ) : (
                <div className="text-center p-6 flex flex-col items-center text-gray-400">
                  <ImageIcon size={44} className="text-gray-600 mb-2" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                    [ AI Generation Preview Ready ]
                  </span>
                  <p className="text-[11px] text-gray-500 mt-1 max-w-xs">
                    Klik tombol "Generate Preview" di bawah untuk merender visual AI secara langsung.
                  </p>
                </div>
              )}

              {/* Absolute Status Badge */}
              <div className="absolute bottom-2.5 left-2.5 bg-black/80 text-white text-[10px] font-medium px-2.5 py-1 rounded backdrop-blur-2xs border border-white/10">
                {isGenerating ? `Processing ${genProgress}%` : (previewUrl ? 'Generated 1024x1024' : 'Awaiting Generation')}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-brutal-yellow text-brutal-black py-2.5 text-xs md:text-sm font-black rounded-lg shadow-2xs hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-brutal-black"
            >
              {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              <span>{previewUrl ? 'Re-Generate Preview' : 'Generate Preview'}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isGenerating}
              className="w-full bg-[#0024C1] text-white py-2.5 text-xs md:text-sm font-bold rounded-lg shadow-2xs hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save size={16} />
              <span>Simpan Ke Style Library</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}