    'use client';

    import Link from 'next/link';
    import { usePathname } from 'next/navigation';
    import { LayoutDashboard, Image as ImageIcon, Sparkles, Tag, LogOut, Wand2 } from 'lucide-react';

    export default function AdminLayout({ children }) {
    const pathname = usePathname();

    const navItems = [
        { href: '/admin', label: 'Live History', icon: LayoutDashboard },
        { href: '/admin/categories', label: 'Categories', icon: Tag },
        { href: '/admin/library-frame', label: 'Library Frames', icon: ImageIcon },
        { href: '/admin/photo-ai', label: 'Style Library', icon: Sparkles },
        { href: '/admin/preset-generator', label: 'Preset Generator', icon: Wand2 },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-[#F8F9FA] font-sans text-gray-900 antialiased">
        
        {/* SIDEBAR - ROYAL BLUE (#0024C1) */}
        <aside className="w-60 bg-[#0024C1] text-white flex flex-col justify-between shadow-lg h-full shrink-0">
            
            {/* TOP SECTION: BRAND & NAVIGATION */}
            <div className="p-5">
            {/* Brand Header */}
            <div className="flex items-center gap-2 mb-6 px-1">
                <h1 className="text-lg font-bold tracking-tight text-white">
                PHOTOBRUT <span className="text-[#FFD700]">AI</span>
                </h1>
                <span className="text-[10px] font-semibold bg-white/15 px-2 py-0.5 rounded text-gray-200">
                Admin
                </span>
            </div>

            <p className="text-[11px] font-medium text-blue-200/60 uppercase tracking-wider mb-2 px-1">
                Management
            </p>
            
            <nav className="space-y-1">
                {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

                return (
                    <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors text-xs md:text-sm ${
                        isActive
                        ? 'text-[#FFD700] bg-white/12 border border-white/10 font-semibold shadow-2xs'
                        : 'text-gray-200 hover:bg-white/8 hover:text-white font-medium'
                    }`}
                    >
                    <Icon size={18} className={isActive ? 'text-[#FFD700]' : 'text-blue-200/80'} />
                    <span>{item.label}</span>
                    </Link>
                );
                })}
            </nav>
            </div>

            {/* BOTTOM SECTION: EXIT TO KIOSK */}
            <div className="p-5 border-t border-white/10">
            <Link
                href="/"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-red-200 bg-red-500/10 border border-red-400/20 hover:bg-red-500/20 hover:text-white transition-colors group"
            >
                <LogOut size={16} className="text-red-300 group-hover:text-white transition-colors" />
                <span>Kembali ke Kiosk</span>
            </Link>
            </div>

        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 h-full overflow-y-auto">
            <div className="p-8 w-full max-w-7xl mx-auto">
            {children}
            </div>
        </main>
        
        </div>
    );
    }