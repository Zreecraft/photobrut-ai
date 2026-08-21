    'use client';

    import Link from 'next/link';
    import { useRouter } from 'next/navigation';
    import { useState } from 'react';

    export default function KioskLanding() {
    const router = useRouter();
    const [clickCount, setClickCount] = useState(0);
    const [pin, setPin] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pinError, setPinError] = useState(false);

    // Handle clicking the terminal status badge
    const handleBadgeClick = () => {
        const nextCount = clickCount + 1;
        if (nextCount >= 5) {
        setIsModalOpen(true);
        setClickCount(0);
        } else {
        setClickCount(nextCount);
        }
    };

    // Handle Numpad input
    const handleNumClick = (val) => {
        if (pinError) setPinError(false);
        if (pin.length < 3) {
        setPin((prev) => prev + val);
        }
    };

    // Handle Backspace
    const handleBackspace = () => {
        if (pinError) setPinError(false);
        setPin((prev) => prev.slice(0, -1));
    };

    // Handle Close Modal
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setPin('');
        setClickCount(0);
        setPinError(false);
    };

    // Handle Admin Confirmation with strictly "911" PIN check
    const handleConfirm = () => {
        if (pin === '911') {
        setIsModalOpen(false);
        setPin('');
        setPinError(false);
        router.push('/admin');
        } else {
        // Wrong PIN logic: clear input and show visual error
        setPin('');
        setPinError(true);
        setTimeout(() => {
            setPinError(false);
        }, 1500);
        }
    };

    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-white overflow-hidden select-none">

        {/* ===== FLOATING ABSTRACT ICONS ===== */}

        {/* Star - Top Left */}
        <svg className="absolute top-[12%] left-[10%] w-12 h-12 text-brutal-blue animate-float" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
        </svg>

        {/* Globe - Center Left */}
        <svg className="absolute top-[38%] left-[18%] w-14 h-14 text-gray-300 animate-float-delay" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20M12 2c3 3.5 3 14.5 0 20M12 2c-3 3.5-3 14.5 0 20" />
        </svg>

        {/* Arrow - Center Right */}
        <svg className="absolute top-[42%] right-[15%] w-16 h-16 text-brutal-blue animate-float" viewBox="0 0 24 24" fill="currentColor">
            <path d="M5 12h14M13 5l7 7-7 7" />
            <polygon points="4,8 20,12 4,16" />
        </svg>

        {/* Rotated Rectangle - Top Right */}
        <svg className="absolute top-[15%] right-[18%] w-12 h-12 text-brutal-black rotate-12 animate-float-delay" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="0" />
            <line x1="3" y1="3" x2="21" y2="21" />
        </svg>

        {/* Cursor Arrow - Bottom Left */}
        <svg className="absolute bottom-[30%] left-[12%] w-10 h-10 text-red-300 rotate-[-15deg] animate-float" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 1L4 18L9 13L15 21L18 19L12 11L19 11L4 1Z" />
        </svg>

        {/* 4-Point Star - Bottom Right */}
        <svg className="absolute bottom-[22%] right-[8%] w-14 h-14 text-red-500 animate-float-delay" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0L13.5 9.5L23 11L13.5 12.5L12 22L10.5 12.5L1 11L10.5 9.5Z" />
            <path d="M12 4L13 10L19 11L13 12L12 18L11 12L5 11L10.5 9.5Z" fill="white" />
        </svg>

        {/* ===== MAIN CENTERPIECE ===== */}
        <div className="relative z-10 flex flex-col items-center justify-center">

            {/* Overlapping PHOTO + BRUT text */}
            <div className="relative mb-4">
            {/* PHOTO - hollow/outline */}
            <h1 className="text-hollow-lg text-[110px] md:text-[160px] lg:text-[200px] leading-[0.85] tracking-tighter font-[family-name:var(--font-archivo)] uppercase select-none">
                PHOTO
            </h1>
            {/* BRUT - solid black, offset overlap */}
            <h1 className="text-[110px] md:text-[160px] lg:text-[200px] leading-[0.85] tracking-tighter font-[family-name:var(--font-archivo)] uppercase text-brutal-black -mt-8 md:-mt-14 lg:-mt-20 ml-4 md:ml-8 select-none">
                BRUT
            </h1>
            </div>

            {/* Terminal Status Badge (Trigger for Admin Modal on 5 Clicks) */}
            <button
            type="button"
            onClick={handleBadgeClick}
            className="terminal-badge mt-2 mb-6 shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:bg-yellow-100 active:translate-y-0.5 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all cursor-pointer select-none"
            >
            STATUS: ONLINE
            </button>
        </div>

        {/* ===== BOTTOM CTA BUTTON ===== */}
        <div className="absolute bottom-0 left-0 right-0 px-6 pb-8 md:px-12 lg:px-20 z-10">
            <Link
            href="/kategori"
            className="block w-full text-center bg-brutal-blue text-white text-xl md:text-3xl lg:text-4xl font-[family-name:var(--font-archivo)] uppercase tracking-wide py-5 md:py-7 border-4 border-brutal-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[4px_4px_0_0_rgba(0,0,0,1)] active:translate-y-2 active:shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all rounded-none"
            >
            SENTUH LAYAR UNTUK MULAI →
            </Link>
        </div>

        {/* ===== HIDDEN ADMIN LOGIN MODAL ===== */}
        {isModalOpen && (
            <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
            
            {/* Modal Container */}
            <div className="relative bg-white border-4 md:border-8 border-brutal-black shadow-[12px_12px_0_0_#000] w-full max-w-sm md:max-w-md p-6 rounded-none flex flex-col items-center">
                
                {/* Close Button (Top-Right) */}
                <button
                type="button"
                onClick={handleCloseModal}
                className="absolute top-3 right-3 bg-white border-2 border-brutal-black w-8 h-8 flex items-center justify-center text-lg font-black hover:bg-brutal-yellow transition-colors cursor-pointer"
                >
                ✕
                </button>

                {/* Header */}
                <div className="w-full border-y-4 border-brutal-black py-3 mb-6 text-center">
                <h2 className="text-xl md:text-2xl font-[family-name:var(--font-archivo)] uppercase tracking-wide text-brutal-black">
                    OTORISASI SISTEM
                </h2>
                </div>

                {/* PIN Display */}
                <div className="flex flex-col items-center mb-6">
                <div className="flex items-center justify-center gap-4 mb-2">
                    {[0, 1, 2].map((idx) => (
                    <div
                        key={idx}
                        className={`border-4 rounded-full h-8 w-8 transition-colors ${
                        pinError
                            ? 'border-red-600 bg-red-500 animate-pulse'
                            : pin.length > idx
                            ? 'border-brutal-black bg-brutal-black'
                            : 'border-brutal-black bg-white'
                        }`}
                    />
                    ))}
                </div>
                <span className={`text-xs font-[family-name:var(--font-archivo)] uppercase tracking-wider ${
                    pinError ? 'text-red-600 font-black' : 'text-gray-500'
                }`}>
                    {pinError ? 'PIN SALAH! COBA LAGI' : 'MASUKKAN PIN'}
                </span>
                </div>

                {/* Numpad Grid (3x4) */}
                <div className="w-full grid grid-cols-3 gap-3 md:gap-4 my-2 px-2 md:px-4">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                    <button
                    key={num}
                    type="button"
                    onClick={() => handleNumClick(num)}
                    className="border-4 border-brutal-black rounded-full aspect-square text-2xl font-[family-name:var(--font-archivo)] flex items-center justify-center bg-white hover:-translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-0 transition-all cursor-pointer select-none"
                    >
                    {num}
                    </button>
                ))}

                {/* Bottom Left: '*' Button */}
                <button
                    type="button"
                    onClick={() => handleNumClick('*')}
                    className="bg-brutal-black text-white border-4 border-brutal-black rounded-full aspect-square text-2xl font-[family-name:var(--font-archivo)] flex items-center justify-center hover:-translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-0 transition-all cursor-pointer select-none"
                >
                    *
                </button>

                {/* Bottom Center: '0' Button */}
                <button
                    type="button"
                    onClick={() => handleNumClick('0')}
                    className="border-4 border-brutal-black rounded-full aspect-square text-2xl font-[family-name:var(--font-archivo)] flex items-center justify-center bg-white hover:-translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-0 transition-all cursor-pointer select-none"
                >
                    0
                </button>

                {/* Bottom Right: Backspace Button */}
                <button
                    type="button"
                    onClick={handleBackspace}
                    className="border-4 border-brutal-black rounded-full aspect-square text-xl font-black flex items-center justify-center bg-white hover:-translate-y-1 hover:shadow-[3px_3px_0_0_#000] active:translate-y-0 transition-all cursor-pointer select-none"
                >
                    ⌫
                </button>
                </div>

                {/* Action Button */}
                <button
                type="button"
                onClick={handleConfirm}
                className="mt-6 w-full text-center bg-brutal-blue text-white text-lg md:text-xl font-[family-name:var(--font-archivo)] uppercase tracking-wide py-4 border-4 border-brutal-black shadow-[6px_6px_0_0_#000] hover:translate-y-0.5 hover:shadow-[3px_3px_0_0_#000] active:translate-y-1 transition-all rounded-none cursor-pointer"
                >
                KONFIRMASI →
                </button>

            </div>
            </div>
        )}

        </div>
    );
    }