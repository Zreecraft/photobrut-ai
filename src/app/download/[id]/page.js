'use client';

import { use, useEffect, useState } from 'react';
import { Download, Share2, Sparkles, Image as ImageIcon, CheckCircle, Camera } from 'lucide-react';
import Link from 'next/link';
import { getSessionRecord } from '@/lib/api';

export default function DownloadPage({ params }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      setLoading(true);
      try {
        const data = await getSessionRecord(id);
        if (data) {
          setRecord(data);
        } else {
          if (typeof window !== 'undefined') {
            try {
              const lastResult = sessionStorage.getItem('photobrut_last_result');
              if (lastResult) {
                setRecord({
                  id: id,
                  visitorName: 'PENGUNJUNG',
                  themeName: 'CUSTOM STYLE',
                  category: 'KARTUN 3D',
                  imageUrl: lastResult,
                  createdAt: new Date().toISOString(),
                });
              }
            } catch (e) {}
          }
        }
      } catch (e) {
        if (typeof window !== 'undefined') {
          try {
            const lastResult = sessionStorage.getItem('photobrut_last_result');
            if (lastResult) {
              setRecord({
                id: id,
                visitorName: 'PENGUNJUNG',
                themeName: 'CUSTOM STYLE',
                category: 'KARTUN 3D',
                imageUrl: lastResult,
                createdAt: new Date().toISOString(),
              });
            }
          } catch (err) {}
        }
      }
      setLoading(false);
    }
    loadData();
  }, [id]);

  const handleDownload = () => {
    if (!record?.imageUrl) return;
    const link = document.createElement('a');
    link.href = record.imageUrl;
    link.download = `photobrut-${(record.visitorName || 'photo').toLowerCase().replace(/\s+/g, '-')}-${id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'PhotoBrut AI Photo',
          text: `Lihat hasil photo booth AI milik ${record?.visitorName || 'saya'} di PhotoBrut AI!`,
          url: window.location.href,
        });
      } catch (e) {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-brutal-grey flex flex-col items-center justify-between p-4 sm:p-6 font-[family-name:var(--font-archivo)]">
      <header className="w-full max-w-md my-4 flex items-center justify-between">
        <div className="bg-brutal-black text-white px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 border-brutal-black shadow-[3px_3px_0_0_#FFD000]">
          PHOTOBRUT AI // HD DOWNLOAD
        </div>
        <Link
          href="/"
          className="bg-white text-brutal-black px-3 py-1.5 text-xs font-bold uppercase border-2 border-brutal-black shadow-[2px_2px_0_0_#000] hover:translate-y-0.5 transition-transform"
        >
          HOME
        </Link>
      </header>

      <main className="w-full max-w-md bg-white border-4 border-brutal-black p-4 sm:p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)] my-auto flex flex-col items-center">
        <div className="w-full bg-brutal-yellow border-3 border-brutal-black p-3 mb-4 text-center shadow-[3px_3px_0_0_#000]">
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-brutal-black">
            HASIL FOTO PENGUNJUNG
          </h1>
          <p className="text-[11px] font-mono font-bold uppercase text-gray-800 mt-0.5">
            READY TO DOWNLOAD & SHARE
          </p>
        </div>

        {loading ? (
          <div className="w-full h-80 border-4 border-brutal-black bg-gray-100 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-brutal-blue border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
              MEMUAT ASET HD...
            </span>
          </div>
        ) : record?.imageUrl ? (
          <div className="w-full border-4 border-brutal-black bg-black p-2 relative shadow-[4px_4px_0_0_#000] mb-5">
            <div className="relative overflow-hidden bg-gray-900 flex items-center justify-center">
              <img
                src={record.imageUrl}
                alt="Hasil Foto Visitor"
                className="w-full h-auto max-h-[65vh] object-contain"
              />
            </div>
            <div className="mt-2 pt-1 border-t border-gray-800 flex justify-between items-center text-[10px] font-mono text-gray-400 uppercase px-1">
              <span>VISITOR: {record.visitorName}</span>
              <span>TEMA: {record.themeName}</span>
            </div>
          </div>
        ) : (
          <div className="w-full h-72 border-4 border-brutal-black bg-gray-100 flex flex-col items-center justify-center p-4 text-center mb-4">
            <ImageIcon size={48} className="text-gray-400 mb-2" />
            <p className="text-sm font-bold uppercase text-gray-700">Foto Tidak Ditemukan</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs">
              Foto ini mungkin sudah kedaluwarsa atau berada dalam mode offline Kiosk.
            </p>
          </div>
        )}

        {record && (
          <div className="w-full grid grid-cols-2 gap-2 mb-5 text-[11px] font-bold uppercase">
            <div className="bg-gray-100 p-2.5 border-2 border-brutal-black">
              <span className="text-gray-400 block text-[9px]">NAMA PENGUNJUNG</span>
              <span className="text-brutal-black truncate block">{record.visitorName}</span>
            </div>
            <div className="bg-gray-100 p-2.5 border-2 border-brutal-black">
              <span className="text-gray-400 block text-[9px]">KATEGORI TEMA</span>
              <span className="text-brutal-blue truncate block">{record.category || 'KARTUN 3D'}</span>
            </div>
          </div>
        )}

        <div className="w-full flex flex-col gap-3">
          <button
            onClick={handleDownload}
            disabled={!record?.imageUrl}
            className="w-full bg-[#0024C1] hover:bg-blue-800 text-white font-black text-sm uppercase py-4 border-3 border-brutal-black shadow-[4px_4px_0_0_#000] hover:translate-y-0.5 active:translate-y-1 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            <span>UNDUH FOTO HD (JPG)</span>
          </button>

          <button
            onClick={handleShare}
            disabled={!record?.imageUrl}
            className="w-full bg-brutal-yellow text-brutal-black font-black text-sm uppercase py-3.5 border-3 border-brutal-black shadow-[4px_4px_0_0_#000] hover:translate-y-0.5 active:translate-y-1 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {copied ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-700" />
                <span>LINK TERSALIN!</span>
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5" />
                <span>BAGIKAN LINK / FOTO</span>
              </>
            )}
          </button>
        </div>
      </main>

      <footer className="my-4 text-center text-[10px] font-mono uppercase tracking-wider text-gray-500">
        PHOTOBRUT AI KIOSK SYSTEM &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
