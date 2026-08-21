    import Link from 'next/link';
    import { Plus } from 'lucide-react';

    export default function StyleLibrary() {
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
            {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden group hover:border-[#0024C1]/50 transition-colors">
                <div className="h-44 bg-gray-50 flex items-center justify-center relative border-b border-gray-100">
                <span className="text-xs text-gray-400 font-medium">[ Thumbnail AI 0{item} ]</span>
                <div className="absolute top-2 right-2 bg-gray-900/80 text-[#FFD700] text-[10px] px-2 py-0.5 rounded backdrop-blur-2xs font-medium">
                    Tampil di Kiosk
                </div>
                </div>
                <div className="p-3.5">
                <h3 className="font-semibold text-gray-900 text-xs group-hover:text-[#0024C1] transition-colors">
                    Tema Master 0{item}
                </h3>
                <p className="text-[11px] text-gray-400 truncate mt-0.5 font-mono">
                    Prompt: (masterpiece, best quality), cyberpunk style...
                </p>
                </div>
            </div>
            ))}
        </div>
        </div>
    );
    }