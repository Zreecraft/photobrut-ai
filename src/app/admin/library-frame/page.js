    import Link from 'next/link';
    import { Plus } from 'lucide-react';

    export default function LibraryFrame() {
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
            {[1, 2, 3, 4].map((item) => (
            <div
                key={item}
                className="bg-white rounded-lg border border-gray-200 shadow-2xs p-3.5 hover:border-[#0024C1]/50 transition-colors cursor-pointer group flex flex-col justify-between"
            >
                <div className="h-48 bg-gray-50 rounded-md mb-3 flex items-center justify-center border border-dashed border-gray-200 group-hover:border-blue-200 transition-colors relative overflow-hidden">
                <span className="text-xs text-gray-400 font-medium">[ Frame PNG 0{item} ]</span>
                </div>
                <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-[#0024C1] transition-colors text-xs">
                    Frame Template 0{item}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5 font-mono">1080 x 1920 px • PNG</p>
                </div>
            </div>
            ))}
        </div>
        </div>
    );
    }