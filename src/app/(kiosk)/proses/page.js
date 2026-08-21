    import Link from 'next/link';

    export default function ProsesPage() {
    return (
        <div className="relative min-h-screen w-full bg-white flex overflow-hidden">

        {/* ===== LEFT ACCENT SIDEBAR ===== */}
        <div className="hidden md:flex w-16 lg:w-20 bg-brutal-grey border-r-4 border-brutal-black flex-col items-center justify-center relative">
            {/* Decorative diamond */}
            <div className="w-8 h-8 bg-gray-400 rotate-45 border-2 border-brutal-black" />
        </div>

        {/* ===== MAIN CONTENT ===== */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 md:px-12 py-8 relative">

            {/* ---- CORNER TERMINAL BADGES ---- */}
            {/* Top Left */}
            <div className="absolute top-4 left-4 md:top-6 md:left-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            SYS_STATUS: RENDERING MESH...
            </div>

            {/* Top Right */}
            <div className="absolute top-4 right-4 md:top-6 md:right-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            LATENCY: 12MS
            </div>

            {/* Bottom Left */}
            <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            MEM: 4.2GB / 8.0GB
            </div>

            {/* Bottom Right */}
            <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 terminal-badge shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
            APPLYING_STYLE: 88%
            </div>

            {/* ---- CENTERPIECE TEXT ---- */}
            <div className="text-center mb-8 md:mb-12">
            <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
                MEMPROSES
            </h1>
            <h1 className="text-5xl md:text-7xl lg:text-[110px] font-[family-name:var(--font-archivo)] uppercase tracking-tighter leading-[0.9]">
                DATA VISUAL
            </h1>
            </div>

            {/* Divider Line */}
            <div className="w-full max-w-xl h-0.5 bg-brutal-black mb-6" />

            {/* Description Text */}
            <p className="text-center text-sm md:text-base text-gray-500 max-w-xl mb-10 md:mb-14 tracking-wide leading-relaxed">
            Please wait while the system constructs the high-fidelity geometry and applies structural styles. Do not disconnect the power source.
            </p>

            {/* ---- PROGRESS BAR ---- */}
            <div className="w-full max-w-2xl relative">
            {/* Percentage Label */}
            <div className="flex justify-end mb-2 items-center gap-3">
                <span className="text-4xl md:text-5xl lg:text-6xl font-[family-name:var(--font-archivo)] tracking-tighter">
                70%
                </span>
                {/* Spinning circle indicator */}
                <div className="w-8 h-8 md:w-10 md:h-10 border-3 border-brutal-blue border-t-transparent rounded-full animate-spin" />
            </div>

            {/* Bar */}
            <div className="w-full h-14 md:h-16 border-4 border-brutal-black bg-white relative shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
                <div className="absolute top-0 left-0 h-full bg-brutal-blue w-[70%] transition-all duration-1000" />
            </div>
            </div>

            {/* Dev Skip Link */}
            <Link href="/hasil" className="mt-10 text-xs font-mono text-gray-300 underline uppercase tracking-wider hover:text-gray-500 transition-colors">
            [DEV] Skip to Result →
            </Link>
        </div>
        </div>
    );
    }