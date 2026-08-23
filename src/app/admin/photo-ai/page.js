'use client';

import Link from 'next/link';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function StyleLibrary() {
  const themes = useAppStore((state) => state.themes);
  const toggleThemeStatus = useAppStore((state) => state.toggleThemeStatus);

  return (
    <div>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Style Library AI
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Koleksi hasil testing prompt yang siap ditampilkan ke layar Kiosk pengunjung.
          </p>
        </div>
        <Link
          href="/admin/workshop"
          className="bg-[#0024C1] text-white px-4 py-2 rounded-lg font-medium text-xs hover:bg-blue-800 transition shadow-2xs flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Generate Photo AI (Workshop)</span>
        </Link>
      </div>
      
      {/* STYLE CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {themes.map((theme) => (
          <div
            key={theme.id}
            className={`bg-white rounded-lg border shadow-2xs overflow-hidden group transition-colors flex flex-col justify-between ${
              theme.isActive ? 'border-gray-200 hover:border-[#0024C1]/50' : 'border-gray-200 bg-gray-100/50 opacity-75'
            }`}
          >
            <div className="h-44 bg-gray-50 flex items-center justify-center relative border-b border-gray-100 p-4 text-center">
              <span className="text-xs text-gray-500 font-bold uppercase">{theme.name}</span>
              <div className="absolute top-2 left-2 bg-blue-50 text-[#0024C1] text-[10px] px-2 py-0.5 rounded font-bold">
                {theme.category}
              </div>
              <div className="absolute top-2 right-2">
                <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                  theme.isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-gray-100 text-gray-500 border-gray-200'
                }`}>
                  {theme.isActive ? 'Tampil di Kiosk' : 'Sembunyi'}
                </span>
              </div>
            </div>
            <div className="p-3.5 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 text-xs group-hover:text-[#0024C1] transition-colors uppercase">
                    {theme.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleThemeStatus(theme.id)}
                    className={`text-[11px] font-medium px-2 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                      theme.isActive
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {theme.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    <span>{theme.isActive ? 'Aktif' : 'Aktifkan'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5 font-mono">
                  Prompt: {theme.prompt}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}