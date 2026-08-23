'use client';

import { useAppStore } from '@/store/useAppStore';

export default function AdminDashboard() {
  const history = useAppStore((state) => state.history);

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

        {/* DUAL-STAT METRIC BOXES */}
        <div className="flex items-center gap-3">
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
        </div>
      </div>
      
      {/* GRID LIVE HISTORY */}
      {history.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-500 font-medium">Belum ada riwayat aktivitas pengunjung.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {history.map((record) => (
            <div key={record.id} className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden flex flex-col hover:border-gray-300 transition-colors">
              <div className="h-44 bg-gray-50 flex flex-col items-center justify-center border-b border-gray-100 p-4 relative">
                <span className="text-sm font-bold text-gray-800">{record.visitorName}</span>
                <span className="text-xs text-[#0024C1] font-semibold mt-1">Tema: {record.themeName}</span>
                {record.category && (
                  <span className="text-[10px] text-gray-400 font-mono mt-0.5">{record.category}</span>
                )}
              </div>
              <div className="p-3.5 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-900 text-xs">
                    {record.visitorName}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Tema: {record.themeName}</p>
                </div>
                <span className="text-[10px] font-semibold text-[#0024C1] bg-blue-50 px-2 py-0.5 rounded">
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