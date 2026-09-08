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
  const aiPresets = useAppStore((state) => state.aiPresets);
  const addTheme = useAppStore((state) => state.addTheme);
  const toggleThemeStatus = useAppStore((state) => state.toggleThemeStatus);
  const deleteTheme = useAppStore((state) => state.deleteTheme);
  const updateTheme = useAppStore((state) => state.updateTheme);
  const updateAiPreset = useAppStore((state) => state.updateAiPreset);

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
  const [editUrl, setEditUrl] = useState('');
  const [editFileName, setEditFileName] = useState('');

  // Enhance Prompts State
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceResults, setEnhanceResults] = useState([]);
  const [isEnhanceModalOpen, setIsEnhanceModalOpen] = useState(false);
  const [selectedForEnhance, setSelectedForEnhance] = useState(new Set());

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
    setEditUrl(theme.url || '');
    setEditFileName('');
  };

  const handleSaveEdit = async () => {
    if (!editingTheme || isSubmitting) return;
    setIsSubmitting(true);

    updateTheme(editingTheme.id, {
      name: editName.trim().toUpperCase() || editingTheme.name,
      category: editCategory,
      prompt: editPrompt.trim(),
      url: editUrl || editingTheme.url || '',
    });
    setEditingTheme(null);
    setIsSubmitting(false);

    setToastMessage('PERUBAHAN STYLE BERHASIL DISIMPAN!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Enhance Prompts Handlers
  const handleOpenEnhance = async () => {
    setIsEnhancing(true);
    setIsEnhanceModalOpen(true);
    setSelectedForEnhance(new Set());
    setEnhanceResults([]);

    try {
      // Kirim themes + presets sekaligus ke Gemini
      const allPrompts = [
        ...themes.map((t) => ({
          id: t.id,
          name: t.name,
          category: t.category,
          type: 'theme',
          prompt: t.prompt || '',
        })),
        ...aiPresets.map((p) => ({
          id: p.id,
          name: p.label,
          category: p.category,
          type: 'preset',
          prompt: p.prompt || '',
        })),
      ];

      const res = await fetch('/api/enhance-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompts: allPrompts }),
      });

      const data = await res.json();

      if (data?.success && data?.enhanced) {
        setEnhanceResults(data.enhanced);
        const different = new Set();
        data.enhanced.forEach((r, i) => {
          if (r.enhancedPrompt !== r.originalPrompt) different.add(i);
        });
        setSelectedForEnhance(different);
        setToastMessage(`${data.enhanced.length} prompts dianalisis (${themes.length} themes + ${aiPresets.length} presets)!`);
      } else {
        throw new Error(data?.error || 'Gagal enhance prompts');
      }
    } catch (err) {
      setToastMessage(err.message || 'Enhance gagal');
      setIsEnhanceModalOpen(false);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleApplyEnhanced = async () => {
    const toApply = enhanceResults.filter((_, i) => selectedForEnhance.has(i));
    if (toApply.length === 0) {
      setToastMessage('Pilih minimal 1 prompt untuk di-update');
      return;
    }

    setIsSubmitting(true);
    let themesUpdated = 0;
    let presetsUpdated = 0;

    try {
      for (const item of toApply) {
        if (item.type === 'preset') {
          updateAiPreset(item.id, { prompt: item.enhancedPrompt });
          presetsUpdated++;
        } else {
          updateTheme(item.id, { prompt: item.enhancedPrompt });
          themesUpdated++;
        }
      }

      const parts = [];
      if (themesUpdated > 0) parts.push(`${themesUpdated} prompt style`);
      if (presetsUpdated > 0) parts.push(`${presetsUpdated} preset`);
      setToastMessage(`${parts.join(' + ')} berhasil di-enhance!`);
      setIsEnhanceModalOpen(false);
      setEnhanceResults([]);
    } catch (err) {
      setToastMessage('Gagal meng-update prompts');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleEnhanceSelect = (idx) => {
    setSelectedForEnhance((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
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

          <button
            type="button"
            onClick={handleOpenEnhance}
            disabled={isEnhancing || themes.length === 0}
            className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-2 rounded-lg font-medium text-xs hover:bg-amber-100 transition shadow-2xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {isEnhancing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            <span>{isEnhancing ? 'Enhancing...' : 'Enhance Prompts'}</span>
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
                    href={`/admin/workshop?name=${encodeURIComponent(theme.name)}&category=${encodeURIComponent(theme.category)}&prompt=${encodeURIComponent(theme.prompt)}&toolName=${encodeURIComponent(theme.toolName || 'smart_edit_wan27')}&imageUrl=${encodeURIComponent(theme.url || '')}`}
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
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-lg p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Edit Style AI</h2>

            {/* Current Preview Image */}
            {(editUrl || editingTheme.url) && (
              <div className="relative">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Foto Saat Ini</label>
                <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                  <img src={editUrl || editingTheme.url} alt={editingTheme.name} className="w-full h-full object-cover" />
                </div>
                <button
                  type="button"
                  onClick={() => { setEditUrl(''); setEditFileName(''); }}
                  className="absolute top-8 right-2 bg-red-500 text-white p-1 rounded text-[10px] font-bold hover:bg-red-600 cursor-pointer"
                >
                  Hapus Foto
                </button>
              </div>
            )}
            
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

            {/* Upload New Photo */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                {editUrl || editingTheme.url ? 'Ganti Foto (opsional)' : 'Tambah Foto (opsional)'}
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
                      setToastMessage('Format tidak didukung. Gunakan PNG atau JPG.');
                      return;
                    }
                    setEditFileName(file.name);
                    const reader = new FileReader();
                    reader.onload = (ev) => setEditUrl(ev.target?.result || '');
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#0024C1] hover:file:bg-blue-100 cursor-pointer"
              />
              {editFileName && <p className="text-[10px] text-gray-400 mt-1">{editFileName}</p>}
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

      {/* ENHANCE PROMPTS MODAL */}
      {isEnhanceModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-3xl max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles size={16} className="text-amber-500" />
                  Enhance Prompts dengan Gemini AI
                </h2>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {enhanceResults.length} prompts dianalisis &bull; {selectedForEnhance.size} dipilih untuk di-update
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedForEnhance(new Set(enhanceResults.map((_, i) => i)))}
                  className="text-[10px] font-bold text-[#0024C1] hover:underline cursor-pointer"
                >
                  Pilih Semua
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedForEnhance(new Set())}
                  className="text-[10px] font-bold text-gray-400 hover:underline cursor-pointer"
                >
                  Batal Pilih
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {isEnhancing ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 size={32} className="animate-spin text-amber-500 mb-3" />
                  <p className="text-xs font-bold text-gray-600">Gemini AI sedang menganalisis prompts...</p>
                  <p className="text-[10px] text-gray-400 mt-1">Butuh beberapa detik</p>
                </div>
              ) : (
                enhanceResults.map((result, idx) => (
                  <div
                    key={result.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedForEnhance.has(idx)
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-gray-50 border-gray-200 opacity-60'
                    }`}
                    onClick={() => toggleEnhanceSelect(idx)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedForEnhance.has(idx)}
                        onChange={() => toggleEnhanceSelect(idx)}
                        className="mt-1 accent-amber-500 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            {result.category}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            result.type === 'preset'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {result.type === 'preset' ? 'PRESET' : 'STYLE'}
                          </span>
                          <span className="text-xs font-bold text-gray-800">{result.name}</span>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <span className="text-[9px] font-bold text-gray-400 uppercase">Lama:</span>
                            <p className="text-[11px] text-gray-500 font-mono line-clamp-2 mt-0.5">{result.originalPrompt}</p>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-amber-600 uppercase">Baru:</span>
                            <p className="text-[11px] text-gray-800 font-mono line-clamp-3 mt-0.5">{result.enhancedPrompt}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-gray-200 flex justify-between items-center">
              <span className="text-[10px] text-gray-400">
                {selectedForEnhance.size} dari {enhanceResults.length} prompts akan di-update
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEnhanceModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyEnhanced}
                  disabled={isSubmitting || selectedForEnhance.size === 0}
                  className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Update {selectedForEnhance.size} Prompt</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}