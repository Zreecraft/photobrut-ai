'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, CheckCircle, XCircle, Edit, Trash2, Sparkles, UploadCloud, Loader2, Wand2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import Toast from '@/components/Toast';

const MODEL_LABELS = {
  'smart_edit_wan27': 'Wan 2.7',
  'smart_edit_wan27_pro': 'Wan 2.7 Pro',
  'smart_edit_nano_banana2': 'Nano Banana 2',
};

export default function StyleLibrary() {
  const themes = useAppStore((state) => state.themes);
  const categories = useAppStore((state) => state.categories);
  const addTheme = useAppStore((state) => state.addTheme);
  const toggleThemeStatus = useAppStore((state) => state.toggleThemeStatus);
  const deleteTheme = useAppStore((state) => state.deleteTheme);
  const updateTheme = useAppStore((state) => state.updateTheme);

  // Filter State
  const [selectedFilter, setSelectedFilter] = useState('SEMUA');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Add Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('KARTUN 3D');
  const [newPrompt, setNewPrompt] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFileName, setNewFileName] = useState('');

  // Edit Modal State
  const [editingTheme, setEditingTheme] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('KARTUN 3D');
  const [editPrompt, setEditPrompt] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setNewFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewUrl(event.target?.result || '');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSave = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    addTheme({
      name: newName.trim().toUpperCase() || 'STYLE AI BARU',
      category: newCategory,
      prompt: newPrompt.trim(),
      url: newUrl,
      isActive: true,
    });
    setNewName('');
    setNewPrompt('');
    setNewUrl('');
    setNewFileName('');
    setIsAddOpen(false);
    setIsSubmitting(false);

    setToastMessage('STYLE AI BARU BERHASIL DISIMPAN!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleOpenEdit = (theme) => {
    setEditingTheme(theme);
    setEditName(theme.name);
    setEditCategory(theme.category || 'KARTUN 3D');
    setEditPrompt(theme.prompt || '');
  };

  const handleSaveEdit = async () => {
    if (!editingTheme || isSubmitting) return;
    setIsSubmitting(true);

    updateTheme(editingTheme.id, {
      name: editName.trim().toUpperCase() || editingTheme.name,
      category: editCategory,
      prompt: editPrompt.trim(),
    });
    setEditingTheme(null);
    setIsSubmitting(false);

    setToastMessage('PERUBAHAN STYLE BERHASIL DISIMPAN!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredThemes = themes.filter((t) => {
    if (selectedFilter === 'SEMUA') return true;
    return t.category === selectedFilter;
  });

  return (
    <div>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Style Library AI
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Koleksi style prompt AI yang siap ditampilkan di layar Kiosk pengunjung.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Link
            href="/admin/workshop"
            className="bg-[#0024C1] text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-blue-800 transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wand2 size={16} />
            <span>Uji & Buat Style Baru (AI Workshop)</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="bg-gray-100 text-gray-800 border border-gray-200 px-3 py-2 rounded-lg font-medium text-xs hover:bg-gray-200 transition shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus size={16} />
            <span>Tambah Cepat</span>
          </button>
        </div>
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

      {/* EMPTY STATE OR STYLE CARDS GRID */}
      {filteredThemes.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-[#0024C1] flex items-center justify-center mb-3">
            <Sparkles size={24} />
          </div>
          <h3 className="text-sm font-bold text-gray-900 mb-1">Style Library Kosong</h3>
          <p className="text-xs text-gray-500 max-w-sm mb-5">
            Belum ada tema atau style AI untuk kategori ini. Gunakan Creation Workshop untuk menguji dan menambahkan style baru.
          </p>
          <Link
            href="/admin/workshop"
            className="bg-[#0024C1] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-800 transition flex items-center gap-2 cursor-pointer"
          >
            <Wand2 size={16} />
            <span>Buka AI Creation Workshop</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {filteredThemes.map((theme) => (
            <div
              key={theme.id}
              className={`bg-white rounded-lg border shadow-2xs overflow-hidden group transition-colors flex flex-col justify-between ${
                theme.isActive ? 'border-gray-200 hover:border-[#0024C1]/50' : 'border-gray-200 bg-gray-100/50 opacity-75'
              }`}
            >
              <div className="h-44 bg-gray-50 flex items-center justify-center relative border-b border-gray-100 p-4 text-center">
                {theme.url ? (
                  <img src={theme.url} alt={theme.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-gray-500 font-bold uppercase">{theme.name}</span>
                )}
                <div className="absolute top-2 left-2 bg-blue-50 text-[#0024C1] text-[10px] px-2 py-0.5 rounded font-bold border border-blue-200">
                  {theme.category}
                </div>
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  {theme.toolName && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold border bg-amber-50 text-amber-700 border-amber-200">
                      {MODEL_LABELS[theme.toolName] || theme.toolName}
                    </span>
                  )}
                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                    theme.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}>
                    {theme.isActive ? 'Tampil di Kiosk' : 'Sembunyi'}
                  </span>
                </div>
              </div>
              <div className="p-3.5 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 text-xs group-hover:text-[#0024C1] transition-colors uppercase">
                      {theme.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleThemeStatus(theme.id)}
                      className={`text-[11px] font-medium px-2 py-1 rounded transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                        theme.isActive
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {theme.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      <span>{theme.isActive ? 'Aktif' : 'Aktifkan'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5 font-mono">
                    Prompt: {theme.prompt}
                  </p>
                </div>

                {/* ACTION BUTTONS: TEST IN WORKSHOP, EDIT & DELETE */}
                <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between gap-1">
                  <Link
                    href={`/admin/workshop?name=${encodeURIComponent(theme.name)}&category=${encodeURIComponent(theme.category)}&prompt=${encodeURIComponent(theme.prompt)}&toolName=${encodeURIComponent(theme.toolName || 'smart_edit_wan27')}`}
                    className="text-[10px] font-bold text-[#0024C1] bg-blue-50 border border-blue-200 px-2 py-1 rounded hover:bg-blue-100 transition-colors flex items-center gap-1"
                    title="Uji coba style ini di Workshop"
                  >
                    <Wand2 size={12} />
                    <span>Uji di Workshop</span>
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(theme)}
                      className="p-1 text-gray-500 hover:text-[#0024C1] hover:bg-blue-50 rounded transition-colors cursor-pointer"
                      title="Edit Style"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus style "${theme.name}"?`)) {
                          deleteTheme(theme.id);
                        }
                      }}
                      className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Hapus Style"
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

      {/* ADD NEW STYLE MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Tambah Style AI Baru</h2>
            
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Style</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: GHIBLI CYBERPUNK"
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kategori Tema</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#0024C1]"
              >
                {categories.filter((c) => c.isActive).map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Prompt Visual AI</label>
              <textarea
                rows={3}
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                placeholder="Tulis prompt deskripsi visual AI..."
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Gambar Pratinjau (Opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#0024C1] hover:file:bg-blue-100 cursor-pointer"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddSave}
                disabled={isSubmitting}
                className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>MENYIMPAN...</span>
                  </>
                ) : (
                  <span>Simpan Style Baru</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingTheme && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Edit Style AI</h2>
            
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Tema / Style</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kategori Tema</label>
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

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Prompt Visual AI</label>
              <textarea
                rows={3}
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setEditingTheme(null)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSubmitting}
                className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>MENYIMPAN...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}