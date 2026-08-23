  'use client';

  import { useState } from 'react';
  import { useRouter } from 'next/navigation';
  import { Save, UploadCloud, Image as ImageIcon, Layers } from 'lucide-react';
  import { useAppStore } from '@/store/useAppStore';

  export default function UploadFrameWorkspace() {
    const router = useRouter();
    const addFrame = useAppStore((state) => state.addFrame);
    const [frameName, setFrameName] = useState('');
    const [resolution, setResolution] = useState('1080x1920');

    const handleSave = () => {
      addFrame({
        name: frameName || 'Frame Template Baru',
        url: '',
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

            {/* SECTION 2: RESOLUTION / ASPECT RATIO */}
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

            {/* SECTION 3: FILE DROPZONE */}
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
                  Klik atau seret file PNG ke sini
                </p>
                <p className="text-[10px] text-gray-400 font-normal">
                  Transparan PNG • Max 10MB
                </p>
                <input
                  id="upload-frame-file"
                  type="file"
                  accept="image/png"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      // File selection handler
                    }
                  }}
                />
              </label>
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
              <div className="bg-gray-50 border border-gray-200/80 rounded-lg h-[52vh] relative flex items-center justify-center overflow-hidden mb-3">
                <div className="text-center p-6 flex flex-col items-center">
                  <ImageIcon size={40} className="text-gray-300 mb-2" />
                  <span className="text-xs text-gray-400 font-medium">
                    [ Frame Overlay Preview ]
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
              <span>Simpan Frame</span>
            </button>
          </div>

        </div>
      </div>
    );
  }
