    'use client';

    import ErrorBoundary from '@/components/ErrorBoundary';

    export default function KioskLayout({ children }) {
    return (
        <ErrorBoundary>
        <div className="min-h-screen w-full bg-brutal-white text-brutal-black font-[family-name:var(--font-archivo)] flex flex-col overflow-hidden selection:bg-brutal-blue selection:text-white">
        {children}
        </div>
        </ErrorBoundary>
    );
    }