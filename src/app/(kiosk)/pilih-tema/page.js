    import Link from 'next/link';

    export default function PilihTema() {
    // Data dummy untuk tema AI
    const themes = [
        { id: 'cyberpunk', name: 'CYBERPUNK', desc: 'Neon, Masa Depan, Edgy' },
        { id: 'kartun', name: 'KARTUN 3D', desc: 'Gaya Animasi Lucu & Halus' },
        { id: 'retro', name: 'RETRO 90s', desc: 'Vintage, Estetik, Grunge' },
        { id: 'profesi', name: 'PROFESI', desc: 'Polisi, Dokter, Astronot' },
    ];

    return (
        <div className="w-full max-w-6xl p-8">
        {/* Header Halaman */}
        <div className="mb-12">
            <h2 className="text-4xl md:text-5xl font-black border-4 border-black p-4 inline-block shadow-[8px_8px_0_0_#000] uppercase bg-yellow-300">
            Pilih Tema Visual
            </h2>
        </div>

        {/* Grid Pilihan Tema */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {themes.map((theme) => (
            <Link 
                href="/kamera" 
                key={theme.id} 
                className="group block bg-white border-4 border-black p-6 shadow-[10px_10px_0_0_#000] hover:-translate-y-2 hover:shadow-[15px_15px_0_0_#000] active:translate-y-1 active:shadow-[4px_4px_0_0_#000] transition-all cursor-pointer relative overflow-hidden"
            >
                {/* Label Badge di Kanan Atas */}
                <div className="absolute top-0 right-0 bg-blue-600 text-white font-black px-4 py-2 border-b-4 border-l-4 border-black z-10">
                POPULER
                </div>
                
                {/* Kotak Placeholder untuk Gambar/Thumbnail Tema */}
                <div className="h-56 bg-gray-100 border-4 border-black mb-6 flex flex-col items-center justify-center relative overflow-hidden group-hover:bg-blue-50 transition-colors">
                <span className="text-gray-400 font-bold uppercase tracking-widest z-0 text-center px-4">
                    [ Gambar Contoh Tema {theme.name} ]
                </span>
                {/* Efek Garis Brutalist di background kotak */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_2px,transparent_2px)] [background-size:16px_16px]"></div>
                </div>
                
                {/* Teks Judul & Deskripsi */}
                <h3 className="text-3xl font-black uppercase tracking-wide">{theme.name}</h3>
                <p className="text-xl font-bold text-gray-600 mt-2">{theme.desc}</p>
            </Link>
            ))}
        </div>
        </div>
    );
    }