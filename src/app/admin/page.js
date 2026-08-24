'use client';

import { useAppStore } from '@/store/useAppStore';
import { Trash2, Image as ImageIcon } from 'lucide-react';

export default function AdminDashboard() {
  const history = useAppStore((state) => state.history);
  const deleteHistoryRecord = useAppStore((state) => state.deleteHistoryRecord);
  const clearHistory = useAppStore((state) => state.clearHistory);

  return (
    <div>
      {/* HEADER WITH DUAL STATS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Live History & Aktivitas
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Pantau foto pengunjung yang baru saja di-generate secara real-time.
          </p>
        </div>

        {/* DUAL-STAT METRIC BOXES & CLEAR BUTTON */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Stat 1: Total Hari Ini */}
          <div className="bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-2xs flex items-center gap-3">
            <span className="text-xs font-medium text-gray-500">
              Total Hari Ini:
            </span>
            <span className="text-lg font-bold text-[#0024C1]">
              {history.length}
            </span>
          </div>

          {/* Stat 2: Total Keseluruhan */}
          <div className="bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-2xs flex items-center gap-3">
            <span className="text-xs font-medium text-gray-500">
              Total Keseluruhan:
            </span>
            <span className="text-lg font-bold text-gray-900">
              {history.length}
            </span>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirm('Kosongkan semua riwayat aktivitas?')) {
                  clearHistory();
                }
              }}
              className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Bersihkan Riwayat</span>
            </button>
          )}
        </div>
      </div>
      
      {/* GRID LIVE HISTORY */}
      {history.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-500 font-medium">Belum ada riwayat aktivitas pengunjung.</p>
          <p className="text-xs text-gray-400 mt-1">Gunakan Kiosk untuk melakukan foto dan hasil akan otomatis tersimpan di sini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {history.map((record) => (
            <div key={record.id} className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden flex flex-col hover:border-gray-300 transition-colors relative group">
              
              {/* Image Box */}
              <div className="h-52 bg-gray-900 flex items-center justify-center border-b border-gray-100 relative overflow-hidden">
                {record.imageUrl ? (
                  <img
                    src={record.imageUrl}
                    alt={record.visitorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 flex flex-col items-center justify-center text-gray-400">
                    <ImageIcon size={32} className="mb-1 opacity-50" />
                    <span className="text-xs font-semibold text-gray-300">{record.visitorName}</span>
                    <span className="text-[10px] text-gray-500">Tanpa Foto</span>
                  </div>
                )}

                {/* Delete button overlay */}
                <button
                  type="button"
                  onClick={() => deleteHistoryRecord(record.id)}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-700 cursor-pointer"
                  title="Hapus riwayat ini"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Card Meta Footer */}
              <div className="p-3.5 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-900 text-xs">
                    {record.visitorName}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Tema: <span className="font-medium text-[#0024C1]">{record.themeName}</span></p>
                  {record.category && (
                    <p className="text-[10px] text-gray-400 font-mono mt-0.5">{record.category}</p>
                  )}
                </div>
                <span className="text-[10px] font-semibold text-[#0024C1] bg-blue-50 px-2 py-1 rounded border border-blue-100">
                  {record.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}