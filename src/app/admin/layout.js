    import Link from 'next/link';
    import { LayoutDashboard, Image as ImageIcon, Sparkles, Settings, User } from 'lucide-react';

    export default function AdminLayout({ children }) {
    return (
        <div className="min-h-screen flex bg-[#F8F9FA] font-sans text-gray-900">
        
        {/* SIDEBAR - ROYAL BLUE (#0024C1) */}
        <aside className="w-64 bg-[#0024C1] text-white flex flex-col justify-between shadow-2xl h-screen sticky top-0">
            <div className="p-6">
            <h1 className="text-2xl font-black tracking-wider mb-8">
                PHOTOBRUT <span className="text-[#FFD700]">AI</span>
            </h1>
            
            <nav className="space-y-2">
                <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#FFD700] bg-white/10 border border-white/5 transition">
                <LayoutDashboard size={20} />
                <span className="font-semibold text-sm">Live History</span>
                </Link>
                
                <Link href="/admin/library-frame" className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition">
                <ImageIcon size={20} />
                <span className="font-medium text-sm">Library Frames</span>
                </Link>
                
                <Link href="/admin/photo-ai" className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition">
                <Sparkles size={20} />
                <span className="font-medium text-sm">Style Library</span>
                </Link>
            </nav>
            </div>
        </aside>

        {/* KONTEN UTAMA */}
        <main className="flex-1 overflow-y-auto">
            <div className="p-8 w-full max-w-7xl mx-auto">
            {children}
            </div>
        </main>
        
        </div>
    );
    }