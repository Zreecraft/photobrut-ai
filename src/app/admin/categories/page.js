'use client';

import { useState, useRef } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, XCircle, Image as ImageIcon } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export default function CategoriesPage() {
  const categories = useAppStore((state) => state.categories);
  const addCategory = useAppStore((state) => state.addCategory);
  const updateCategory = useAppStore((state) => state.updateCategory);
  const deleteCategory = useAppStore((state) => state.deleteCategory);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newFileName, setNewFileName] = useState('');

  const [editingCat, setEditingCat] = useState(null);
  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState('');

  const handleFileChange = (e, setter, setFileName) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (setFileName) setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => setter(ev.target?.result || '');
    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    addCategory({ name: newName.trim().toUpperCase(), imageUrl: newImage, isActive: true });
    setNewName('');
    setNewImage('');
    setNewFileName('');
    setIsAddOpen(false);
  };

  const handleOpenEdit = (cat) => {
    setEditingCat(cat);
    setEditName(cat.name);
    setEditImage(cat.imageUrl || '');
  };

  const handleSaveEdit = () => {
    if (!editingCat) return;
    updateCategory(editingCat.id, { name: editName.trim().toUpperCase(), imageUrl: editImage });
    setEditingCat(null);
  };

  const handleDelete = (cat) => {
    if (confirm(`Hapus kategori "${cat.name}"?`)) {
      deleteCategory(cat.id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-gray-200/80">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">Categories</h1>
          <p className="text-xs text-gray-500 mt-0.5">Kelola kategori foto untuk Kiosk.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="bg-[#0024C1] text-white px-4 py-2 rounded-lg font-medium text-xs hover:bg-blue-800 transition shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-10 text-center">
          <p className="text-sm text-gray-500">Belum ada kategori.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`bg-white rounded-lg border shadow-2xs overflow-hidden transition-colors flex flex-col ${
                cat.isActive ? 'border-gray-200 hover:border-[#0024C1]/50' : 'border-gray-200 bg-gray-100/50 opacity-75'
              }`}
            >
              <div className="w-full aspect-[4/3] bg-gray-100 flex items-center justify-center relative">
                {cat.imageUrl ? (
                  <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center flex flex-col items-center gap-2">
                    <ImageIcon size={32} className="text-gray-300" />
                    <span className="text-[10px] text-gray-400 font-medium">Tidak ada foto</span>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                    cat.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}>
                    {cat.isActive ? 'AKTIF' : 'NON-AKTIF'}
                  </span>
                </div>
              </div>
              <div className="p-3.5 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 text-sm">{cat.name}</h3>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => handleOpenEdit(cat)} className="p-1 text-gray-500 hover:text-[#0024C1] hover:bg-blue-50 rounded transition-colors cursor-pointer" title="Edit">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => handleDelete(cat)} className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer" title="Hapus">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Tambah Kategori Baru</h2>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Kategori</label>
              <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Contoh: ANIMAL STYLE" className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] uppercase font-bold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Foto Kategori (Opsional)</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setNewImage, setNewFileName)} className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#0024C1] hover:file:bg-blue-100 cursor-pointer" />
              {newFileName && <p className="text-[10px] text-gray-400 mt-1">{newFileName}</p>}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button type="button" onClick={() => setIsAddOpen(false)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">Batal</button>
              <button type="button" onClick={handleAdd} className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingCat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b pb-2">Edit Kategori</h2>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Kategori</label>
              <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#0024C1] uppercase font-bold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Foto Kategori</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setEditImage)} className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#0024C1] hover:file:bg-blue-100 cursor-pointer" />
              {editImage && <img src={editImage} alt="Preview" className="mt-2 w-full h-32 object-cover rounded border" />}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button type="button" onClick={() => setEditingCat(null)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">Batal</button>
              <button type="button" onClick={handleSaveEdit} className="px-4 py-1.5 text-xs bg-[#0024C1] text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
