    export default function KioskLayout({ children }) {
    return (
        <div className="min-h-screen w-full bg-white text-black font-sans flex flex-col items-center justify-center selection:bg-blue-600 selection:text-white">
        {children}
        </div>
    );
    }