    'use client';

    import Link from 'next/link';
    import { useRouter } from 'next/navigation';
    import { useState, useEffect } from 'react';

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

    // Physical Keyboard Listener when Admin Modal is Open
    useEffect(() => {
        if (!isModalOpen) return;

        const handleKeyDown = (e) => {
            if (e.key >= '0' && e.key <= '9') {
                if (pinError) setPinError(false);
                setPin((prev) => (prev.length < 3 ? prev + e.key : prev));
            } else if (e.key === '*') {
                if (pinError) setPinError(false);
                setPin((prev) => (prev.length < 3 ? prev + '*' : prev));
            } else if (e.key === 'Backspace') {
                if (pinError) setPinError(false);
                setPin((prev) => prev.slice(0, -1));
            } else if (e.key === 'Enter') {
                handleConfirm();
            } else if (e.key === 'Escape') {
                handleCloseModal();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isModalOpen, pin, pinError]);

    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-white overflow-hidden select-none">

        {/* ===== FLOATING RICH NEO-BRUTALIST STICKERS ===== */}

        {/* 1. Sparkle Badge - Top Left */}
        <div className="absolute top-[10%] left-[8%] animate-float z-10 pointer-events-none">
          <div className="bg-brutal-yellow text-brutal-black p-3.5 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] -rotate-12">
            <svg className="w-8 h-8 md:w-11 md:h-11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
            </svg>
          </div>
        </div>

        {/* 2. Film Camera Badge - Top Right */}
        <div className="absolute top-[14%] right-[10%] animate-float-delay z-10 pointer-events-none">
          <div className="bg-brutal-blue text-white p-3.5 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] rotate-12">
            <svg className="w-8 h-8 md:w-11 md:h-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="2" y="6" width="20" height="13" rx="0" fill="currentColor" fillOpacity="0.1" />
              <circle cx="12" cy="12.5" r="3.5" />
              <path d="M8 6L10 3h4l2 3" />
            </svg>
          </div>
        </div>

        {/* 3. AI Smiley Badge - Center Left */}
        <div className="absolute top-[38%] left-[12%] animate-float-delay z-10 pointer-events-none hidden sm:block">
          <div className="bg-brutal-purple text-brutal-black p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] -rotate-6">
            <svg className="w-9 h-9 md:w-12 md:h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" fill="#FFD000" />
              <circle cx="8.5" cy="9.5" r="1.5" fill="#000" />
              <circle cx="15.5" cy="9.5" r="1.5" fill="#000" />
              <path d="M7 14.5C8.5 17 15.5 17 17 14.5" stroke="#000" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* 4. Lightning Energy Badge - Center Right */}
        <div className="absolute top-[40%] right-[12%] animate-float z-10 pointer-events-none hidden sm:block">
          <div className="bg-brutal-yellow text-brutal-black p-3.5 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] rotate-6">
            <svg className="w-8 h-8 md:w-11 md:h-11" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
        </div>

        {/* 5. Cursor Pointer Badge - Bottom Left */}
        <div className="absolute bottom-[28%] left-[8%] animate-float z-10 pointer-events-none">
          <div className="bg-white text-brutal-black p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] -rotate-12">
            <svg className="w-7 h-7 md:w-10 md:h-10 text-red-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 1L4 18L9 13L15 21L18 19L12 11L19 11L4 1Z" stroke="#000" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* 6. Double Sparkle Star Badge - Bottom Right */}
        <div className="absolute bottom-[22%] right-[8%] animate-float-delay z-10 pointer-events-none">
          <div className="bg-brutal-blue text-brutal-yellow p-3.5 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] rotate-12">
            <svg className="w-8 h-8 md:w-11 md:h-11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0L13.5 9.5L23 11L13.5 12.5L12 22L10.5 12.5L1 11L10.5 9.5Z" />
              <path d="M12 4L13 10L19 11L13 12L12 18L11 12L5 11L10.5 9.5Z" fill="white" />
            </svg>
          </div>
        </div>

        {/* 7. Heart Sparkle Badge - Upper Center Left */}
        <div className="absolute top-[20%] left-[22%] animate-float z-10 pointer-events-none hidden lg:block">
          <div className="bg-red-500 text-white p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] rotate-6">
            <svg className="w-7 h-7 md:w-9 md:h-9" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        </div>

        {/* 8. Retro Film Roll Badge - Upper Center Right */}
        <div className="absolute top-[22%] right-[22%] animate-float-delay z-10 pointer-events-none hidden lg:block">
          <div className="bg-brutal-black text-brutal-yellow p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#FFD000] -rotate-12">
            <svg className="w-7 h-7 md:w-9 md:h-9" viewBox="0 0 24 24" fill="currentColor">
              <rect x="2" y="4" width="20" height="16" rx="0" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="8" cy="12" r="3" fill="currentColor" />
              <circle cx="16" cy="12" r="3" fill="currentColor" />
            </svg>
          </div>
        </div>

        {/* 9. Vision Lens Badge - Lower Center Left */}
        <div className="absolute bottom-[18%] left-[22%] animate-float-delay z-10 pointer-events-none hidden lg:block">
          <div className="bg-brutal-yellow text-brutal-blue p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] rotate-12">
            <svg className="w-7 h-7 md:w-9 md:h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="9" fill="#0336FF" />
              <circle cx="12" cy="12" r="3" fill="#FFF" />
            </svg>
          </div>
        </div>

        {/* 10. Starburst 8-Point Badge - Lower Center Right */}
        <div className="absolute bottom-[16%] right-[24%] animate-float z-10 pointer-events-none hidden lg:block">
          <div className="bg-emerald-400 text-brutal-black p-3 border-4 border-brutal-black shadow-[5px_5px_0_0_#000] -rotate-6">
            <svg className="w-7 h-7 md:w-9 md:h-9" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            </svg>
          </div>
        </div>

        {/* ===== MAIN CENTERPIECE ===== */}
        <div className="relative z-10 flex flex-col items-center justify-center -mt-3 md:-mt-5">

            {/* Neo-Brutalist Centerpiece Typography */}
            <div className="relative flex flex-col items-center mb-4">
              
              {/* PHOTO - Hollow Outline Text with subtle tracking */}
              <div className="relative px-6 py-2">
                <h1 className="text-hollow-lg text-[100px] md:text-[150px] lg:text-[190px] leading-[0.8] tracking-tighter font-[family-name:var(--font-archivo)] uppercase select-none drop-shadow-[4px_4px_0_#000]">
                  PHOTO
                </h1>
              </div>

              {/* BRUT - Solid Black Badge Box with Offset Rotate */}
              <div className="bg-brutal-black text-white px-8 py-2 md:px-12 md:py-3 border-4 md:border-6 border-brutal-black shadow-[10px_10px_0_0_#0336FF] -rotate-2 -mt-6 md:-mt-12 z-20 hover:rotate-0 transition-transform">
                <h1 className="text-[90px] md:text-[140px] lg:text-[170px] leading-[0.8] tracking-tighter font-[family-name:var(--font-archivo)] uppercase text-white select-none">
                  BRUT
                </h1>
              </div>

            </div>

            {/* Terminal Status Badge (Trigger for Admin Modal on 5 Clicks) */}
            <button
              type="button"
              onClick={handleBadgeClick}
              className="mt-[45px] bg-brutal-black text-white px-5 py-2 border-3 border-brutal-black shadow-[4px_4px_0_0_#0336FF] hover:shadow-[6px_6px_0_0_#0336FF] active:translate-y-0.5 transition-all cursor-pointer select-none flex items-center gap-2.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-brutal-blue animate-pulse" />
              <span>STATUS: ONLINE</span>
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