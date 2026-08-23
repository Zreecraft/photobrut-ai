'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Sliders, Sparkles, Image as ImageIcon } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function CreationWorkshop() {
  const router = useRouter();
  const addTheme = useAppStore((state) => state.addTheme);

  const [category, setCategory] = useState('KARTUN 3D');
  const [themeName, setThemeName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [creativity, setCreativity] = useState(0.75);
  const [steps, setSteps] = useState(30);
  const [denoiser, setDenoiser] = useState(0.5);

  const handleSave = () => {
    addTheme({
      category: category,
      name: themeName.trim() ? themeName.trim().toUpperCase() : 'STYLE BARU',
      prompt: prompt.trim() || 'Custom AI Visual Style',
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
              className="w-full p-2 text-xs font-normal border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer font-semibold text-gray-800"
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
            <select className="w-full p-2 text-xs font-normal border border-gray-200 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:border-[#0024C1] transition-colors cursor-pointer">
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
                Test Preview
              </h2>
              <div className="flex items-center gap-2">
                <span className="bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded">
                  1024x1024
                </span>
                <span className="bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded">
                  Seed: -1
                </span>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-gray-50 border border-gray-200/80 rounded-lg h-[52vh] relative flex items-center justify-center overflow-hidden mb-3">
              <div className="text-center p-6 flex flex-col items-center">
                <ImageIcon size={40} className="text-gray-300 mb-2" />
                <span className="text-xs text-gray-400 font-medium">
                  [ AI Generation Preview Ready ]
                </span>
              </div>

              {/* Absolute Badge */}
              <div className="absolute bottom-2.5 left-2.5 bg-gray-900/80 text-white text-[10px] font-medium px-2 py-0.5 rounded backdrop-blur-2xs">
                Preview Ready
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
            <span>Simpan Style</span>
          </button>
        </div>

      </div>
    </div>
  );
}