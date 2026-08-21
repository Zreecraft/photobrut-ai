    export default function AdminDashboard() {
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
                245
                </span>
            </div>

            {/* Stat 2: Total Keseluruhan */}
            <div className="bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-2xs flex items-center gap-3">
                <span className="text-xs font-medium text-gray-500">
                Total Keseluruhan:
                </span>
                <span className="text-lg font-bold text-gray-900">
                1,402
                </span>
            </div>
            </div>
        </div>
        
        {/* GRID LIVE HISTORY */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((item) => (
            <div key={item} className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden flex flex-col hover:border-gray-300 transition-colors">
                <div className="h-44 bg-gray-50 flex items-center justify-center border-b border-gray-100">
                <span className="text-xs text-gray-400 font-medium">[ 3D Preview Placeholder ]</span>
                </div>
                <div className="p-3.5 flex justify-between items-center">
                <div>
                    <p className="font-semibold text-gray-900 text-xs">
                    Pengunjung {item}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Tema: Cyberpunk</p>
                </div>
                <span className="text-[10px] font-semibold text-[#0024C1] bg-blue-50 px-2 py-0.5 rounded">
                    14:32 WIB
                </span>
                </div>
            </div>
            ))}
        </div>
        </div>
    );
    }