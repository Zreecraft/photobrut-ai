'use client';

import { useState, useEffect } from 'react';
import { Wand2, Loader2, Save, Trash2, Edit, CheckCircle, XCircle, Sparkles, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import Toast from '@/components/Toast';

export default function PresetGeneratorPage() {
  const categories = useAppStore((state) => state.categories);
  const aiPresets = useAppStore((state) => state.aiPresets);
  const addAiPresetsBulk = useAppStore((state) => state.addAiPresetsBulk);
  const updateAiPreset = useAppStore((state) => state.updateAiPreset);
  const deleteAiPreset = useAppStore((state) => state.deleteAiPreset);
  const deleteAiPresetsByCategory = useAppStore((state) => state.deleteAiPresetsByCategory);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [description, setDescription] = useState('');
  const [presetCount, setPresetCount] = useState(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPresets, setGeneratedPresets] = useState([]);
  const [selectedPresets, setSelectedPresets] = useState(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [editingPreset, setEditingPreset] = useState(null);
  const [editLabel, setEditLabel] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('preset_generator_expanded');
        return saved ? JSON.parse(saved) : {};
      } catch { return {}; }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem('preset_generator_expanded', JSON.stringify(expandedCategories));
  }, [expandedCategories]);

  const activeCategories = categories.filter((c) => c.isActive);
  const groupedPresets = {};
  for (const preset of aiPresets) {
    if (!groupedPresets[preset.category]) groupedPresets[preset.category] = [];
    groupedPresets[preset.category].push(preset);
  }

  const handleGenerate = async () => {
    if (!selectedCategory) {
      setToastMessage('Pilih kategori terlebih dahulu.');
      return;
    }

    setIsGenerating(true);
    setGeneratedPresets([]);
    setSelectedPresets(new Set());

    try {
      const res = await fetch('/api/generate-presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: selectedCategory, description, count: presetCount }),
      });

      const data = await res.json();

      if (data?.success && data?.presets) {
        setGeneratedPresets(data.presets);
        setSelectedPresets(new Set(data.presets.map((_, i) => i)));
        setToastMessage(`Berhasil generate ${data.presets.length} preset dari Gemini AI!`);
      } else {
        throw new Error(data?.error || 'Gagal generate presets.');
      }
    } catch (err) {
      setToastMessage(err.message || 'Generate gagal. Coba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAll = async () => {
    const toSave = generatedPresets.filter((_, i) => selectedPresets.has(i));
    if (toSave.length === 0) {
      setToastMessage('Pilih minimal 1 preset untuk disimpan.');
      return;
    }
    setIsSaving(true);

    try {
      addAiPresetsBulk(selectedCategory, toSave);
      setToastMessage(`${toSave.length} preset berhasil disimpan ke database!`);
      setGeneratedPresets([]);
      setSelectedPresets(new Set());
      setDescription('');
    } catch (err) {
      setToastMessage('Gagal menyimpan presets.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = (cat) => {
    if (confirm(`Hapus semua preset untuk kategori "${cat}"?`)) {
      deleteAiPresetsByCategory(cat);
      setToastMessage(`Preset kategori "${cat}" dihapus.`);
    }
  };

  const handleOpenEdit = (preset) => {
    setEditingPreset(preset);
    setEditLabel(preset.label);
    setEditPrompt(preset.prompt);
  };

  const handleSaveEdit = () => {
    if (!editingPreset) return;
    updateAiPreset(editingPreset.id, { label: editLabel, prompt: editPrompt });
    setEditingPreset(null);
    setToastMessage('Preset berhasil diupdate.');
  };

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const toggleSelect = (idx) => {
    setSelectedPresets((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedPresets.size === generatedPresets.length) {
      setSelectedPresets(new Set());
    } else {
      setSelectedPresets(new Set(generatedPresets.map((_, i) => i)));
    }
  };

  return (
    <div>
      <div className="mb-6 pb-5 border-b border-gray-200/80">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Preset Generator</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Generate prompt templates otomatis untuk setiap kategori menggunakan Gemini AI.
        </p>
      </div>

      {/* GENERATOR SECTION */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-2xs p-5 mb-6">
        <h2 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Sparkles size={16} className="text-amber-500" />
          Generate Preset Baru
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Kategori</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2 text-xs font-bold border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:border-[#0024C1] text-gray-800 cursor-pointer"
            >
              <option value="">Pilih Kategori...</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi / Tema (opsional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: cyberpunk neon, watercolor painting..."
              className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Jumlah Template</label>
            <input
              type="number"
              min={1}
              max={20}
              value={presetCount}
              onChange={(e) => setPresetCount(Math.min(Math.max(parseInt(e.target.value) || 1, 1), 20))}
              className="w-full p-2 text-xs font-bold border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:border-[#0024C1] text-gray-800"
            />
            <p className="text-[9px] text-gray-400 mt-0.5">1 - 20 template</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || !selectedCategory}
          className="bg-brutal-yellow text-brutal-black py-2.5 px-6 text-xs font-black rounded-lg shadow-2xs hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-brutal-black uppercase"
        >
          {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
          {isGenerating ? 'Generate dengan Gemini AI...' : 'Generate dengan Gemini AI'}
        </button>

        {generatedPresets.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <h3 className="text-xs font-bold text-gray-700">Hasil Generate ({generatedPresets.length})</h3>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-[10px] font-bold text-[#0024C1] hover:underline cursor-pointer"
                >
                  {selectedPresets.size === generatedPresets.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
                <span className="text-[10px] text-gray-400">{selectedPresets.size} dipilih</span>
              </div>
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={isSaving || selectedPresets.size === 0}
                className="bg-[#0024C1] text-white px-4 py-1.5 text-xs font-bold rounded-lg hover:bg-blue-800 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                Simpan ({selectedPresets.size})
              </button>
            </div>
            <div className="space-y-2">
              {generatedPresets.map((preset, idx) => (
                <div
                  key={idx}
                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                    selectedPresets.has(idx)
                      ? 'bg-blue-50 border-[#0024C1]/30'
                      : 'bg-gray-50 border-gray-200 opacity-50'
                  }`}
                  onClick={() => toggleSelect(idx)}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedPresets.has(idx)}
                      onChange={() => toggleSelect(idx)}
                      className="mt-0.5 accent-[#0024C1] cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-800">{preset.label}</p>
                      <p className="text-[11px] text-gray-500 font-mono mt-0.5">{preset.prompt}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SAVED PRESETS BY CATEGORY */}
      <div className="space-y-5">
        <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <CheckCircle size={16} className="text-emerald-500" />
          Presets Tersimpan
        </h2>

        {Object.keys(groupedPresets).length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-xs text-gray-400">Belum ada presets tersimpan. Generate preset baru di atas.</p>
          </div>
        ) : (
          Object.entries(groupedPresets).map(([cat, presets]) => {
            const isExpanded = expandedCategories[cat] === true;
            return (
            <div key={cat} className="bg-white rounded-lg border border-gray-200 shadow-2xs overflow-hidden">
              <div
                className="flex items-center justify-between px-4 py-3 bg-gray-50/60 cursor-pointer hover:bg-gray-100/60 transition-colors"
                onClick={() => toggleCategory(cat)}
              >
                <div className="flex items-center gap-2">
                  <ChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                  />
                  <h3 className="text-xs font-bold text-gray-800 uppercase">{cat} ({presets.length})</h3>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat); }}
                  className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={11} />
                  Hapus Semua
                </button>
              </div>
              {isExpanded && (
              <div className="divide-y divide-gray-100">
                {presets.map((preset) => (
                  <div key={preset.id} className="px-4 py-3 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-800">{preset.label}</p>
                      <p className="text-[11px] text-gray-500 font-mono mt-0.5 truncate">{preset.prompt}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(preset)}
                        className="p-1 text-gray-400 hover:text-[#0024C1] hover:bg-blue-50 rounded transition-colors cursor-pointer"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Hapus preset ini?')) deleteAiPreset(preset.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
            );
          })
        )}
      </div>

      {/* EDIT MODAL */}
      {editingPreset && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Edit Preset</h2>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
              <input
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Prompt</label>
              <textarea
                rows={4}
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] resize-none font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button type="button" onClick={() => setEditingPreset(null)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">Batal</button>
              <button type="button" onClick={handleSaveEdit} className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer">Simpan</button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}
