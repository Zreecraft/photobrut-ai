import Link from 'next/link';
import { Plus } from 'lucide-react';

export default function StyleLibrary() {
  return (
    <div>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-1 font-[family-name:var(--font-archivo)] uppercase tracking-tight">
            STYLE LIBRARY AI
          </h1>
          <p className="text-gray-500 text-sm">
            Koleksi hasil testing prompt yang siap ditampilkan ke layar Kiosk pengunjung.
          </p>
        </div>
        <Link
          href="/admin/workshop"
          className="bg-[#0024C1] text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-800 transition shadow-sm flex items-center justify-center gap-2 font-[family-name:var(--font-archivo)] uppercase text-sm tracking-wide"
        >
          <Plus size={20} />
          <span>GENERATE PHOTO AI (WORKSHOP)</span>
        </Link>
      </div>
      
      {/* STYLE CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden group hover:border-[#0024C1] hover:shadow-md transition-all">
            <div className="h-48 bg-gray-100 flex items-center justify-center relative border-b border-gray-100">
              <span className="text-gray-400 font-bold text-sm">[ Thumbnail AI 0{item} ]</span>
              <div className="absolute top-2 right-2 bg-black/70 text-[#FFD700] text-xs px-2.5 py-1 rounded-md backdrop-blur-xs font-bold uppercase tracking-wider font-[family-name:var(--font-archivo)]">
                TAMPIL DI KIOSK
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-gray-900 font-[family-name:var(--font-archivo)] uppercase text-sm group-hover:text-[#0024C1] transition-colors">
                Tema Master 0{item}
              </h3>
              <p className="text-xs text-gray-500 truncate mt-1 font-mono">
                Prompt: (masterpiece, best quality), cyberpunk style...
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
