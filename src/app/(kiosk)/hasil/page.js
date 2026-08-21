    import Link from 'next/link';

    export default function HasilPage() {
    return (
        <div className="relative min-h-screen w-full bg-brutal-grey flex flex-col items-center justify-center p-6 md:p-10">

        {/* ===== MAIN CONTENT - Side by Side ===== */}
        <div className="w-full max-w-6xl flex flex-col md:flex-row gap-6 md:gap-8 flex-1 items-stretch py-4">

            {/* ---- LEFT: Generated Image ---- */}
            <div className="flex-1 relative">
            {/* Yellow HASIL GENERATE Badge - overlapping top-left */}
            <div className="absolute -top-3 -left-2 md:-top-4 md:-left-3 bg-brutal-yellow text-brutal-black text-[10px] md:text-sm font-[family-name:var(--font-archivo)] uppercase px-3 py-1.5 md:px-4 md:py-2 border-2 border-brutal-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] z-20">
                HASIL GENERATE
            </div>

            {/* Image Container with layered borders */}
            <div className="relative bg-white border-4 border-brutal-black shadow-[10px_10px_0_0_rgba(0,0,0,1)] p-3 md:p-4 h-full">
                {/* Inner frame */}
                <div className="w-full h-full min-h-[350px] md:min-h-[450px] border-4 border-brutal-black bg-brutal-grey flex items-center justify-center relative overflow-hidden">
                {/* PHOTOBRUT watermark */}
                <div className="absolute top-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400">
                    PHOTOBRUT
                </div>
                <div className="absolute bottom-3 left-3 text-[10px] font-mono uppercase tracking-wider text-gray-400">
                    V1_04
                </div>

                {/* Placeholder abstract art */}
                <div className="relative w-4/5 h-4/5 flex items-center justify-center">
                    {/* Blue triangle shapes */}
                    <div className="absolute w-40 h-40 bg-brutal-blue rotate-12 -top-4 -left-4 opacity-80" />
                    <div className="absolute w-32 h-32 bg-brutal-blue -rotate-6 bottom-8 right-4 opacity-70" />
                    <div className="absolute w-24 h-24 bg-brutal-blue rotate-45 top-12 right-12 opacity-60" />

                    {/* Black circle */}
                    <div className="absolute w-36 h-36 bg-brutal-black rounded-full bottom-4 left-8" />

                    {/* Diagonal lines */}
                    <div className="absolute w-full h-1 bg-brutal-black rotate-[30deg] top-1/3" />
                    <div className="absolute w-full h-1.5 bg-brutal-black -rotate-[20deg] top-1/2" />
                    <div className="absolute w-3/4 h-0.5 bg-brutal-black rotate-[60deg] bottom-1/3" />

                    {/* Grid pattern overlay */}
                    <div className="absolute top-2 right-2 w-20 h-20 opacity-20">
                    <div className="w-full h-full" style={{
                        backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)',
                        backgroundSize: '8px 8px'
                    }} />
                    </div>

                    {/* Small decorative chevrons */}
                    <div className="absolute bottom-2 right-2 flex flex-col gap-0.5 opacity-40">
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                    <div className="text-brutal-blue text-lg font-bold">▼</div>
                    </div>
                </div>
                </div>
            </div>
            </div>

            {/* ---- RIGHT: QR Code Section ---- */}
            <div className="w-full md:w-[40%] flex flex-col gap-6 justify-center">
            {/* PINDAI SEKARANG header */}
            <div className="bg-brutal-purple border-4 border-brutal-black px-6 py-5 text-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-[family-name:var(--font-archivo)] uppercase tracking-tight">
                PINDAI SEKARANG
                </h2>
            </div>

            {/* QR Code Box */}
            <div className="bg-white border-4 border-brutal-black p-6 md:p-8 flex flex-col items-center shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
                {/* Mini window chrome */}
                <div className="w-full flex items-center gap-1 mb-3 pb-2 border-b-2 border-gray-200">
                <span className="text-[9px] font-mono uppercase tracking-wider text-gray-400">PHOTOBRUT</span>
                <div className="flex-1" />
                <div className="w-2 h-2 border border-gray-300" />
                <div className="w-2 h-2 border border-gray-300" />
                <div className="w-2 h-2 bg-brutal-black" />
                </div>

                {/* QR Placeholder */}
                <div className="w-40 h-40 md:w-48 md:h-48 bg-white border-4 border-brutal-black flex items-center justify-center mb-4 relative">
                {/* Fake QR pattern */}
                <div className="grid grid-cols-8 grid-rows-8 gap-[2px] w-3/4 h-3/4">
                    {Array.from({ length: 64 }).map((_, i) => (
                    <div
                        key={i}
                        className={`aspect-square ${
                        // Create a pseudo-QR pattern
                        (i < 24 && (i % 8 < 3 || (i < 3))) ||
                        (i > 39 && i % 8 < 3) ||
                        (i < 24 && i % 8 > 4) ||
                        (Math.random() > 0.5)
                            ? 'bg-brutal-black'
                            : 'bg-white'
                        }`}
                    />
                    ))}
                </div>

                {/* Corner markers */}
                <div className="absolute top-1 left-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-brutal-black" />
                </div>
                <div className="absolute top-1 right-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-brutal-black" />
                </div>
                <div className="absolute bottom-1 left-1 w-6 h-6 border-3 border-brutal-black bg-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-brutal-black" />
                </div>
                </div>

                <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400 text-center">
                SCAN CODE FOR ASSET ACCESS
                </p>
            </div>

            {/* Scan to download label */}
            <div className="terminal-badge self-center shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                SCAN TO DOWNLOAD HD FILE
            </div>
            </div>
        </div>

        {/* ===== BOTTOM ACTION ===== */}
        <div className="w-full flex justify-center mt-6 mb-4">
            <Link
            href="/"
            className="bg-brutal-black text-white text-lg md:text-xl font-[family-name:var(--font-archivo)] uppercase tracking-wide px-10 py-5 border-4 border-brutal-black shadow-[6px_6px_0_0_rgba(0,0,0,0.3)] hover:translate-y-1 hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.3)] active:translate-y-2 active:shadow-[1px_1px_0_0_rgba(0,0,0,0.3)] transition-all rounded-none"
            >
            SELESAI KEMBALI KE AWAL →
            </Link>
        </div>
        </div>
    );
    }