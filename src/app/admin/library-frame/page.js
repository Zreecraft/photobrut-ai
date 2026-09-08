'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, CheckCircle, XCircle, Edit, Trash2, Layers } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function LibraryFrame() {
  const frames = useAppStore((state) => state.frames);
  const categories = useAppStore((state) => state.categories);
  const toggleFrameStatus = useAppStore((state) => state.toggleFrameStatus);
  const deleteFrame = useAppStore((state) => state.deleteFrame);
  const updateFrame = useAppStore((state) => state.updateFrame);

  // Filter State
  const [selectedFilter, setSelectedFilter] = useState('SEMUA');

  // Edit Modal State
  const [editingFrame, setEditingFrame] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('KARTUN 3D');
  const [editCutCount, setEditCutCount] = useState(1);
  const [editLayoutStyle, setEditLayoutStyle] = useState('single');
  const [editOrientation, setEditOrientation] = useState('portrait');
  const [editMargin, setEditMargin] = useState(0);
  const [editMarginSide, setEditMarginSide] = useState(0);
  const [editGap, setEditGap] = useState(16);
  const [editGapX, setEditGapX] = useState(0);

  const LAYOUT_LABELS = {
    single: '1-FULL',
    polaroid: '1-POLAROID',
    'double-split': '2-SPLIT',
    'triple-strip': '3-STRIP',
    'strip-4': '4-STRIP',
    'grid-4': '4-GRID',
    'double-strip-6': '6-DOUBLE',
    'grid-6': '6-GRID',
  };

  const handleOpenEdit = (frame) => {
    const layout = frame.layoutStyle || 'single';
    setEditingFrame(frame);
    setEditName(frame.name);
    setEditCategory(frame.category || 'KARTUN 3D');
    setEditCutCount(frame.cutCount || (layout === 'double-strip-6' ? 3 : 1));
    setEditLayoutStyle(layout);
    setEditOrientation(frame.orientation || 'portrait');

    // Provide calibrated defaults for 6-cut double strips if existing frame has 0 margins
    const isDouble6 = layout === 'double-strip-6' || layout === 'grid-6';
    setEditMargin(frame.margin !== undefined && frame.margin !== 0 ? frame.margin : (isDouble6 ? 210 : 0));
    setEditMarginSide(frame.marginSide !== undefined && frame.marginSide !== 0 ? frame.marginSide : (isDouble6 ? 60 : 0));
    setEditGap(frame.gap !== undefined && frame.gap !== 0 ? frame.gap : (isDouble6 ? 40 : 16));
    setEditGapX(frame.gapX !== undefined && frame.gapX !== 0 ? frame.gapX : (isDouble6 ? 70 : 0));
  };

  const handleSaveEdit = () => {
    if (editingFrame) {
    updateFrame(editingFrame.id, {
      name: editName.trim() || editingFrame.name,
      category: editCategory,
      cutCount: Number(editCutCount) || 1,
      layoutStyle: editLayoutStyle,
      orientation: editOrientation,
      margin: Number(editMargin) || 0,
      marginSide: Number(editMarginSide) || 0,
      gap: Number(editGap) || 0,
      gapX: Number(editGapX) || 0,
    });
    setEditingFrame(null);
    }
  };

  const filteredFrames = frames.filter((f) => {
    if (selectedFilter === 'SEMUA') return true;
    return f.category === selectedFilter;
  });

  return (
    <div>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Library Frames
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Kelola overlay visual PNG untuk output foto pengunjung.</p>
        </div>
        <Link
          href="/admin/library-frame/upload"
          className="bg-[#0024C1] text-white px-4 py-2 rounded-lg font-medium text-xs hover:bg-blue-800 transition shadow-2xs flex items-center justify-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} />
          <span>Upload Frame</span>
        </Link>
      </div>

      {/* CATEGORY FILTER TABS */}
      <div className="flex items-center gap-2 mb-5">
        {['SEMUA', ...categories.filter((c) => c.isActive).map((c) => c.name)].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedFilter(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              selectedFilter === cat
                ? 'bg-brutal-blue text-white shadow-2xs'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* EMPTY STATE OR FRAME CARDS GRID */}
      {filteredFrames.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-[#0024C1] flex items-center justify-center mb-3">
            <Layers size={24} />
          </div>
          <h3 className="text-sm font-bold text-gray-900 mb-1">Library Frame Kosong</h3>
          <p className="text-xs text-gray-500 max-w-sm mb-5">
            Belum ada frame overlay untuk kategori ini. Tambahkan frame PNG baru agar pengguna Kiosk dapat memilihnya.
          </p>
          <Link
            href="/admin/library-frame/upload"
            className="bg-[#0024C1] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-blue-800 transition flex items-center gap-2"
          >
            <Plus size={16} />
            <span>Upload Frame Sekarang</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredFrames.map((frame) => (
            <div
              key={frame.id}
              className={`bg-white rounded-lg border shadow-2xs p-3.5 transition-colors flex flex-col justify-between ${
                frame.isActive ? 'border-gray-200 hover:border-[#0024C1]/50' : 'border-gray-200 bg-gray-100/50 opacity-75'
              }`}
            >
              <div className="w-full aspect-[9/16] max-h-[360px] bg-gray-50 rounded-md mb-3 flex items-center justify-center border border-dashed border-gray-300 relative overflow-hidden p-1.5 text-center group">
                {frame.url ? (
                  <img src={frame.url} alt={frame.name} className="h-full w-full object-contain" />
                ) : (
                  <span className="text-xs text-gray-500 font-medium line-clamp-2">{frame.name}</span>
                )}
                <div className="absolute top-2 left-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0024C1] border border-blue-200">
                    {frame.category || 'KARTUN 3D'}
                  </span>
                </div>
                <div className="absolute top-2 right-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                    frame.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}>
                    {frame.isActive ? 'AKTIF' : 'NON-AKTIF'}
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900 text-xs truncate flex-1" title={frame.name}>
                    {frame.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleFrameStatus(frame.id)}
                    className={`text-[11px] font-medium px-2 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                      frame.isActive
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    title="Toggle status aktif"
                  >
                    {frame.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    <span>{frame.isActive ? 'Aktif' : 'Aktifkan'}</span>
                  </button>
                </div>
                
                {/* ACTION BUTTONS: EDIT & DELETE */}
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      {LAYOUT_LABELS[frame.layoutStyle] || `${frame.cutCount || 1}-CUT`}
                    </span>
                    {frame.resolution && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 border border-gray-200">
                        {frame.resolution}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(frame)}
                      className="p-1 text-gray-500 hover:text-[#0024C1] hover:bg-blue-50 rounded transition-colors cursor-pointer"
                      title="Edit Frame"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus frame "${frame.name}"?`)) {
                          deleteFrame(frame.id);
                        }
                      }}
                      className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Hapus Frame"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EDIT MODAL */}
      {editingFrame && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Edit Detail Frame</h2>
            
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Frame</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kategori Frame</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#0024C1]"
              >
                {categories.filter((c) => c.isActive).map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Orientation Selector */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Orientasi Frame</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditOrientation('portrait')}
                  className={`flex-1 p-2 text-xs font-bold border-2 rounded-lg transition-all cursor-pointer ${
                    editOrientation === 'portrait'
                      ? 'border-[#0024C1] bg-blue-50 text-[#0024C1]'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  📱 Portrait
                </button>
                <button
                  type="button"
                  onClick={() => setEditOrientation('landscape')}
                  className={`flex-1 p-2 text-xs font-bold border-2 rounded-lg transition-all cursor-pointer ${
                    editOrientation === 'landscape'
                      ? 'border-[#0024C1] bg-blue-50 text-[#0024C1]'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  🖥️ Landscape
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Layout Lubang Frame</label>
              <select
                value={editLayoutStyle}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditLayoutStyle(val);
                  if (val === 'single') { setEditCutCount(1); setEditMargin(0); setEditMarginSide(0); setEditGap(0); setEditGapX(0); }
                  else if (val === 'polaroid') { setEditCutCount(1); setEditMargin(40); setEditMarginSide(40); setEditGap(0); setEditGapX(0); }
                  else if (val === 'double-split') { setEditCutCount(2); setEditMargin(30); setEditMarginSide(30); setEditGap(20); setEditGapX(0); }
                  else if (val === 'triple-strip') { setEditCutCount(3); setEditMargin(30); setEditMarginSide(30); setEditGap(16); setEditGapX(0); }
                  else if (val === 'strip-4') { setEditCutCount(4); setEditMargin(24); setEditMarginSide(24); setEditGap(16); setEditGapX(0); }
                  else if (val === 'grid-4') { setEditCutCount(4); setEditMargin(30); setEditMarginSide(30); setEditGap(20); setEditGapX(20); }
                  else if (val === 'double-strip-6') { setEditCutCount(3); setEditMargin(210); setEditMarginSide(60); setEditGap(40); setEditGapX(70); }
                  else if (val === 'grid-6') { setEditCutCount(6); setEditMargin(210); setEditMarginSide(60); setEditGap(40); setEditGapX(70); }
                }}
                className="w-full p-2 text-xs font-semibold border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#0024C1]"
              >
                <option value="single">1 Lubang - Fullscreen Single</option>
                <option value="polaroid">1 Lubang - Style Polaroid</option>
                <option value="double-split">2 Lubang - Split Top-Bottom</option>
                <option value="triple-strip">3 Lubang - Strip Vertikal 3-Cut</option>
                <option value="strip-4">4 Lubang - Strip Vertikal 4-Cut</option>
                <option value="grid-4">4 Lubang - Grid 2x2</option>
                <option value="double-strip-6">6 Lubang - Double Strip (2x3)</option>
                <option value="grid-6">6 Lubang - Grid 2x3</option>
              </select>
            </div>

            {/* Fine-Tune Sliders */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2.5">
              <p className="text-[10px] font-bold uppercase text-gray-500 tracking-wider">⚙ Fine-Tune Posisi Foto (px)</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Margin Atas/Bawah: {editMargin}px</label>
                  <input type="range" min={0} max={400} value={editMargin} onChange={(e) => setEditMargin(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Margin Kiri/Kanan: {editMarginSide}px</label>
                  <input type="range" min={0} max={300} value={editMarginSide} onChange={(e) => setEditMarginSide(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Gap Vertikal: {editGap}px</label>
                  <input type="range" min={0} max={200} value={editGap} onChange={(e) => setEditGap(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Gap Horizontal: {editGapX}px</label>
                  <input type="range" min={0} max={200} value={editGapX} onChange={(e) => setEditGapX(Number(e.target.value))} className="w-full h-1.5 accent-[#0024C1] cursor-pointer" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setEditingFrame(null)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}