'use client';

import Link from 'next/link';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function LibraryFrame() {
  const frames = useAppStore((state) => state.frames);
  const toggleFrameStatus = useAppStore((state) => state.toggleFrameStatus);

  return (
    <div>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Library Frames
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Kelola overlay visual PNG untuk output foto pengunjung.</p>
        </div>
        <Link
          href="/admin/library-frame/upload"
          className="bg-[#0024C1] text-white px-4 py-2 rounded-lg font-medium text-xs hover:bg-blue-800 transition shadow-2xs flex items-center justify-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Upload Frame</span>
        </Link>
      </div>

      {/* FRAME CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {frames.map((frame) => (
          <div
            key={frame.id}
            className={`bg-white rounded-lg border shadow-2xs p-3.5 transition-colors flex flex-col justify-between ${
              frame.isActive ? 'border-gray-200 hover:border-[#0024C1]/50' : 'border-gray-200 bg-gray-100/50 opacity-75'
            }`}
          >
            <div className="h-48 bg-gray-50 rounded-md mb-3 flex items-center justify-center border border-dashed border-gray-200 relative overflow-hidden p-2 text-center">
              <span className="text-xs text-gray-500 font-medium line-clamp-2">{frame.name}</span>
              <div className="absolute top-2 right-2">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                  frame.isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-gray-100 text-gray-500 border-gray-200'
                }`}>
                  {frame.isActive ? 'AKTIF' : 'NON-AKTIF'}
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-semibold text-gray-900 text-xs truncate" title={frame.name}>
                  {frame.name}
                </h3>
                <button
                  type="button"
                  onClick={() => toggleFrameStatus(frame.id)}
                  className={`text-[11px] font-medium px-2 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                    frame.isActive
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  title="Toggle status aktif"
                >
                  {frame.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                  <span>{frame.isActive ? 'Aktif' : 'Aktifkan'}</span>
                </button>
              </div>
              <p className="text-[11px] text-gray-400 font-mono">1080 x 1920 px • PNG</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}