'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Download, Share2, ArrowLeft, Loader2, Copy, Check } from 'lucide-react';

export default function DownloadPage() {
  const params = useParams();
  const id = params?.id;

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('ID tidak ditemukan.');
      setLoading(false);
      return;
    }

    fetch(`/api/history/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Record tidak ditemukan');
        return res.json();
      })
      .then((data) => {
        setRecord(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat data');
        setLoading(false);
      });
  }, [id]);

  const handleDownload = () => {
    if (!record?.imageUrl) return;
    const link = document.createElement('a');
    link.href = record.imageUrl;
    link.download = `photobrut-${(record.visitorName || 'result').toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Foto ${record?.visitorName || 'Photobrut AI'}`,
          text: `Lihat foto ${record?.visitorName} dari Photobrut AI!`,
          url: url,
        });
      } catch (e) {
        // User cancelled share
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        // Fallback failed
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-[#0024C1] mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-600">Memuat foto...</p>
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">😕</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Foto Tidak Ditemukan</h1>
          <p className="text-sm text-gray-500 mb-6">{error || 'Record ini tidak ada atau sudah dihapus.'}</p>
          <a
            href="/"
            className="inline-flex items-center gap-2 bg-[#0024C1] text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-blue-800 transition-colors"
          >
            <ArrowLeft size={16} />
            Kembali ke Kiosk
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-xl md:text-2xl font-bold text-white mb-1">PHOTOBRUT AI</h1>
          <p className="text-sm text-gray-400">Foto {record.visitorName || 'Pengunjung'}</p>
        </div>

        {/* Foto Besar */}
        <div className="bg-white border-4 border-white rounded-lg overflow-hidden shadow-2xl mb-4">
          {record.imageUrl ? (
            <img
              src={record.imageUrl}
              alt={record.visitorName || 'Hasil Foto'}
              className="w-full h-auto object-contain max-h-[70vh]"
            />
          ) : (
            <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
              <p className="text-sm text-gray-400">Tidak ada gambar</p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 mb-4 flex items-center justify-between text-sm">
          <div>
            <span className="text-gray-400">Tema: </span>
            <span className="font-bold text-white">{record.themeName || 'Custom'}</span>
          </div>
          <div>
            <span className="text-gray-400">Waktu: </span>
            <span className="font-bold text-white">{record.timestamp || '-'}</span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="flex-1 bg-[#0024C1] text-white py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-800 transition-colors"
          >
            <Download size={18} />
            Download Foto
          </button>
          <button
            onClick={handleShare}
            className="bg-gray-800 text-white py-3 px-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-700 transition-colors border border-gray-600"
          >
            {copied ? <Check size={18} /> : <Share2 size={18} />}
            {copied ? 'Tersalin!' : 'Share'}
          </button>
        </div>

        {/* Back link */}
        <div className="text-center mt-4">
          <a href="/" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
            ← Kembali ke Kiosk
          </a>
        </div>
      </div>
    </div>
  );
}
