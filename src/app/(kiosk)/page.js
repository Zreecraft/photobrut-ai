    import Link from 'next/link';

    export default function KioskLanding() {
    return (
        <div className="text-center w-full max-w-4xl px-4">
        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter border-4 border-black p-4 shadow-[10px_10px_0_0_#000] bg-white">
            PHOTO<span className="text-blue-600">BRUT</span>
        </h1>
        
        {/* Tombol ini sekarang menggunakan Link untuk pindah halaman */}
        <Link href="/pilih-tema" className="inline-block mt-8 px-10 py-5 bg-blue-600 text-white font-black text-3xl md:text-4xl border-4 border-black shadow-[8px_8px_0_0_#000] hover:translate-y-1 hover:shadow-[4px_4px_0_0_#000] transition-all uppercase">
            Sentuh Untuk Mulai
        </Link>
        </div>
    );
    }